"""Confere se os vídeos das lições ainda existem e podem tocar fora do YouTube.

Uso: python tools/conferir_videos.py
"""

import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.course_files import load_course  # noqa: E402
from app.videos import load_videos  # noqa: E402

CONTENT = Path(__file__).resolve().parent.parent / "app" / "content"
OEMBED = "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v="


def lesson_slugs() -> set[str]:
    courses = [json.loads(f.read_text(encoding="utf-8")) for f in CONTENT.glob("*.json")]
    courses += [load_course(f.parent) for f in CONTENT.glob("*/curso.md")]
    return {t["slug"] for c in courses for m in c["modules"] for t in m["topics"]}


def problem(video_id: str) -> str | None:
    try:
        with urllib.request.urlopen(OEMBED + video_id, timeout=15):
            return None
    except urllib.error.HTTPError as e:
        # 401 e 403: o dono não deixa tocar fora do YouTube; 400 e 404: não existe mais.
        return "não pode tocar fora do YouTube" if e.code in (401, 403) else f"fora do ar ({e.code})"
    except OSError as e:
        return f"não deu para conferir: {e}"


if __name__ == "__main__":
    videos, slugs, bad = load_videos(), lesson_slugs(), 0
    for slug, video in videos.items():
        error = problem(video.id) if slug in slugs else "essa lição não existe"
        if error:
            bad += 1
            print(f"{slug} | {video.title}: {error}")
    print(f"{len(videos)} vídeos, {bad} problemas")
    sys.exit(bool(bad))
