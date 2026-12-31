// Tabuleiro de xadrez: diagramas nas lições e exercícios de jogar ou tocar em casas.
// As regras (lances legais, xeque-mate) são do chess.js; aqui ficam desenho e toque.
// A notação do conteúdo é a brasileira: R rei, D dama, T torre, B bispo, C cavalo.

const Xadrez = (function () {
  const FILES = "abcdefgh";
  const TO_ENGLISH = { R: "K", D: "Q", T: "R", B: "B", C: "N" };
  const TO_PORTUGUESE = { K: "R", Q: "D", R: "T", B: "B", N: "C" };
  const english = (move) => move.replace(/[RDTBC]/g, (c) => TO_ENGLISH[c]);
  const portuguese = (move) => move.replace(/[KQRBN]/g, (c) => TO_PORTUGUESE[c]);
  const plain = (move) => move.replace(/[+#]/g, "");
  const words = (text) => text.trim().split(/\s+/).filter(Boolean);
  const NAMES = { k: "rei", q: "dama", r: "torre", b: "bispo", n: "cavalo", p: "peão" };

  const BASE = '<rect x="24" y="78" width="52" height="11" rx="4"/>';
  const SHAPES = {
    p: '<path d="M50 38C43 52 36 62 33 78H67C64 62 57 52 50 38Z"/><circle cx="50" cy="32" r="14"/>',
    r: '<path d="M27 17H39V26H44V17H56V26H61V17H73V37L65 45V66L70 78H30L35 66V45L27 37Z"/><path d="M35 45H65M35 66H65" fill="none"/>',
    b: '<path d="M50 20C37 30 30 40 30 51C30 59 35 64 40 66L35 78H65L60 66C65 64 70 59 70 51C70 40 63 30 50 20Z"/><circle cx="50" cy="15" r="6"/><path d="M50 36V54M42 45H58" fill="none"/>',
    n: '<path d="M31 78C30 61 45 57 48 45C42 49 37 53 31 56C25 58 19 52 21 46L33 30L34 15L45 23C67 23 78 46 73 78Z"/><circle class="olho" cx="40" cy="34" r="3.5"/><path d="M56 32C64 42 66 54 65 68" fill="none"/>',
    q: '<path d="M22 32L33 60L36 78H64L67 60L78 32L62 50L59 23L50 48L41 23L38 50Z"/><circle cx="21" cy="28" r="5.5"/><circle cx="40" cy="19" r="5.5"/><circle cx="60" cy="19" r="5.5"/><circle cx="79" cy="28" r="5.5"/><path d="M34 63H66" fill="none"/>',
    k: '<path class="cruz" d="M50 8V30M41 17H59" fill="none"/><path d="M50 32C41 22 20 28 22 45C23 56 33 62 35 78H65C67 62 77 56 78 45C80 28 59 22 50 32Z"/><path d="M34 66H66M50 32V60" fill="none"/>',
  };

  function pieceElement(letter) {
    const color = letter === letter.toUpperCase() ? "branca" : "preta";
    const span = document.createElement("span");
    span.className = `peca peca-${color}`;
    span.dataset.letter = letter;
    span.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[letter.toLowerCase()]}${BASE}</svg>`;
    return span;
  }

  // "8/8/3N4/… w - - 0 1" → { d6: "N" }
  function piecesOf(fen) {
    const pieces = {};
    fen.split(" ")[0].split("/").forEach((row, r) => {
      let file = 0;
      for (const c of row) {
        if (/\d/.test(c)) file += Number(c);
        else pieces[FILES[file++] + (8 - r)] = c;
      }
    });
    return pieces;
  }

  // Quem joga fica embaixo.
  function drawBoard(fen, interactive) {
    const flipped = fen.split(" ")[1] === "b";
    const board = document.createElement("div");
    board.className = "tabuleiro";
    const squares = {};
    for (let row = 0; row < 8; row++)
      for (let col = 0; col < 8; col++) {
        const file = flipped ? 7 - col : col;
        const rank = flipped ? row + 1 : 8 - row;
        const name = FILES[file] + rank;
        const el = document.createElement(interactive ? "button" : "div");
        if (interactive) el.type = "button";
        el.className = `casa ${(file + rank) % 2 ? "casa-escura" : "casa-clara"}`;
        el.dataset.casa = name;
        if (row === 7) el.dataset.coluna = FILES[file];
        if (col === 0) el.dataset.linha = rank;
        squares[name] = el;
        board.append(el);
      }
    const place = (position) => {
      const pieces = piecesOf(position);
      Object.entries(squares).forEach(([name, el]) => {
        const letter = pieces[name];
        const old = el.querySelector(".peca");
        if ((old ? old.dataset.letter : undefined) !== letter) {
          if (old) old.remove();
          if (letter) el.append(pieceElement(letter));
        }
        if (interactive)
          el.setAttribute(
            "aria-label",
            letter
              ? `${name}, ${NAMES[letter.toLowerCase()]} ${letter === letter.toUpperCase() ? "branco" : "preto"}`
              : name,
          );
      });
    };
    place(fen);
    return { board, squares, place, flipped };
  }

  function arrow(from, to, flipped) {
    const at = (name) => {
      const x = FILES.indexOf(name[0]);
      const y = 8 - Number(name[1]);
      return flipped ? [7.5 - x, 7.5 - y] : [x + 0.5, y + 0.5];
    };
    const [x1, y1] = at(from);
    const [x2, y2] = at(to);
    const size = Math.hypot(x2 - x1, y2 - y1);
    const [ux, uy] = [(x2 - x1) / size, (y2 - y1) / size];
    const [bx, by] = [x2 - ux * 0.42, y2 - uy * 0.42];
    return (
      `<path d="M${x1 + ux * 0.3} ${y1 + uy * 0.3}L${bx} ${by}" stroke-width="0.17" fill="none"/>` +
      `<path d="M${x2} ${y2}L${bx - uy * 0.24} ${by + ux * 0.24}L${bx + uy * 0.24} ${by - ux * 0.24}Z" stroke="none"/>`
    );
  }

  // Diagrama parado. Texto: a posição e, se houver, "setas: e2e4" e "casas: d5 e5".
  function diagram(text) {
    const lines = text.trim().split("\n");
    const { board, squares, flipped } = drawBoard(lines[0], false);
    lines.slice(1).forEach((line) => {
      const [key, value = ""] = line.split(":");
      if (key.trim() === "casas")
        words(value).forEach((name) => squares[name].classList.add("is-marcada"));
      if (key.trim() === "setas")
        board.insertAdjacentHTML(
          "beforeend",
          `<svg class="setas" viewBox="0 0 8 8" aria-hidden="true">${words(value)
            .map((m) => arrow(m.slice(0, 2), m.slice(2, 4), flipped))
            .join("")}</svg>`,
        );
    });
    board.setAttribute("role", "img");
    board.setAttribute("aria-label", "Diagrama de xadrez");
    return board;
  }

  function renderDiagrams(root) {
    root.querySelectorAll("code.language-xadrez").forEach((code) => {
      code.closest("pre").replaceWith(diagram(code.textContent));
    });
  }

  // Exercício. onAnswer é chamado quando há o que corrigir; check() diz se está certo.
  function exercise(ex, onAnswer) {
    const fen = ex.querySelector("[data-fen]").textContent.trim();
    const area = ex.querySelector("[data-board]");
    if (ex.dataset.type === "quiz") {
      area.append(diagram(fen));
      return null;
    }
    const { board, squares, place } = drawBoard(fen, true);
    const note = document.createElement("p");
    note.className = "tabuleiro-nota";
    area.append(board, note);
    const solution = ex.querySelector("[data-solution-code]").textContent.trim();
    const control = { board, squares, place, note, fen, solution };
    // Mexer no tabuleiro vale como digitar: guarda e esconde a correção anterior.
    control.touched = () => ex.dispatchEvent(new Event("input", { bubbles: true }));
    return ex.dataset.type === "casas"
      ? squaresExercise(control)
      : movesExercise(control, ex, onAnswer);
  }

  function squaresExercise({ squares, touched, solution, note }) {
    const right = words(solution);
    let chosen = [];
    const paint = (graded) => {
      Object.entries(squares).forEach(([name, el]) => {
        const on = chosen.includes(name);
        el.classList.toggle("is-escolhida", on && !graded);
        el.classList.toggle("is-certa", on && !!graded && right.includes(name));
        el.classList.toggle("is-errada", on && !!graded && !right.includes(name));
        el.setAttribute("aria-pressed", on);
      });
      note.textContent = chosen.length === 1 ? "1 casa" : `${chosen.length} casas`;
    };
    Object.entries(squares).forEach(([name, el]) =>
      el.addEventListener("click", () => {
        chosen = chosen.includes(name)
          ? chosen.filter((c) => c !== name)
          : [...chosen, name];
        paint();
        touched();
      }),
    );
    paint();
    return {
      read: () => chosen.join(" "),
      write(answer) {
        chosen = words(answer);
        paint();
      },
      solve() {
        chosen = [...right];
        paint(true);
      },
      check() {
        if (!chosen.length) return null;
        paint(true);
        const hits = chosen.filter((c) => right.includes(c)).length;
        return hits === right.length && chosen.length === right.length;
      },
      hint() {
        const extra = chosen.filter((c) => !right.includes(c)).length;
        const left = right.length - chosen.length + extra;
        if (extra || !left) return "";
        return left === 1 ? "Falta 1 casa." : `Faltam ${left} casas.`;
      },
    };
  }

  function movesExercise({ board, squares, place, touched, fen, solution, note }, ex, onAnswer) {
    const accept = ex.querySelector("[data-accept]");
    const lines = [solution, ...(accept ? JSON.parse(accept.textContent) : [])].map(words);
    const mates = solution.endsWith("#"); // qualquer mate no último lance serve
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let game;
    let played; // lances na notação do conteúdo
    let selected = null;
    let verdict = null;
    let busy = false;
    let shown = false; // a solução está no tabuleiro
    let run = 0; // muda a cada recomeço: os lances agendados antes não valem mais

    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const legal = (from) => game.moves({ square: from, verbose: true });

    function paint() {
      const canPlay = !busy && verdict !== true && !shown;
      const targets = selected ? legal(selected).map((m) => m.to) : [];
      Object.entries(squares).forEach(([name, el]) => {
        const piece = game.get(name);
        el.classList.toggle("is-minha", canPlay && !!piece && piece.color === game.turn());
        el.classList.toggle("is-escolhida", name === selected);
        el.classList.toggle("is-destino", targets.includes(name));
      });
      note.textContent = played.length
        ? played.join("  ")
        : fen.split(" ")[1] === "w"
          ? "Brancas jogam"
          : "Pretas jogam";
    }
    function lastMove(move) {
      Object.values(squares).forEach((el) => el.classList.remove("is-lance"));
      if (move) [move.from, move.to].forEach((s) => squares[s].classList.add("is-lance"));
    }
    function reset() {
      run += 1;
      game = new Chess(fen);
      played = [];
      selected = null;
      verdict = null;
      busy = false;
      shown = false;
      place(fen);
      lastMove(null);
      paint();
    }

    // A peça desliza da casa antiga para a nova.
    function slide(move) {
      const from = squares[move.from].getBoundingClientRect();
      const to = squares[move.to].getBoundingClientRect();
      const piece = squares[move.to].querySelector(".peca");
      if (calm || !from.width || !piece) return;
      piece.animate(
        [
          { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, zIndex: 3 },
          { transform: "none", zIndex: 3 },
        ],
        { duration: 180, easing: "ease-out" },
      );
    }
    function apply(move, animate = true) {
      played.push(portuguese(move.san));
      place(game.fen());
      lastMove(move);
      if (animate) slide(move);
    }
    const playText = (text, animate) => {
      const move = game.move(english(text), { sloppy: true });
      if (move) apply(move, animate);
      return move;
    };

    async function tryMove(from, to, dragged) {
      const n = played.length;
      const open = lines.filter((line) =>
        played.every((m, i) => plain(m) === plain(line[i] || "")),
      );
      const wanted = open.find((line) => {
        const test = new Chess(game.fen());
        const move = test.move(english(line[n] || ""), { sloppy: true });
        return move && move.from === from && move.to === to;
      });
      // Peão que chega ao fim vira dama, a não ser que a resposta peça outra peça.
      const promotion = wanted ? (english(wanted[n]).match(/=([QRBN])/) || [])[1] : "";
      const before = game.fen();
      const move = game.move({ from, to, promotion: (promotion || "Q").toLowerCase() });
      if (!move) return;
      selected = null;
      apply(move, !dragged);
      const current = run;
      const done = wanted ? n + 1 >= wanted.length : mates && game.in_checkmate();
      if (done) {
        verdict = true;
        paint();
        return onAnswer();
      }
      busy = true;
      paint();
      await wait(wanted ? 450 : 600);
      if (current !== run) return;
      busy = false;
      if (wanted) playText(wanted[n + 1]);
      else {
        verdict = false;
        game.load(before);
        played.pop();
        place(before);
        lastMove(null);
        onAnswer();
        verdict = null;
      }
      paint();
    }

    function tap(name) {
      if (busy || verdict === true) return;
      if (shown) {
        reset();
        return touched();
      }
      if (selected && legal(selected).some((m) => m.to === name)) {
        const from = selected;
        touched();
        return tryMove(from, name);
      }
      const piece = game.get(name);
      selected = piece && piece.color === game.turn() && selected !== name ? name : null;
      paint();
    }

    // Arrastar também vale. O toque simples continua no clique, que serve ao teclado.
    let drag = null;
    let ignoreClick = false;
    Object.entries(squares).forEach(([name, el]) =>
      el.addEventListener("click", () => {
        if (!ignoreClick) tap(name);
        ignoreClick = false;
      }),
    );
    board.addEventListener("pointerdown", (e) => {
      ignoreClick = false;
      const square = e.target.closest(".is-minha");
      if (!square || !e.isPrimary) return;
      drag = { name: square.dataset.casa, piece: square.querySelector(".peca"), x: e.clientX, y: e.clientY };
    });
    board.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
      if (!drag.moving && Math.hypot(dx, dy) < 8) return;
      if (!drag.moving) {
        drag.moving = true;
        board.setPointerCapture(e.pointerId);
        selected = drag.name;
        paint();
      }
      drag.piece.style.transform = `translate(${dx}px, ${dy}px) scale(1.25)`;
      drag.piece.style.zIndex = 4;
    });
    const drop = (e) => {
      if (!drag) return;
      const { name, piece, moving } = drag;
      drag = null;
      if (!moving) return;
      piece.style.transform = piece.style.zIndex = "";
      ignoreClick = true;
      setTimeout(() => (ignoreClick = false));
      const under =
        e.type === "pointerup" &&
        document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.dataset.casa);
      const to = under && board.contains(under) ? under.dataset.casa : null;
      if (to && legal(name).some((m) => m.to === to)) {
        touched();
        tryMove(name, to, true);
      }
    };
    board.addEventListener("pointerup", drop);
    board.addEventListener("pointercancel", drop);

    reset();
    return {
      read: () => (verdict === true ? played.join(" ") : ""),
      write(answer) {
        reset();
        if (!answer) return;
        words(answer).forEach((m) => playText(m, false));
        verdict = true;
        paint();
      },
      async solve() {
        reset();
        shown = true;
        paint();
        const current = run;
        for (const move of lines[0]) {
          await wait(calm ? 0 : 450);
          if (current !== run) return;
          playText(move);
          paint();
        }
      },
      check: () => verdict,
      hint: () => "",
    };
  }

  return { renderDiagrams, exercise };
})();
