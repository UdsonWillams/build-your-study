// Página de revisão: busca nas lições os exercícios que a pessoa errou e já podem
// voltar, e entrega ao runner.js como se fossem uma lição só.

(async function () {
  const box = document.querySelector("[data-review]");
  const courses = box.dataset.review.split(",");
  const list = box.querySelector("[data-review-list]");
  const progress = box.querySelector("[data-review-progress]");
  const end = box.querySelector("[data-review-end]");
  const message = box.querySelector("[data-review-message]");
  const more = box.querySelector("[data-review-more]");
  const BATCH = 10;

  const lessonUrl = (slug) =>
    window.BASE ? `${window.BASE}topic/${slug}/` : `/topic/${slug}`;

  function finish(text, hasMore) {
    message.textContent = text;
    more.hidden = !hasMore;
    end.hidden = false;
  }

  // Uma lição pode ter vários erros: baixa a página dela uma vez só.
  const pages = new Map();
  function lessonPage(slug) {
    if (!pages.has(slug))
      pages.set(
        slug,
        fetch(lessonUrl(slug)).then(async (res) => {
          if (res.status === 404) return null; // a lição não existe mais
          if (!res.ok) throw new Error("falha");
          const page = new DOMParser().parseFromString(await res.text(), "text/html");
          return { page, keys: Revisao.keysOf([...page.querySelectorAll(".exercise")]) };
        }),
      );
    return pages.get(slug);
  }

  async function takeExercise(id) {
    const [, slug, key] = id.split(":");
    const lesson = await lessonPage(slug);
    const found = lesson && [...lesson.keys].find(([, k]) => k === key);
    if (!found) {
      Revisao.drop(id); // o exercício mudou ou saiu do curso
      return null;
    }
    const ex = document.importNode(found[0], true);
    Revisao.setType(id, ex.dataset.type);
    if (ex.dataset.type === "speak" && !Revisao.canSpeak) return null;
    ex.dataset.reviewId = id;
    const setup = lesson.page.getElementById("topic-setup-sql");
    if (setup) {
      const copy = document.importNode(setup, true);
      copy.removeAttribute("id");
      copy.dataset.topicSetupSql = "";
      ex.appendChild(copy);
    }
    const link = document.createElement("a");
    link.href = lessonUrl(slug);
    link.textContent = lesson.page.title.replace(/ — Estudaí$/, "");
    ex.querySelector(".kicker").replaceChildren(link);
    return { ex, page: lesson.page };
  }

  // Editor, SQL e Python: carrega o que as páginas das lições carregam, na ordem.
  async function loadTools(taken) {
    const hasCode = taken.some(({ ex }) => ex.dataset.type === "code");
    for (const { page } of taken)
      for (const tag of page.querySelectorAll("head script[src], head link[rel=stylesheet]")) {
        const url = tag.getAttribute("src") || tag.getAttribute("href");
        if (!url.startsWith("https://") || (url.includes("/pyodide/") && !hasCode)) continue;
        if ([...document.querySelectorAll("script[src], link[href]")].some(
          (el) => (el.getAttribute("src") || el.getAttribute("href")) === url,
        )) continue;
        await addTag(tag);
      }
  }

  function addTag(tag) {
    return new Promise((resolve, reject) => {
      const copy = document.createElement(tag.tagName);
      [...tag.attributes].forEach((a) => copy.setAttribute(a.name, a.value));
      copy.onload = resolve;
      copy.onerror = () => reject(new Error("falha"));
      document.head.appendChild(copy);
    });
  }

  const answered = new Set();
  let total = 0;
  function paintProgress() {
    progress.textContent = `${answered.size} de ${total}`;
  }
  document.addEventListener("exercicio-respondido", (e) => {
    answered.add(e.detail);
    paintProgress();
    if (answered.size < total) return;
    finish("Revisão concluída", Revisao.due(courses).length > 0);
  });
  more.addEventListener("click", () => {
    scrollTo(0, 0);
    location.reload();
  });

  try {
    let taken = [];
    let due = Revisao.due(courses);
    while (due.length && !taken.length) {
      taken = (await Promise.all(due.slice(0, BATCH).map(takeExercise))).filter(Boolean);
      due = Revisao.due(courses);
    }
    if (!taken.length) {
      progress.hidden = true;
      finish("Nada para revisar agora", false);
      return;
    }
    await loadTools(taken);
    total = taken.length;
    paintProgress();
    list.replaceChildren(...taken.map(({ ex }) => ex));
    const status = document.getElementById("pyodide-status");
    status.hidden = !taken.some(({ ex }) => ex.dataset.type === "code");
    const runner = document.createElement("script");
    runner.src = document.getElementById("runner-src").href;
    document.body.appendChild(runner);
  } catch (e) {
    progress.hidden = true;
    message.textContent = "Não foi possível abrir a revisão. Verifique a conexão.";
    more.textContent = "Tentar de novo";
    more.hidden = false;
    end.hidden = false;
  }
})();
