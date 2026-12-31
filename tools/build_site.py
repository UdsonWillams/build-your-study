"""Gera a versão do app que funciona sem servidor, para hospedar no GitHub Pages.

    python tools/build_site.py                       # cria a pasta site/
    python -m http.server 8080 --directory site      # testa em http://localhost:8080

Usa os mesmos templates, cursos e estilos do app: renderiza cada página uma vez, sem
progresso, e o `site.js` preenche o progresso de cada pessoa no navegador dela. O
`study.db` não é lido nem alterado; o conteúdo vai para um banco em memória.
"""

import json
import re
import shutil
import sys
import zlib
from pathlib import Path

from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.requests import Request

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site"
MARK = ".gerado-por-build_site"
sys.path.insert(0, str(ROOT))

# Antes de importar o resto do app, que pega o engine daqui ao ser importado.
from app import database  # noqa: E402

database.engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
database.SessionLocal = sessionmaker(bind=database.engine, autoflush=False)

from app import main  # noqa: E402
from app.models import Roadmap  # noqa: E402
from app.seed import seed  # noqa: E402

# O texto das lições e exercícios vai dentro destes blocos e não pode ser mexido.
RAW_BLOCK = re.compile(r'(<script[^>]*type="text/plain"[^>]*>.*?</script>)', re.S)
LINK = re.compile(r'\b(href|src|action)="/(?!/)([^"]*)"')


def _prepare_output() -> None:
    if OUT.exists():
        if not (OUT / MARK).exists():
            sys.exit(f"{OUT} já existe e não foi criada por este comando. Mova a pasta e tente de novo.")
        shutil.rmtree(OUT)
    shutil.copytree(ROOT / "web" / "static", OUT / "static")
    (OUT / MARK).touch()
    (OUT / "static" / "js" / "progress.js").unlink()  # trocado por site.js


def _relative_links(html: str, base: str) -> str:
    """Troca "/topic/x" por "../../topic/x/": o site pode morar em usuario.github.io/repo/."""

    def fix(match: re.Match) -> str:
        path = match[2]
        if path and not path.startswith("static/"):
            page, sep, anchor = path.partition("#")
            path = f"{page}/{sep}{anchor}"
        return f'{match[1]}="{(base + path) or "./"}"'

    parts = RAW_BLOCK.split(html)
    return "".join(p if i % 2 else LINK.sub(fix, p) for i, p in enumerate(parts))


def _write(path: str, response) -> None:
    folder = OUT / path
    folder.mkdir(parents=True, exist_ok=True)
    base = "../" * len(Path(path).parts)
    html = response.body.decode("utf-8")
    html = html.replace("<head>", f'<head>\n  <script>window.BASE = "{base}";</script>', 1)
    (folder / "index.html").write_text(_relative_links(html, base), encoding="utf-8", newline="\n")


def build() -> None:
    _prepare_output()
    seed()
    env = main.templates.env
    env.globals["site"] = True
    env.globals["static_mtime"] = lambda rel: format(
        zlib.crc32((OUT / "static" / rel).read_bytes()), "x"
    )
    request = Request({"type": "http", "method": "GET", "path": "/", "headers": []})

    with database.SessionLocal() as db:
        roadmaps = db.scalars(select(Roadmap).order_by(Roadmap.position)).all()
        courses = [
            {"slug": r.slug, "topics": [[t.slug, t.title] for m in r.modules for t in m.topics]}
            for r in roadmaps
        ]
        (OUT / "static" / "js" / "cursos.js").write_text(
            "// Gerado por tools/build_site.py.\nconst CURSOS = "
            + json.dumps(courses, ensure_ascii=False, separators=(",", ":"))
            + ";\n",
            encoding="utf-8",
            newline="\n",
        )
        _write("", main.index(request, db))
        _write("revisar", main.revisar_page(request, db))
        _write("configuracoes", main.configuracoes_page(request, db))
        for course in courses:
            _write(f"roadmap/{course['slug']}", main.roadmap_page(course["slug"], request, db))
            for slug, _ in course["topics"]:
                _write(f"topic/{slug}", main.topic_page(slug, request, db))

    total = sum(len(c["topics"]) for c in courses)
    size = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file()) / 1e6
    print(f"Site criado em {OUT}: {len(courses)} cursos, {total} lições, {size:.0f} MB.")


if __name__ == "__main__":
    build()
