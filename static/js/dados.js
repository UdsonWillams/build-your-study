// Exportar e importar o progresso (página de Configurações). Serve ao app local e
// ao site: cada um tem o seu `Progress` com exportTopics() e importTopics().

(function () {
  const APP_ID = "build-your-study";
  const SQL_JS = "https://cdn.jsdelivr.net/npm/sql.js@1.14.1/dist/";
  const status = document.getElementById("data-status");
  const input = document.getElementById("import-file");

  function say(text, state) {
    status.textContent = text;
    status.classList.toggle("ok", state === "ok");
    status.classList.toggle("err", state === "err");
  }

  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // --- Exportar ---
  function savedAnswers() {
    const answers = {};
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("respostas:"))
        .forEach((k) => (answers[k] = localStorage.getItem(k)));
    } catch (e) {
      // sem armazenamento no navegador: exporta só as lições
    }
    return answers;
  }

  document.getElementById("export-progress").addEventListener("click", async () => {
    try {
      const topics = await Progress.exportTopics();
      const now = new Date();
      const file = {
        app: APP_ID,
        version: 1,
        exported_at: now.toISOString(),
        topics,
        answers: savedAnswers(),
        study: Estudo.exportData(),
      };
      const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
        .map((n) => String(n).padStart(2, "0"))
        .join("-");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(file, null, 2)], { type: "application/json" }),
      );
      link.download = `progresso-${day}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      localStorage.setItem("estudai:copia", Dia.in(0));
      const total = Object.keys(topics).length;
      say(`Arquivo criado com ${count(total, "lição concluída", "lições concluídas")}.`, "ok");
    } catch (e) {
      say("Não foi possível exportar o progresso.", "err");
    }
  });

  // --- Importar ---
  function loadSqlJs() {
    if (window.initSqlJs) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SQL_JS + "sql-wasm.js";
      script.integrity = "sha384-4BFYB3flXPr2Z7nY58MEovqPlVDyWWBDlHTclbOjtPii317X+bu9vsbPUCkb//6+";
      script.crossOrigin = "anonymous";
      script.onload = resolve;
      script.onerror = () => reject(new Error("offline"));
      document.head.appendChild(script);
    });
  }

  async function readDatabase(bytes) {
    await loadSqlJs();
    const SQL = await initSqlJs({ locateFile: (f) => SQL_JS + f });
    const db = new SQL.Database(bytes);
    try {
      const result = db.exec(
        "SELECT t.slug, p.score FROM progress p JOIN topics t ON t.id = p.topic_id",
      );
      return Object.fromEntries(result.length ? result[0].values : []);
    } catch (e) {
      throw new Error("format");
    } finally {
      db.close();
    }
  }

  function readJson(bytes) {
    let file;
    try {
      file = JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      throw new Error("format");
    }
    const isObject = (x) => x && typeof x === "object" && !Array.isArray(x);
    if (!isObject(file) || file.app !== APP_ID || !isObject(file.topics))
      throw new Error("format");
    return { topics: file.topics, answers: isObject(file.answers) ? file.answers : {}, study: file.study };
  }

  const validScore = (s) =>
    s === null || (typeof s === "number" && s >= 0 && s <= 10);

  // Só completa o que falta: resposta já guardada aqui não é trocada.
  function restoreAnswers(answers) {
    Object.entries(answers).forEach(([key, value]) => {
      if (!key.startsWith("respostas:") || typeof value !== "string") return;
      try {
        JSON.parse(value);
        if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
      } catch (e) {
        // resposta corrompida ou navegador sem espaço: segue sem ela
      }
    });
  }

  document.getElementById("import-progress").addEventListener("click", () => input.click());

  input.addEventListener("change", async () => {
    const file = input.files[0];
    input.value = ""; // permite escolher o mesmo arquivo de novo
    if (!file) return;
    say("Lendo o arquivo…");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const isDb = new TextDecoder().decode(bytes.slice(0, 15)) === "SQLite format 3";
      const data = isDb ? { topics: await readDatabase(bytes), answers: {} } : readJson(bytes);
      if (!Object.values(data.topics).every(validScore)) throw new Error("format");

      const result = await Progress.importTopics(data.topics);
      // Antes das respostas: sem isto, a revisão seria montada de novo a partir delas.
      const studyChanged = Estudo.importData(data.study);
      restoreAnswers(data.answers);

      const parts = [];
      if (result.added) parts.push(count(result.added, "lição nova", "lições novas"));
      if (result.improved)
        parts.push(count(result.improved, "nota melhorada", "notas melhoradas"));
      if (studyChanged) parts.push("revisão e dias de estudo");
      let text = parts.length
        ? `Importado: ${parts.join(" e ")}.`
        : "Nada novo: você já tinha todo esse progresso aqui.";
      if (result.unknown)
        text +=
          result.unknown === 1
            ? " 1 lição não existe nos cursos daqui e ficou de fora."
            : ` ${result.unknown} lições não existem nos cursos daqui e ficaram de fora.`;
      say(text, "ok");
    } catch (e) {
      if (e.message === "format")
        say("Este arquivo não é um progresso exportado nem um study.db.", "err");
      else if (e.message === "offline")
        say("Para ler o study.db é preciso estar com internet. Tente de novo.", "err");
      else say("Não foi possível importar o progresso.", "err");
    }
  });
})();
