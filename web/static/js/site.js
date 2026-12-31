// Versão do app publicada como site, sem servidor: o progresso fica no navegador.
// As páginas são geradas por tools/build_site.py sem nenhum progresso; este arquivo
// preenche notas, contagens e o botão "Continuar" ao abrir. Usa CURSOS (cursos.js),
// também gerado: [{ slug, topics: [[slug, título], ...] }].

const Progress = (function () {
  const KEY = "build-your-study:progresso";

  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch (e) {
      return {};
    }
  }
  const write = (topics) => localStorage.setItem(KEY, JSON.stringify(topics));

  // Mesma regra do servidor: concluir de novo nunca baixa a nota.
  function merge(topics, slug, score) {
    if (!(slug in topics)) {
      topics[slug] = score;
      return "added";
    }
    if (score !== null && (topics[slug] === null || score > topics[slug])) {
      topics[slug] = score;
      return "improved";
    }
    return null;
  }

  return {
    read,

    // O id numérico só existe no banco do app; aqui a lição é a da página aberta.
    async markDone(_topicId, score = null) {
      const slug = document.querySelector(".lesson").dataset.storageKey.split(":")[2];
      const topics = read();
      if (merge(topics, slug, score)) write(topics);
    },

    async exportTopics() {
      return read();
    },

    async importTopics(incoming) {
      const known = new Set(CURSOS.flatMap((c) => c.topics.map(([slug]) => slug)));
      const topics = read();
      const result = { added: 0, improved: 0, unknown: 0 };
      Object.entries(incoming).forEach(([slug, score]) => {
        if (!known.has(slug)) result.unknown += 1;
        else {
          const change = merge(topics, slug, score);
          if (change) result[change] += 1;
        }
      });
      write(topics);
      return result;
    },

    resetCourse(course) {
      const topics = read();
      course.topics.forEach(([slug]) => delete topics[slug]);
      write(topics);
      Object.keys(localStorage)
        .filter((k) => k.startsWith(`respostas:${course.slug}:`))
        .forEach((k) => localStorage.removeItem(k));
      Revisao.forgetCourse(course.slug);
    },
  };
})();

(function () {
  const saved = Progress.read();
  const isDone = (slug) => slug in saved;
  const formatScore = (n) => n.toFixed(1).replace(".", ",");
  const percent = (done, total) => (total ? Math.round((100 * done) / total) : 0);

  // Igual a _next_topic() em app/main.py: a primeira pendente depois da última
  // concluída e, se não houver, a primeira que ficou para trás.
  function nextTopic(topics) {
    let last = -1;
    topics.forEach(([slug], i) => {
      if (isDone(slug)) last = i;
    });
    return [...topics.slice(last + 1), ...topics.slice(0, last + 1)].find(
      ([slug]) => !isDone(slug),
    );
  }

  function paintContinue(link, topics, done) {
    const next = nextTopic(topics);
    link.hidden = !next;
    if (!next) return;
    link.href = `${window.BASE}topic/${next[0]}/`;
    link.querySelector(".btn-course-label").textContent =
      `${done ? "Continuar" : "Começar"}: ${next[1]}`;
  }

  function icon(name) {
    const i = document.createElement("i");
    i.className = `ph-duotone ${name}`;
    return i;
  }

  // --- Início ---
  let allDone = 0;
  let allTotal = 0;
  document.querySelectorAll(".course-card[data-course]").forEach((card) => {
    const course = CURSOS.find((c) => c.slug === card.dataset.course);
    const total = course.topics.length;
    const done = course.topics.filter(([slug]) => isDone(slug)).length;
    const pct = percent(done, total);
    allDone += done;
    allTotal += total;
    card.querySelector(".progress-bar span").style.width = `${pct}%`;
    card.querySelector(".progress-status").textContent =
      pct === 100 ? "Concluído" : done ? "Em andamento" : "Não iniciado";
    card.querySelector(".progress-pct").textContent = `${pct}% (${done}/${total})`;
    card.querySelector("[data-medal-counts]").dataset.scores = course.topics
      .map(([slug]) => saved[slug])
      .filter((s) => typeof s === "number")
      .join(",");
    paintContinue(card.querySelector(".btn-course"), course.topics, done);
  });
  const global = document.querySelector(".global-progress-card");
  if (global) {
    const pct = percent(allDone, allTotal);
    global.querySelector(".global-progress-stats").textContent =
      `${allDone} de ${allTotal} lições (${pct}%)`;
    global.querySelector(".progress-bar span").style.width = `${pct}%`;
  }

  // --- Curso ---
  const header = document.querySelector(".roadmap-detail-header[data-course]");
  if (header) {
    const course = CURSOS.find((c) => c.slug === header.dataset.course);
    const total = course.topics.length;
    const done = course.topics.filter(([slug]) => isDone(slug)).length;
    const scores = course.topics
      .map(([slug]) => saved[slug])
      .filter((s) => typeof s === "number");
    let label = `${done}/${total} lições concluídas (${percent(done, total)}%)`;
    if (scores.length) {
      const average = scores.reduce((a, b) => a + b, 0) / scores.length;
      label += ` · média ${formatScore(average)} em ${scores.length} ${scores.length === 1 ? "lição" : "lições"}`;
    }
    header.querySelector(".progress-label").textContent = label;
    header.querySelector(".progress-bar span").style.width = `${percent(done, total)}%`;
    document.querySelectorAll(".level-card").forEach((level) => {
      level.open = !!nextTopic(course.topics) &&
        !!level.querySelector(`[data-topic="${nextTopic(course.topics)[0]}"]`);
    });
    paintContinue(header.querySelector(".btn-continue"), course.topics, done);

    const next = nextTopic(course.topics);
    document.querySelectorAll(".module-card").forEach((card) => {
      const items = [...card.querySelectorAll("[data-topic]")];
      const finished = items.filter((item) => isDone(item.dataset.topic));
      finished.forEach((item) => {
        item.classList.add("is-done");
        item.querySelector(".check").replaceChildren(icon("ph-check-circle"));
        item.dataset.score = saved[item.dataset.topic] ?? "";
      });
      card.open = !!next && items.some((item) => item.dataset.topic === next[0]);
      const complete = items.length > 0 && finished.length === items.length;
      const counter = card.querySelector(".module-count");
      counter.classList.toggle("is-done", complete);
      counter.textContent = `${finished.length} de ${items.length}`;
      if (complete) counter.prepend(icon("ph-check-circle"), " ");
    });

    const options = header.querySelector(".course-options");
    options.hidden = done === 0;
    header.querySelector("#reset-form").addEventListener("submit", (e) => {
      if (e.defaultPrevented) return; // a pessoa cancelou a confirmação
      e.preventDefault();
      Progress.resetCourse(course);
      location.reload();
    });
  }

  // --- Lição --- (roda antes do runner.js, que lê estes valores)
  const lesson = document.querySelector(".lesson[data-storage-key]");
  if (lesson) {
    const slug = lesson.dataset.storageKey.split(":")[2];
    if (isDone(slug)) {
      const btn = document.getElementById("complete-btn");
      btn.classList.add("is-done");
      btn.replaceChildren(icon("ph-check"), " Concluído");
      const panel = document.getElementById("score-panel");
      if (panel && typeof saved[slug] === "number") panel.dataset.savedScore = saved[slug];
    }
  }

  // Voltar pelo navegador pode trazer a página congelada, com contagens antigas.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
})();
