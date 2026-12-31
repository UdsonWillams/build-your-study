"""Lê um curso escrito em arquivos Markdown pequenos (um por tópico).

    content/russo-do-zero/
      curso.md                         # título, descrição, idioma...
      03-perguntas-e-negacao/
        _modulo.md                     # título e resumo do módulo
        01-palavras-interrogativas.md  # lição + exercícios de um tópico

A ordem vem do número no começo do nome. O progresso do aluno é ligado ao `slug`
de cada tópico: renomear o arquivo é seguro, mudar o `slug` perde o progresso.

`load_course()` devolve o mesmo dict que os JSONs de `content/` têm, então o resto
do app não sabe a diferença. O formato está explicado em `content/COMO-EDITAR.md`.
"""

import re
from pathlib import Path

EXERCISES_MARK = "# Exercícios"
TYPES = ("quiz", "text", "audio", "speak", "xadrez", "casas")
CYRILLIC = re.compile(r"[А-Яа-яЁё]")
OPTION = re.compile(r"- \[( |x|X)\] (.+)")
FIELD = re.compile(r"(P|R|Aceita|Áudio|Voz|Posição): ?(.*)")


FEN = re.compile(r"[1-8pnbrqkPNBRQK/]+ [wb] (-|[KQkq]+) (-|[a-h][36]) \d+ \d+")
SQUARES = re.compile(r"[a-h][1-8]( [a-h][1-8])*")


def _normalize(s: str) -> str:
    """Mesma comparação do corretor (runner.js), sem as contrações do inglês."""
    s = re.sub(r"[.,!?;:'\"’‘“”…–—-]", "", s.lower().replace("ё", "е"))
    return re.sub(r"\s+", " ", s).strip()


def _read(path: Path) -> tuple[dict, list[str], int]:
    """Separa o cabeçalho (entre ---) do corpo. Devolve também a linha do corpo."""
    lines = path.read_text(encoding="utf-8-sig").split("\n")
    if lines[0].strip() != "---" or "---" not in [x.strip() for x in lines[1:]]:
        raise ValueError(f"{path}: falta o cabeçalho entre linhas ---")
    end = next(i for i, x in enumerate(lines[1:], 1) if x.strip() == "---")
    meta = {}
    for n, line in enumerate(lines[1:end], 2):
        if not line.strip():
            continue
        key, sep, value = line.partition(":")
        if not sep:
            raise ValueError(f"{path}, linha {n}: esperado 'campo: valor'")
        meta[key.strip()] = value.strip()
    return meta, lines[end + 1:], end + 2


def _need(meta: dict, path: Path, *keys: str) -> None:
    missing = [k for k in keys if not meta.get(k)]
    if missing:
        raise ValueError(f"{path}: faltam no cabeçalho: {', '.join(missing)}")


def _finish(ex: dict, where: str, lang: str) -> dict:
    """Completa os campos deduzidos e barra os erros de autoria mais comuns."""
    kind = ex["type"]
    if not ex.get("prompt"):
        raise ValueError(f"{where}: exercício sem P:")
    if kind == "quiz":
        options = ex.get("options", [])
        if ex.pop("marked", 0) != 1:
            raise ValueError(f"{where}: marque exatamente uma alternativa com [x]")
        if len(options) < 2 or len({_normalize(o) for o in options}) != len(options):
            raise ValueError(f"{where}: alternativas faltando ou iguais para o corretor")
    if not ex.get("solution"):
        raise ValueError(f"{where}: exercício sem resposta")
    fen = ex.get("starter_code")
    if fen and not FEN.fullmatch(fen):
        raise ValueError(f"{where}: Posição: não está no formato FEN")
    if kind in ("xadrez", "casas") and not fen:
        raise ValueError(f"{where}: exercício sem Posição:")
    if kind == "casas" and not SQUARES.fullmatch(ex["solution"]):
        raise ValueError(f"{where}: R: deve ter só casas, como 'e4 d5'")
    if kind in ("audio", "speak"):
        if not (lang or ex.get("audio_lang")):
            raise ValueError(f"{where}: falta 'Voz:' (ou 'idioma:' no curso.md)")
        ex.setdefault("audio_text", ex["solution"])
        if _normalize(ex["audio_text"]) != _normalize(ex["solution"]):
            raise ValueError(f"{where}: Áudio: diferente de R:")
    if "audio_lang" not in ex:
        # Exercício só em português: voz pt-BR e sem teclado cirílico.
        shown = " ".join(ex["options"]) if kind == "quiz" else ex["solution"]
        portuguese = (
            lang.startswith("ru")
            and kind in ("quiz", "text")
            and not CYRILLIC.search(shown)
        )
        ex["audio_lang"] = "pt-BR" if portuguese else lang
    return ex


def _exercises(lines: list[str], first: int, path: Path, lang: str) -> list[dict]:
    result: list[dict] = []
    ex, where = None, ""
    names = {"P": "prompt", "R": "solution", "Áudio": "audio_text", "Voz": "audio_lang", "Posição": "starter_code"}
    for n, raw in enumerate(lines, first):
        line = raw.strip()
        here = f"{path}, linha {n}"
        if not line:
            continue
        if line.startswith("## "):
            if ex is not None:
                result.append(_finish(ex, where, lang))
            ex, where = {"type": line[3:].strip()}, here
            if ex["type"] not in TYPES:
                raise ValueError(f"{here}: tipo desconhecido '{ex['type']}' (use {', '.join(TYPES)})")
            continue
        option, field = OPTION.fullmatch(line), FIELD.fullmatch(line)
        if ex is None or not (option or field):
            raise ValueError(f"{here}: não entendi esta linha: {line}")
        if option:
            if ex["type"] != "quiz":
                raise ValueError(f"{here}: alternativa fora de um quiz")
            ex.setdefault("options", []).append(option[2])
            if option[1] != " ":
                ex["marked"] = ex.get("marked", 0) + 1
                ex["solution"] = option[2]
        elif field[1] == "Aceita":
            if ex["type"] not in ("text", "audio", "xadrez") or not field[2]:
                raise ValueError(f"{here}: 'Aceita:' é uma outra resposta certa de um text, audio ou xadrez")
            ex.setdefault("accept", []).append(field[2])
        else:
            key = names[field[1]]
            if key in ex:
                raise ValueError(f"{here}: '{field[1]}:' repetido (para outra resposta certa, use 'Aceita:')")
            ex[key] = field[2]
    if ex is not None:
        result.append(_finish(ex, where, lang))
    for i, item in enumerate(result):
        item["position"] = i
    return result


def _topic(path: Path, lang: str) -> dict:
    meta, body, first = _read(path)
    _need(meta, path, "slug", "titulo")
    marks = [i for i, x in enumerate(body) if x.strip() == EXERCISES_MARK]
    if not marks:
        raise ValueError(f"{path}: falta a linha '{EXERCISES_MARK}'")
    cut = marks[-1]
    return {
        "slug": meta["slug"],
        "title": meta["titulo"],
        "lesson_md": "\n".join(body[:cut]).strip(),
        "exercises": _exercises(body[cut + 1:], first + cut + 1, path, lang),
    }


def load_course(folder: Path) -> dict:
    """Monta o curso inteiro a partir da pasta (a que contém `curso.md`)."""
    path = folder / "curso.md"
    meta, body, _ = _read(path)
    _need(meta, path, "slug", "titulo")
    lang = meta.get("idioma", "")
    modules = []
    seen: dict[str, Path] = {}
    for m_dir in sorted(p for p in folder.iterdir() if p.is_dir()):
        info = m_dir / "_modulo.md"
        m_meta, m_body, _ = _read(info)
        _need(m_meta, info, "slug", "titulo")
        topics = []
        for t_path in sorted(m_dir.glob("[0-9]*.md")):
            topics.append({**_topic(t_path, lang), "position": len(topics)})
            slug = topics[-1]["slug"]
            if slug in seen:
                raise ValueError(f"{t_path}: slug '{slug}' já usado em {seen[slug]}")
            seen[slug] = t_path
        modules.append({
            "slug": m_meta["slug"],
            "title": m_meta["titulo"],
            "level": m_meta.get("nivel", ""),
            "summary": "\n".join(m_body).strip(),
            "topics": topics,
            "position": len(modules),
        })
    return {
        "slug": meta["slug"],
        "title": meta["titulo"],
        "description": "\n".join(body).strip(),
        "category": meta.get("categoria", "Geral"),
        "icon": meta.get("icone", "📚"),
        "level": meta.get("nivel", "Iniciante"),
        "position": int(meta.get("posicao", 0)),
        "modules": modules,
    }
