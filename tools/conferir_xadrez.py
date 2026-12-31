"""Confere posições e lances dos cursos de xadrez.

Uso: pip install chess && python tools/conferir_xadrez.py
"""

import re
import sys
from pathlib import Path

import chess

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.course_files import load_course  # noqa: E402

CONTENT = Path(__file__).resolve().parent.parent / "app" / "content"
TO_ENGLISH = str.maketrans("RDTBC", "KQRBN")
DIAGRAM = re.compile(r"```xadrez\n(.*?)```", re.S)


def reaches_mate(board: chess.Board, moves: int) -> bool:
    """O lado que joga força mate em até `moves` lances?"""
    for move in list(board.legal_moves):
        board.push(move)
        if board.is_checkmate():
            forced = True
        elif moves == 1 or board.is_game_over():
            forced = False
        else:
            forced = True
            for reply in list(board.legal_moves):
                board.push(reply)
                forced = reaches_mate(board, moves - 1)
                board.pop()
                if not forced:
                    break
        board.pop()
        if forced:
            return True
    return False


def check_line(fen: str, line: str, others: list[str]) -> list[str]:
    board = chess.Board(fen)
    problems = []
    if not board.is_valid():
        problems.append(f"posição impossível ({board.status()!r})")
    moves = line.split()
    if len(moves) % 2 == 0:
        problems.append("a linha termina com um lance do adversário")
    for i, text in enumerate(moves):
        try:
            move = board.parse_san(text.translate(TO_ENGLISH))
        except ValueError as error:
            return problems + [f"{text}: {error}"]
        written = board.san(move).translate(str.maketrans("KQRBN", "RDTBC"))
        if written != text:
            problems.append(f"{text} deveria ser {written}")
        # Num mate em vários lances, outro primeiro lance não pode servir também.
        if line.endswith("#") and i % 2 == 0 and i < len(moves) - 1:
            left = (len(moves) - i + 1) // 2
            for other in list(board.legal_moves) if left <= 3 else []:  # além disso, demora demais
                san = board.san(other).translate(str.maketrans("KQRBN", "RDTBC"))
                if other == move or any(o.split()[: i + 1] == [*moves[:i], san] for o in others):
                    continue
                board.push(other)
                same = board.is_checkmate() or (
                    not board.is_game_over()
                    and all(
                        (board.push(r), reaches_mate(board, left - 1), board.pop())[1]
                        for r in list(board.legal_moves)
                    )
                )
                board.pop()
                if same:
                    problems.append(f"{board.san(other)} também dá mate no mesmo prazo")
        board.push(move)
    return problems


def main() -> int:
    total = failures = 0
    for folder in sorted(p for p in CONTENT.iterdir() if p.is_dir()):
        for module in load_course(folder)["modules"]:
            for topic in module["topics"]:
                found = []
                for block in DIAGRAM.findall(topic["lesson_md"]):
                    total += 1
                    lines = block.strip().split("\n")
                    try:
                        chess.Board(lines[0])
                        for extra in lines[1:]:
                            for item in extra.split(":")[1].split():
                                chess.parse_square(item[:2]), chess.parse_square(item[-2:])
                    except (ValueError, IndexError) as error:
                        found.append(f"diagrama {lines[0]}: {error}")
                for ex in topic["exercises"]:
                    fen = ex.get("starter_code")
                    if not fen or ex["type"] not in ("xadrez", "casas", "quiz"):
                        continue
                    total += 1
                    chess.Board(fen)
                    if ex["type"] == "xadrez":
                        lines = [ex["solution"], *(ex.get("accept") or [])]
                        for line in lines:
                            found += [f"{ex['prompt']}: {p}" for p in check_line(fen, line, lines)]
                for problem in found:
                    print(f"{topic['slug']}: {problem}")
                failures += len(found)
    print(f"{total} posições, {failures} problemas")
    return bool(failures)


if __name__ == "__main__":
    sys.exit(main())
