// Medalhas das lições e badges dos níveis. Vale para o app local e para o site: as
// páginas trazem a nota de cada lição em data-score e este arquivo pinta o resto.

const Medalhas = (function () {
  // Da maior para a menor: [medalha, nota mínima].
  const RULES = [
    ["ouro", 10],
    ["prata", 9],
    ["bronze", 6],
  ];
  const of = (score) => (RULES.find(([, min]) => score >= min) || [""])[0];

  function icon(medal, name = "ph-medal") {
    const i = document.createElement("i");
    i.className = `ph-duotone ${name} medal-icon`;
    if (medal) {
      i.dataset.medal = medal;
      i.title = `Medalha de ${medal}`;
      i.setAttribute("role", "img");
      i.setAttribute("aria-label", i.title);
    }
    return i;
  }

  return { NAMES: RULES.map(([name]) => name), of, icon };
})();

(function () {
  const readScore = (item) =>
    item.dataset.score ? Number(item.dataset.score) : null;

  function paintCounts(el, scores) {
    const parts = Medalhas.NAMES.map((medal) => {
      const n = scores.filter((s) => Medalhas.of(s) === medal).length;
      if (!n) return null;
      const span = document.createElement("span");
      span.append(Medalhas.icon(medal), ` ${n}`);
      return span;
    }).filter(Boolean);
    el.replaceChildren(...parts);
    el.hidden = parts.length === 0;
  }

  // --- Início ---
  document.querySelectorAll("[data-medal-counts][data-scores]").forEach((el) => {
    paintCounts(el, el.dataset.scores.split(",").filter(Boolean).map(Number));
  });

  // --- Curso ---
  const items = [...document.querySelectorAll(".topic-item")];
  if (!items.length) return;
  items.forEach((item) => {
    const score = readScore(item);
    if (score === null) return;
    const medal = Medalhas.of(score);
    if (medal) item.querySelector(".topic-title").after(Medalhas.icon(medal));
  });
  paintCounts(
    document.querySelector(".roadmap-detail-header [data-medal-counts]"),
    items.map(readScore).filter((s) => s !== null),
  );

  document.querySelectorAll(".level-card").forEach((card) => {
    const lessons = [...card.querySelectorAll(".topic-item")];
    const done = lessons.filter((l) => l.classList.contains("is-done")).length;
    card.querySelector(".level-count").textContent = `${done} de ${lessons.length} lições`;
    card.querySelector(".level-status .progress-bar span").style.width =
      `${(100 * done) / lessons.length}%`;

    const badge = document.querySelector(`.level-badge[href="#${card.id}"]`);
    if (!badge) return;
    const code = card.dataset.level;
    if (done === lessons.length) {
      // Média sem arredondar: ouro só com 10 em tudo.
      const scores = lessons.map(readScore).filter((s) => s !== null);
      const medal = scores.length
        ? Medalhas.of(scores.reduce((a, b) => a + b, 0) / scores.length)
        : "";
      badge.classList.add("is-earned");
      if (medal) badge.dataset.medal = medal;
      badge.replaceChildren(Medalhas.icon(medal, "ph-trophy"), ` ${code}`);
      badge.title = medal ? `${code} concluído: ${medal}` : `${code} concluído`;
      card.querySelector(".level-count").textContent = "Concluído";
    } else {
      badge.classList.toggle("is-current", card.open);
      badge.title = `${code}: ${done} de ${lessons.length} lições`;
      if (done || card.open) badge.querySelector("i").className = "ph-duotone ph-circle-half";
    }
  });
})();
