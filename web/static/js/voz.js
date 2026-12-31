// Escolha da voz do navegador para um idioma. Usado pelas lições (runner.js) e
// pela página de Configurações, para as duas concordarem sobre o que funciona.

const Voz = {
  // "ru_RU" (Android) e "rus-RUS-f000" (Firefox no Android) viram "ru-ru".
  code(lang) {
    const parts = (lang || "en-US").toLowerCase().replace(/_/g, "-").split("-");
    try {
      parts[0] = Intl.getCanonicalLocales(parts[0])[0];
    } catch (e) {
      // código fora do padrão: compara como veio
    }
    return parts.join("-");
  },

  // "ru-RU" vira "russo", "es-MX" vira "espanhol".
  name(lang) {
    const base = Voz.code(lang).split("-")[0];
    try {
      return new Intl.DisplayNames("pt-BR", { type: "language" }).of(base);
    } catch (e) {
      return base;
    }
  },

  // A voz da região pedida; na falta, qualquer uma do mesmo idioma.
  pick(voices, lang) {
    const wanted = Voz.code(lang);
    const base = wanted.split("-")[0];
    return (
      voices.find((v) => Voz.code(v.lang) === wanted) ||
      voices.find((v) => Voz.code(v.lang).split("-")[0] === base) ||
      null
    );
  },
};
