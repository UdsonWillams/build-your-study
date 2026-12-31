"""Aplicação FastAPI: serve o site (Jinja2) e a API de progresso.

Roda com:  uvicorn app.main:app --reload
"""

from contextlib import asynccontextmanager
from itertools import groupby
from pathlib import Path
from urllib.parse import urlsplit

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, PlainTextResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy import delete, select
from sqlalchemy.orm import Session, selectinload

from .database import get_db
from .models import DeletedRoadmap, Exercise, Module, Progress, Roadmap, Topic
from .schemas import ImportOut, ProgressFile, ProgressIn, ProgressOut
from .seed import seed
from .videos import load_videos

BASE_DIR = Path(__file__).resolve().parent.parent
WEB_DIR = BASE_DIR / "web"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Cria as tabelas e carrega o conteúdo dos JSONs na inicialização.
    seed()
    yield


app = FastAPI(title="Estudaí", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=WEB_DIR / "static"), name="static")


@app.middleware("http")
async def _block_other_sites(request: Request, call_next):
    """Recusa mudanças pedidas por outros sites.

    O app não tem login: sem isto, uma página qualquer aberta no navegador poderia
    mandar um formulário para localhost e apagar um curso ou o progresso.
    """
    origin = request.headers.get("origin")
    if request.method not in ("GET", "HEAD", "OPTIONS") and origin is not None:
        if urlsplit(origin).netloc != request.headers.get("host"):
            return PlainTextResponse("Pedido de outro site recusado.", status_code=403)
    return await call_next(request)


templates = Jinja2Templates(directory=str(WEB_DIR / "templates"))


def _static_mtime(rel_path: str) -> int:
    """Timestamp do arquivo estático, usado como query param (?v=...) nas tags
    <link>/<script> — sem isso, o navegador pode continuar servindo uma versão
    antiga do CSS/JS em cache depois de uma mudança."""
    return int((WEB_DIR / "static" / rel_path).stat().st_mtime)


templates.env.globals["static_mtime"] = _static_mtime
# tools/build_site.py liga isto ao gerar o site sem servidor.
templates.env.globals["site"] = False


def _completed_topic_ids(db: Session) -> set[int]:
    return set(db.scalars(select(Progress.topic_id)).all())


def _next_topic(topics: list[Topic], completed: set[int]) -> Topic | None:
    """Onde o aluno parou: a primeira lição pendente depois da última concluída.

    Pela ordem do curso, e não por `completed_at`, que o reseed regrava. Se só
    sobraram lições puladas antes desse ponto, volta para a primeira delas.
    """
    last = max((i for i, t in enumerate(topics) if t.id in completed), default=-1)
    pending = [t for t in topics[last + 1:] + topics[:last + 1] if t.id not in completed]
    return pending[0] if pending else None


def _levels(modules: list[Module]) -> list[dict]:
    """Junta módulos seguidos do mesmo nível: "A1 — Iniciante" vira código e nome."""
    levels = []
    for level, group in groupby(modules, key=lambda m: m.level or ""):
        code, _, name = level.partition(" — ")
        levels.append({"code": code, "name": name, "modules": list(group)})
    return levels


def _course_languages(db: Session) -> list[dict]:
    """Idiomas estudados nos cursos ativos, com uma frase curta de cada para teste.

    Saem dos próprios exercícios de áudio e fala: um curso novo de qualquer idioma
    aparece em Configurações sem mexer no código.
    """
    rows = db.execute(
        select(Exercise.audio_lang, Exercise.audio_text)
        .join(Topic).join(Module).join(Roadmap)
        .where(Roadmap.active.is_(True), Exercise.type.in_(("audio", "speak")))
        .order_by(Roadmap.position, Module.position, Topic.position, Exercise.position)
    ).all()
    phrases: dict[str, list[str]] = {}
    for lang, text in rows:
        if lang and text:
            phrases.setdefault(lang, []).append(text)
    return [
        # A primeira frase curta do curso; se todas forem longas, a menor delas.
        {
            "code": lang,
            "sample": next((t for t in texts if 5 <= len(t) <= 25), min(texts, key=len)),
        }
        for lang, texts in phrases.items()
    ]


def _scores_by_topic_id(db: Session) -> dict[int, float]:
    """Nota de cada tópico já avaliado (tópicos só de leitura não entram)."""
    return {
        topic_id: score
        for topic_id, score in db.execute(
            select(Progress.topic_id, Progress.score).where(Progress.score.is_not(None))
        ).all()
    }


@app.get("/", response_class=HTMLResponse)
def index(request: Request, db: Session = Depends(get_db)):
    roadmaps = db.scalars(
        select(Roadmap)
        .where(Roadmap.active.is_(True))
        .options(selectinload(Roadmap.modules).selectinload(Module.topics))
        .order_by(Roadmap.position)
    ).all()
    completed = _completed_topic_ids(db)
    scores = _scores_by_topic_id(db)

    # Lista de categorias únicas
    categories = list(dict.fromkeys([rm.category for rm in roadmaps if rm.category]))

    # Progresso individual e global
    stats = {}
    total_all_topics = 0
    total_done_topics = 0

    for rm in roadmaps:
        topics = [t for m in rm.modules for t in m.topics]
        done = sum(1 for t in topics if t.id in completed)
        total_all_topics += len(topics)
        total_done_topics += done
        stats[rm.id] = {
            "total": len(topics),
            "done": done,
            "pct": round(100 * done / len(topics)) if topics else 0,
            "next": _next_topic(topics, completed),
            "scores": [scores[t.id] for t in topics if t.id in scores],
        }

    global_pct = (
        round(100 * total_done_topics / total_all_topics)
        if total_all_topics > 0
        else 0
    )

    return templates.TemplateResponse(
        request,
        "index.html",
        {
            "roadmaps": roadmaps,
            "completed": completed,
            "stats": stats,
            "categories": categories,
            "total_all_topics": total_all_topics,
            "total_done_topics": total_done_topics,
            "global_pct": global_pct,
        },
    )


@app.get("/roadmap/{slug}", response_class=HTMLResponse)
def roadmap_page(slug: str, request: Request, db: Session = Depends(get_db)):
    roadmap = db.scalar(
        select(Roadmap)
        .where(Roadmap.slug == slug)
        .options(selectinload(Roadmap.modules).selectinload(Module.topics))
    )
    if roadmap is None:
        raise HTTPException(status_code=404, detail="Curso não encontrado")

    completed = _completed_topic_ids(db)
    topics = [t for m in roadmap.modules for t in m.topics]
    done = sum(1 for t in topics if t.id in completed)
    pct = round(100 * done / len(topics)) if topics else 0

    scores = _scores_by_topic_id(db)
    graded = [scores[t.id] for t in topics if t.id in scores]
    average = round(sum(graded) / len(graded), 1) if graded else None

    return templates.TemplateResponse(
        request,
        "roadmap.html",
        {
            "roadmap": roadmap,
            "levels": _levels(roadmap.modules),
            "completed": completed,
            "done": done,
            "total": len(topics),
            "pct": pct,
            "next_topic": _next_topic(topics, completed),
            "scores": scores,
            "average": average,
            "graded_count": len(graded),
        },
    )


@app.get("/revisar", response_class=HTMLResponse)
def revisar_page(request: Request, db: Session = Depends(get_db)):
    """Exercícios errados de todos os cursos ativos; revisar.js monta a lista."""
    courses = db.scalars(select(Roadmap.slug).where(Roadmap.active.is_(True))).all()
    return templates.TemplateResponse(request, "revisar.html", {"courses": courses})


@app.get("/lixeira", response_class=HTMLResponse)
def lixeira_page(request: Request, db: Session = Depends(get_db)):
    roadmaps = db.scalars(
        select(Roadmap)
        .where(Roadmap.active.is_(False))
        .options(selectinload(Roadmap.modules).selectinload(Module.topics))
        .order_by(Roadmap.position)
    ).all()

    stats = {
        rm.id: {"total": sum(len(m.topics) for m in rm.modules)}
        for rm in roadmaps
    }

    return templates.TemplateResponse(
        request, "lixeira.html", {"roadmaps": roadmaps, "stats": stats},
    )


@app.get("/configuracoes", response_class=HTMLResponse)
def configuracoes_page(request: Request, db: Session = Depends(get_db)):
    return templates.TemplateResponse(
        request, "configuracoes.html", {"languages": _course_languages(db)}
    )


@app.post("/roadmap/{slug}/disable")
def disable_roadmap(slug: str, db: Session = Depends(get_db)):
    roadmap = db.scalar(select(Roadmap).where(Roadmap.slug == slug))
    if roadmap is None:
        raise HTTPException(status_code=404, detail="Curso não encontrado")
    roadmap.active = False
    db.commit()
    return RedirectResponse(url="/", status_code=303)


@app.post("/roadmap/{slug}/enable")
def enable_roadmap(slug: str, db: Session = Depends(get_db)):
    roadmap = db.scalar(select(Roadmap).where(Roadmap.slug == slug))
    if roadmap is None:
        raise HTTPException(status_code=404, detail="Curso não encontrado")
    roadmap.active = True
    db.commit()
    return RedirectResponse(url="/", status_code=303)


@app.post("/roadmap/{slug}/delete")
def delete_roadmap(slug: str, db: Session = Depends(get_db)):
    roadmap = db.scalar(select(Roadmap).where(Roadmap.slug == slug))
    if roadmap is None:
        raise HTTPException(status_code=404, detail="Curso não encontrado")
    if roadmap.active:
        raise HTTPException(
            status_code=400,
            detail="Desative o curso antes de excluí-lo definitivamente.",
        )
    db.delete(roadmap)
    if db.scalar(select(DeletedRoadmap).where(DeletedRoadmap.slug == slug)) is None:
        db.add(DeletedRoadmap(slug=slug))
    db.commit()
    return RedirectResponse(url="/lixeira", status_code=303)


@app.post("/roadmap/{slug}/reset-progress")
def reset_progress(slug: str, db: Session = Depends(get_db)):
    """Apaga o progresso (e as notas) de todos os tópicos deste curso."""
    roadmap = db.scalar(select(Roadmap).where(Roadmap.slug == slug))
    if roadmap is None:
        raise HTTPException(status_code=404, detail="Curso não encontrado")
    topic_ids = select(Topic.id).join(Module).where(Module.roadmap_id == roadmap.id)
    db.execute(delete(Progress).where(Progress.topic_id.in_(topic_ids)))
    db.commit()
    return RedirectResponse(url=f"/roadmap/{slug}", status_code=303)


@app.get("/topic/{slug}", response_class=HTMLResponse)
def topic_page(slug: str, request: Request, db: Session = Depends(get_db)):
    topic = db.scalar(
        select(Topic)
        .where(Topic.slug == slug)
        .options(selectinload(Topic.exercises))
    )
    if topic is None:
        raise HTTPException(status_code=404, detail="Tópico não encontrado")

    # Navegação: tópicos do mesmo roadmap em ordem (módulo, depois posição).
    roadmap = topic.module.roadmap
    ordered = [t for m in roadmap.modules for t in m.topics]
    idx = next(i for i, t in enumerate(ordered) if t.id == topic.id)
    prev_topic = ordered[idx - 1] if idx > 0 else None
    next_topic = ordered[idx + 1] if idx < len(ordered) - 1 else None

    completed = _completed_topic_ids(db)

    return templates.TemplateResponse(
        request,
        "topic.html",
        {
            "topic": topic,
            "video": load_videos().get(topic.slug),
            "module": topic.module,
            "roadmap": roadmap,
            "prev_topic": prev_topic,
            "next_topic": next_topic,
            "is_done": topic.id in completed,
            "score": _scores_by_topic_id(db).get(topic.id),
        },
    )


def _progress_out(db: Session) -> ProgressOut:
    return ProgressOut(
        completed_topic_ids=sorted(_completed_topic_ids(db)),
        scores=_scores_by_topic_id(db),
    )


@app.get("/api/progress", response_model=ProgressOut)
def get_progress(db: Session = Depends(get_db)):
    return _progress_out(db)


@app.post("/api/progress", response_model=ProgressOut)
def mark_progress(payload: ProgressIn, db: Session = Depends(get_db)):
    topic = db.get(Topic, payload.topic_id)
    if topic is None:
        raise HTTPException(status_code=404, detail="Tópico não encontrado")

    existing = db.scalar(select(Progress).where(Progress.topic_id == topic.id))
    if existing is None:
        db.add(Progress(topic_id=topic.id, score=payload.score))
        db.commit()
    elif payload.score is not None and (
        existing.score is None or payload.score > existing.score
    ):
        # Refazer o tópico só melhora a nota — nunca apaga um resultado melhor.
        existing.score = payload.score
        db.commit()

    return _progress_out(db)


@app.get("/api/progress/export", response_model=ProgressFile)
def export_progress(db: Session = Depends(get_db)):
    rows = db.execute(select(Topic.slug, Progress.score).join(Progress)).all()
    return ProgressFile(topics={slug: score for slug, score in rows})


@app.post("/api/progress/import", response_model=ImportOut)
def import_progress(payload: ProgressFile, db: Session = Depends(get_db)):
    """Soma o progresso do arquivo ao do banco: nunca desmarca nem baixa nota."""
    ids = dict(db.execute(select(Topic.slug, Topic.id)).all())
    saved = {p.topic_id: p for p in db.scalars(select(Progress)).all()}
    result = ImportOut()
    for slug, score in payload.topics.items():
        if slug not in ids:
            result.unknown += 1
            continue
        existing = saved.get(ids[slug])
        if existing is None:
            db.add(Progress(topic_id=ids[slug], score=score))
            result.added += 1
        elif score is not None and (existing.score is None or score > existing.score):
            existing.score = score
            result.improved += 1
    db.commit()
    return result


@app.delete("/api/progress/{topic_id}", response_model=ProgressOut)
def unmark_progress(topic_id: int, db: Session = Depends(get_db)):
    existing = db.scalar(select(Progress).where(Progress.topic_id == topic_id))
    if existing is not None:
        db.delete(existing)
        db.commit()
    return _progress_out(db)
