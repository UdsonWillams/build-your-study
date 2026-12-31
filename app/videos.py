"""Vídeos do YouTube que acompanham as lições: um arquivo por curso em content/videos/."""

import re
from functools import cache
from pathlib import Path
from typing import NamedTuple

VIDEOS_DIR = Path(__file__).resolve().parent / "content" / "videos"
LINK = re.compile(r"(?:youtube\.com/watch\?v=|youtu\.be/)([\w-]{11})")
TIME = re.compile(r"([\d:]*) ?(en)?")  # "12:30 en": em inglês, ganha a bandeira


class Video(NamedTuple):
    id: str
    duration: str
    channel: str
    title: str
    lang: str  # "" quando é em português


@cache
def load_videos() -> dict[str, Video]:
    """Vídeo de cada lição, pelo slug. Linhas que não começam com "- " são comentário."""
    videos: dict[str, Video] = {}
    for file in sorted(VIDEOS_DIR.glob("*.md")):
        for number, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
            if not line.startswith("- "):
                continue
            # O título fica por último porque pode ter "|".
            parts = [p.strip() for p in line[2:].split("|", 4)]
            link = LINK.search(parts[1]) if len(parts) == 5 else None
            time = TIME.fullmatch(parts[2]) if link else None
            if not time:
                raise ValueError(
                    f"{file.name}, linha {number}: use '- lição | link | duração | canal | título'"
                )
            if parts[0] in videos:
                raise ValueError(f"{file.name}, linha {number}: a lição '{parts[0]}' já tem vídeo")
            videos[parts[0]] = Video(link[1], time[1], *parts[3:], time[2] or "")
    return videos
