// Só no site: instalar como aplicativo, funcionar sem internet, avisar de versão nova
// e lembrar de guardar uma cópia do progresso. O trabalho sem internet é do sw.js.

(function () {
  const installed =
    matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const main = document.querySelector("main");

  // Aviso no topo da página, sem cobrir o conteúdo. actions: [[texto, função], ...]
  function notice(text, actions) {
    if (document.querySelector(".app-notice")) return;
    const box = document.createElement("div");
    box.className = "app-notice";
    box.setAttribute("role", "status");
    const label = document.createElement("span");
    label.textContent = text;
    box.append(label);
    actions.forEach(([name, run], i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn-sm ${i ? "btn-ghost" : "btn-primary"}`;
      btn.textContent = name;
      btn.addEventListener("click", () => {
        run();
        box.remove();
      });
      box.append(btn);
    });
    main.prepend(box);
  }

  // --- Instalar ---
  const part = (name) => document.querySelector(`[data-app-${name}]`);
  const buttons = [...document.querySelectorAll("[data-install]")];
  const help = part("help");
  let prompt = null;
  function paintInstall(done) {
    buttons.forEach((b) => (b.hidden = done || !prompt));
    if (help) help.hidden = done || !!prompt;
    if (part("installed")) part("installed").hidden = !done;
  }
  paintInstall(installed);
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // o botão do site faz o convite
    prompt = e;
    paintInstall(false);
  });
  addEventListener("appinstalled", () => {
    prompt = null;
    paintInstall(true);
    keepData();
  });
  buttons.forEach((b) =>
    b.addEventListener("click", async () => {
      const current = prompt;
      prompt = null; // o convite só pode ser usado uma vez
      paintInstall(false);
      await current.prompt();
    }),
  );

  // Pede ao navegador para não apagar o progresso se faltar espaço no aparelho.
  function keepData() {
    if (navigator.storage && navigator.storage.persist)
      navigator.storage.persist().catch(() => {});
  }
  if (installed) keepData();

  // --- Sem internet e atualizações ---
  const status = part("offline");
  const say = (text) => {
    if (status) status.textContent = text;
  };
  if ("serviceWorker" in navigator) {
    let updating = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (updating) location.reload();
    });
    const offerUpdate = (worker) =>
      notice("Tem versão nova.", [
        [
          "Atualizar",
          () => {
            updating = true;
            worker.postMessage("atualizar");
          },
        ],
        ["Depois", () => {}],
      ]);
    const follow = (worker) =>
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller)
          offerUpdate(worker);
        if (worker.state === "redundant" && !navigator.serviceWorker.controller)
          say("Não foi possível baixar. Abra de novo com internet.");
      });
    navigator.serviceWorker
      .register(`${window.BASE}sw.js`, { scope: window.BASE || "./" })
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
        if (reg.installing) follow(reg.installing);
        reg.addEventListener("updatefound", () => follow(reg.installing));
        // App deixado aberto por dias: procura versão nova ao voltar para ele.
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") reg.update().catch(() => {});
        });
        if (!reg.active) say("Baixando as lições para usar sem internet…");
      })
      .catch(() => say("Este navegador não permite usar sem internet."));
    navigator.serviceWorker.ready.then(() => say("Pronto para usar sem internet."));
  } else say("Este navegador não permite usar sem internet.");

  // --- Cópia do progresso ---
  const COPY = "estudai:copia"; // dia da última cópia, ou do último "Depois"
  const EVERY = 30;
  try {
    const last = localStorage.getItem(COPY);
    if (!last) localStorage.setItem(COPY, Dia.in(0));
    else if (last <= Dia.in(-EVERY) && Object.keys(Progress.read()).length)
      notice("Guarde uma cópia do seu progresso.", [
        ["Exportar", () => (location.href = `${window.BASE}configuracoes/#seu-progresso`)],
        ["Depois", () => localStorage.setItem(COPY, Dia.in(0))],
      ]);
  } catch (e) {
    // sem armazenamento no navegador não há progresso para copiar
  }
})();
