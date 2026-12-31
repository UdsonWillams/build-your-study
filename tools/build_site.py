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
from html import unescape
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
# Só avisam o navegador para conectar antes; não são arquivos.
PRECONNECT = re.compile(r"https://[^/]+")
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


def _write_app() -> None:
    """Manifesto, pacote de páginas e sw.js: o que faz o site instalar e abrir sem internet."""
    manifest = {
        "id": "/estudai",
        "name": "Estudaí",
        "short_name": "Estudaí",
        "description": "Aprenda o que quiser no seu próprio ritmo.",
        "lang": "pt-BR",
        "start_url": "../",
        "scope": "../",
        "display": "standalone",
        "background_color": "#ffffff",
        "theme_color": "#ffffff",
        "icons": [
            {"src": "icons/192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "icons/512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
        "shortcuts": [{"name": "Revisar", "url": "../revisar/"}],
    }
    (OUT / "static" / "estudai.webmanifest").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
    )

    pages, others = {}, []
    for file in sorted(OUT.rglob("*")):
        if not file.is_file() or file.name == MARK:
            continue
        path = file.relative_to(OUT).as_posix()
        if file.suffix in (".html", ".js", ".css", ".svg"):
            pages[path] = file.read_text(encoding="utf-8")
        else:
            others.append(path)

    cdn = set()
    for path, text in pages.items():
        if path.endswith(".html"):
            cdn.update(re.findall(r'<(?:script|link)[^>]*(?:src|href)="(https://[^"]+[^"/])"', text))
        elif path.endswith(".css"):
            cdn.update(re.findall(r"@import url\('(https://[^']+)'\)", text))
    cdn = {unescape(u) for u in cdn if not PRECONNECT.fullmatch(u)}
    # Arquivos que estes pedem depois, e que não aparecem nas páginas.
    for url in list(cdn):
        if url.endswith("/duotone/style.css"):
            cdn.add(url.replace("style.css", "Phosphor-Duotone.woff2"))
        elif url.endswith("/sql-wasm.js"):
            cdn.add(url.removesuffix(".js") + ".wasm")

    worker = (ROOT / "web" / "pwa" / "sw.js").read_text(encoding="utf-8")
    seal = zlib.crc32(worker.encode())
    for path, text in pages.items():
        seal = zlib.crc32(f"{path}\0{text}".encode(), seal)
    for path in others:
        seal = zlib.crc32((OUT / path).read_bytes(), seal)
    version = format(seal, "08x")
    (OUT / "pacote.json").write_text(
        json.dumps({"version": version, "files": pages}, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
        newline="\n",
    )
    for name, value in (
        ('"__VERSION__"', version),
        ("__FILES__", others),
        ("__CDN__", sorted(cdn)),
    ):
        worker = worker.replace(name, json.dumps(value))
    (OUT / "sw.js").write_text(worker, encoding="utf-8", newline="\n")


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

    _write_app()
    total = sum(len(c["topics"]) for c in courses)
    size = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file()) / 1e6
    print(f"Site criado em {OUT}: {len(courses)} cursos, {total} lições, {size:.0f} MB.")


if __name__ == "__main__":
    build()
