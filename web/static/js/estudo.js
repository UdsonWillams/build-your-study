// O que a pessoa estuda fora de uma lição específica: exercícios errados que voltam
// para revisão, meta diária e dias seguidos. Fica no navegador, no app e no site.

const Dia = {
  // Data local em texto (2026-12-31): dá para comparar com < e >.
  text(date) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((n) => String(n).padStart(2, "0"))
      .join("-");
  },
  in(days) {
    const date = new Date();
    date.setHours(12, 0, 0, 0); // longe da meia-noite: o horário de verão não muda o dia
    date.setDate(date.getDate() + days);
    return Dia.text(date);
  },
};

const Guardado = {
  read(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return data && typeof data === "object" && !Array.isArray(data) ? data : null;
    } catch (e) {
      return null;
    }
  },
  write(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      // navegador sem armazenamento: estuda normalmente, só não guarda
    }
  },
};

// --- Revisão ---
// { "curso:lição:exercício": { due: "2026-12-31", stage: 0, type: "quiz" } }
const Revisao = (function () {
  const KEY = "estudai:revisao";
  // Dias até voltar. Cada acerto passa ao próximo; depois do último, sai da lista.
  const STEPS = [1, 3, 7, 15];
  const canSpeak = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  // Primeira vez: aproveita os erros que já estavam nas respostas guardadas.
  function fromSavedAnswers() {
    const items = {};
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("respostas:"))
        .forEach((k) => {
          Object.entries(Guardado.read(k) || {}).forEach(([key, item]) => {
            if (item && (item.misses || (item.tried && !item.ok)))
              items[`${k.slice("respostas:".length)}:${key}`] = { due: Dia.in(0), stage: 0 };
          });
        });
    } catch (e) {
      return items;
    }
    return items;
  }

  function read() {
    const saved = Guardado.read(KEY);
    if (saved) return saved;
    const items = fromSavedAnswers();
    Guardado.write(KEY, items);
    return items;
  }
  const write = (items) => Guardado.write(KEY, items);
  function change(id, fn) {
    const items = read();
    fn(items);
    write(items);
  }

  const inCourses = (courses) =>
    Object.entries(read())
      .filter(
        ([id, item]) =>
          courses.includes(id.split(":")[0]) && (item.type !== "speak" || canSpeak),
      )
      .sort(([, a], [, b]) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));

  return {
    canSpeak,
    read,
    write,

    // Chave de cada exercício de uma lição. Vem do conteúdo, porque os ids mudam a
    // cada vez que o app reinicia.
    keysOf(exercises) {
      const keys = new Map();
      exercises.forEach((ex) => {
        const text = [
          ex.dataset.type,
          ex.querySelector("[data-prompt-md]").textContent,
          ex.querySelector("[data-solution-code]").textContent,
        ].join("|");
        let hash = 5381;
        for (let i = 0; i < text.length; i++)
          hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
        let key = hash.toString(36);
        while ([...keys.values()].includes(key)) key += "+";
        keys.set(ex, key);
      });
      return keys;
    },

    // Ids que já podem ser revisados, dos mais atrasados aos mais novos.
    due(courses) {
      const today = Dia.in(0);
      return inCourses(courses)
        .filter(([, item]) => item.due <= today)
        .map(([id]) => id);
    },
    nextDate(courses) {
      const [first] = inCourses(courses);
      return first ? first[1].due : null;
    },

    miss(id, type) {
      change(id, (items) => {
        items[id] = { due: Dia.in(STEPS[0]), stage: 0, type };
      });
    },
    // Só avança quando era dia de revisar: acertar logo depois de errar não conta.
    hit(id) {
      change(id, (items) => {
        const item = items[id];
        if (!item || item.due > Dia.in(0)) return;
        item.stage += 1;
        if (item.stage >= STEPS.length) delete items[id];
        else item.due = Dia.in(STEPS[item.stage]);
      });
    },
    postpone(id) {
      change(id, (items) => {
        if (items[id]) items[id].due = Dia.in(1);
      });
    },
    setType(id, type) {
      change(id, (items) => {
        if (items[id]) items[id].type = type;
      });
    },
    drop(id) {
      change(id, (items) => {
        delete items[id];
      });
    },
    forgetCourse(course) {
      const items = read();
      write(
        Object.fromEntries(
          Object.entries(items).filter(([id]) => id.split(":")[0] !== course),
        ),
      );
    },
  };
})();

// --- Meta diária e dias seguidos ---
// { goal: 10, days: { "2026-12-31": 12 } }: exercícios certos em cada dia
const Estudo = (function () {
  const KEY = "estudai:dias";
  const GOALS = [5, 10, 20, 30];
  const DAY = /^\d{4}-\d{2}-\d{2}$/;
  const isCount = (n) => Number.isInteger(n) && n > 0;

  function read() {
    const data = Guardado.read(KEY) || {};
    return {
      goal: GOALS.includes(data.goal) ? data.goal : null,
      days: data.days && typeof data.days === "object" ? data.days : {},
    };
  }

  return {
    GOALS,
    goal: () => read().goal || 10,
    setGoal: (goal) => Guardado.write(KEY, { ...read(), goal }),
    today: () => read().days[Dia.in(0)] || 0,

    addHit() {
      const data = read();
      const today = Dia.in(0);
      data.days[today] = (data.days[today] || 0) + 1;
      Guardado.write(KEY, data);
    },

    // Dias seguidos com pelo menos um acerto. Hoje ainda sem nenhum não quebra.
    streak() {
      const { days } = read();
      let back = days[Dia.in(0)] ? 0 : 1;
      let count = 0;
      while (days[Dia.in(-back)]) {
        count += 1;
        back += 1;
      }
      return count;
    },

    // Acertos dos últimos 7 dias, terminando hoje: [["2026-12-31", 12], ...]
    week() {
      const { days } = read();
      return [6, 5, 4, 3, 2, 1, 0].map((back) => [Dia.in(-back), days[Dia.in(-back)] || 0]);
    },

    exportData: () => ({ ...read(), review: Revisao.read() }),

    // Como nas lições, importar só acrescenta. Diz se mudou algo.
    importData(incoming) {
      const isObject = (x) => x && typeof x === "object" && !Array.isArray(x);
      if (!isObject(incoming)) return false;
      const before = JSON.stringify(this.exportData());
      const data = read();
      if (!data.goal && GOALS.includes(incoming.goal)) data.goal = incoming.goal;
      Object.entries(isObject(incoming.days) ? incoming.days : {}).forEach(([day, n]) => {
        if (DAY.test(day) && isCount(n)) data.days[day] = Math.max(data.days[day] || 0, n);
      });
      Guardado.write(KEY, data);

      const items = Revisao.read();
      Object.entries(isObject(incoming.review) ? incoming.review : {}).forEach(([id, item]) => {
        if (id in items || id.split(":").length !== 3 || !isObject(item)) return;
        if (!DAY.test(item.due) || !Number.isInteger(item.stage) || item.stage < 0) return;
        items[id] = { due: item.due, stage: item.stage };
        if (typeof item.type === "string") items[id].type = item.type;
      });
      Revisao.write(items);
      return JSON.stringify(this.exportData()) !== before;
    },
  };
})();

// --- Cartão "Hoje" na página inicial ---
(function () {
  const card = document.querySelector("[data-today]");
  if (!card) return;
  const part = (name) => card.querySelector(`[data-today-${name}]`);
  const streak = Estudo.streak();
  const done = Estudo.today();
  const goal = Estudo.goal();

  part("streak").textContent = `${streak} ${streak === 1 ? "dia" : "dias"}`;
  card.classList.toggle("has-streak", streak > 0);
  part("count").textContent = done;
  part("target").textContent = goal;
  part("ring").style.setProperty("--pct", `${Math.min(100, (100 * done) / goal)}%`);
  part("week").replaceChildren(
    ...Estudo.week().map(([day, hits]) => {
      const li = document.createElement("li");
      const date = new Date(`${day}T12:00:00`);
      li.textContent = date.toLocaleDateString("pt-BR", { weekday: "narrow" });
      li.title = `${date.toLocaleDateString("pt-BR")}: ${hits} ${hits === 1 ? "acerto" : "acertos"}`;
      li.classList.toggle("is-on", hits > 0);
      return li;
    }),
  );
  card.classList.toggle("is-goal", done >= goal);

  const courses = card.dataset.today.split(",");
  const due = Revisao.due(courses).length;
  part("review").hidden = due === 0;
  part("review-count").textContent = due;
})();
