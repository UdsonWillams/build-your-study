// Página de Configurações: mostra o que este navegador consegue fazer com voz e
// fala, e deixa testar com um clique.

(function () {
  // --- Qual navegador é este ---
  function detectBrowser() {
    const ua = navigator.userAgent;
    const android = /Android/.test(ua);
    const iOS = /iPhone|iPad|iPod/.test(ua);
    if (iOS) return { id: "safari", name: "iPhone ou iPad" };
    const where = android ? " no Android" : " no computador";
    if (/EdgA?\//.test(ua)) return { id: android ? "other-android" : "edge", name: "Edge" + where };
    if (/Firefox\//.test(ua)) return { id: android ? "other-android" : "firefox", name: "Firefox" + where };
    if (/OPR\/|SamsungBrowser\//.test(ua)) return { id: null, name: "outro navegador" + where };
    if (/Chrome\//.test(ua)) return { id: android ? "chrome-android" : "chrome", name: "Chrome" + where };
    if (/Safari\//.test(ua)) return { id: "safari", name: "Safari" };
    return { id: null, name: "não identificado" };
  }

  const browser = detectBrowser();
  document.getElementById("browser-name").textContent = browser.name;
  const current = browser.id && document.querySelector(`[data-browser="${browser.id}"]`);
  if (current) current.classList.add("is-current");
  document.getElementById("insecure-note").hidden = window.isSecureContext;

  document.querySelectorAll("[data-lang-name]").forEach((el) => {
    el.textContent = Voz.name(el.textContent);
  });

  function setStatus(row, text, state) {
    const el = row.querySelector("[data-status]");
    el.textContent = text;
    el.classList.toggle("ok", state === "ok");
    el.classList.toggle("err", state === "err");
  }

  // --- Voz ---
  const synth = window.speechSynthesis;
  const voiceRows = [...document.querySelectorAll("[data-voice]")];
  let searching = true;

  function refreshVoices() {
    const voices = synth ? synth.getVoices() : [];
    voiceRows.forEach((row) => {
      const voice = Voz.pick(voices, row.dataset.voice);
      row.querySelector("[data-play]").hidden = !voice;
      if (voice) setStatus(row, `Disponível: ${voice.name}`, "ok");
      else if (!synth) setStatus(row, "Este navegador não tem leitura em voz alta.", "err");
      else if (voices.length || !searching)
        setStatus(row, "Nenhuma voz deste idioma encontrada.", "err");
    });
  }

  if (synth) {
    synth.addEventListener("voiceschanged", refreshVoices);
    // A lista chega atrasada em alguns navegadores e, em outros, nunca chega.
    setTimeout(() => {
      searching = false;
      refreshVoices();
    }, 2500);
  }
  refreshVoices();

  voiceRows.forEach((row) => {
    row.querySelector("[data-play]").addEventListener("click", () => {
      const voice = Voz.pick(synth.getVoices(), row.dataset.voice);
      const utterance = new SpeechSynthesisUtterance(row.dataset.sample);
      utterance.lang = row.dataset.voice;
      if (voice) utterance.voice = voice;
      utterance.onstart = () => setStatus(row, `Lendo “${row.dataset.sample}”…`, "ok");
      utterance.onend = () => setStatus(row, `Disponível: ${voice ? voice.name : ""}`, "ok");
      utterance.onerror = (e) => {
        if (e.error === "canceled" || e.error === "interrupted") return;
        setStatus(row, "A voz não respondeu. Confira a internet e tente de novo.", "err");
      };
      synth.cancel();
      synth.speak(utterance);
    });
  });

  // --- Fala ---
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ERRORS = {
    "not-allowed": "Microfone bloqueado. Permita o microfone nas configurações do site.",
    "service-not-allowed": "O navegador não liberou o reconhecimento de fala.",
    "audio-capture": "Nenhum microfone encontrado.",
    "no-speech": "Não ouvi nada. Fale mais perto do microfone.",
    "language-not-supported": "Este navegador não reconhece este idioma.",
    network: "Sem conexão com o serviço de reconhecimento. Confira a internet.",
  };

  const simplify = (s) =>
    s.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{M}\s]/gu, "").replace(/\s+/g, " ").trim();

  function record(row, btn) {
    const recognition = new Recognition();
    recognition.lang = row.dataset.speech;
    recognition.maxAlternatives = 3;
    let answered = false;
    btn.disabled = true;
    setStatus(row, `Diga “${row.dataset.sample}”…`);
    recognition.onresult = (event) => {
      answered = true;
      const heard = [...event.results[0]].map((a) => a.transcript);
      if (heard.some((t) => simplify(t).includes(simplify(row.dataset.sample))))
        setStatus(row, `Funcionando. Ouvi: “${heard[0]}”`, "ok");
      else
        setStatus(row, `O microfone funciona, mas ouvi “${heard[0]}”. Tente de novo.`, "ok");
    };
    recognition.onerror = (event) => {
      answered = true;
      setStatus(row, ERRORS[event.error] || `O reconhecimento falhou (${event.error}).`, "err");
    };
    recognition.onend = () => {
      btn.disabled = false;
      if (!answered) setStatus(row, "Não ouvi nada. Tente de novo.", "err");
    };
    try {
      recognition.start();
    } catch (e) {
      answered = true;
      btn.disabled = false;
      setStatus(row, "O reconhecimento não iniciou. Tente de novo.", "err");
    }
  }

  // O Firefox reconhece a fala no próprio computador e precisa de um pacote por
  // idioma. Chrome e Edge usam um servidor e dispensam essa etapa.
  async function localPack(row) {
    if (!/Firefox\//.test(navigator.userAgent) || !Recognition.available) return "available";
    try {
      return await Recognition.available({
        langs: [row.dataset.speech],
        processLocally: true,
      });
    } catch (e) {
      return "available"; // sem como saber: deixa o teste responder
    }
  }

  async function prepareSpeech(row) {
    const btn = row.querySelector("[data-record]");
    if (!Recognition) {
      setStatus(row, "Este navegador não reconhece fala. Use o Chrome ou o Edge.", "err");
      return;
    }
    const pack = await localPack(row);
    if (pack === "unavailable") {
      setStatus(row, "Este navegador não tem pacote para este idioma.", "err");
      return;
    }
    btn.hidden = false;
    let ready = pack === "available";
    if (ready) setStatus(row, `Disponível. Clique e diga “${row.dataset.sample}”`, "ok");
    else {
      setStatus(row, "Falta baixar o pacote deste idioma.", "err");
      btn.textContent = "Baixar pacote";
    }
    btn.addEventListener("click", async () => {
      if (ready) {
        record(row, btn);
        return;
      }
      btn.disabled = true;
      setStatus(row, "Baixando o pacote…");
      try {
        ready = await Recognition.install({
          langs: [row.dataset.speech],
          processLocally: true,
        });
      } catch (e) {
        ready = false;
      }
      btn.disabled = false;
      if (ready) {
        btn.textContent = "Testar";
        setStatus(row, `Pacote instalado. Clique e diga “${row.dataset.sample}”`, "ok");
      } else setStatus(row, "O pacote não baixou. Tente de novo mais tarde.", "err");
    });
  }
  document.querySelectorAll("[data-speech]").forEach(prepareSpeech);
})();

// Meta diária
(function () {
  const box = document.getElementById("goal-options");
  function paint() {
    box.replaceChildren(
      ...Estudo.GOALS.map((goal) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-btn";
        btn.textContent = goal;
        const current = goal === Estudo.goal();
        btn.classList.toggle("active", current);
        btn.setAttribute("aria-pressed", String(current));
        btn.addEventListener("click", () => {
          Estudo.setGoal(goal);
          paint();
        });
        return btn;
      }),
    );
  }
  paint();
})();
