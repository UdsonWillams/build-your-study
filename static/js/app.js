// Só no site: instalar como aplicativo, funcionar sem internet, avisar de versão nova
// e lembrar de guardar uma cópia do progresso. O trabalho sem internet é do sw.js.

(function () {
  const installed =
    matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  // Cartão no pé da tela. actions: [[texto, função], ...]; a função que devolve um
  // texto deixa o cartão aberto mostrando esse texto.
  function notice(icon, text, actions) {
    if (document.querySelector(".app-notice")) return;
    const box = document.createElement("div");
    box.className = "app-notice";
    box.setAttribute("role", "status");
    box.innerHTML = `<b aria-hidden="true"><i class="ph-duotone ${icon}"></i></b>`;
    const label = document.createElement("span");
    label.textContent = text;
    const row = document.createElement("div");
    box.append(label, row);
    actions.forEach(([name, run], i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn-sm ${i ? "btn-ghost" : "btn-primary"}`;
      btn.textContent = name;
      btn.addEventListener("click", () => {
        const busy = run();
        if (typeof busy !== "string") return box.remove();
        label.textContent = busy;
        row.remove();
      });
      row.prepend(btn); // a ação principal fica à direita
    });
    document.body.append(box);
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
      // No meio de uma lição o aviso espera: ele volta na próxima página.
      !document.querySelector(".lesson") &&
      notice("ph-sparkle", "Versão nova do Estudaí", [
        [
          "Atualizar",
          () => {
            updating = true;
            worker.postMessage("atualizar");
            return "Atualizando…";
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
      notice("ph-floppy-disk", "Guarde uma cópia do seu progresso", [
        ["Exportar", () => (location.href = `${window.BASE}configuracoes/#seu-progresso`)],
        ["Depois", () => localStorage.setItem(COPY, Dia.in(0))],
      ]);
  } catch (e) {
    // sem armazenamento no navegador não há progresso para copiar
  }
})();
