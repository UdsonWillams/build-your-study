// Renderiza lições/exercícios, roda código Python no navegador (Pyodide)
// e libera a conclusão do tópico quando todos os exercícios passam.

(function () {
    // --- 0. TTS central + "clique para ouvir" no texto do idioma estudado ---
    // O Chrome escolhe a voz sozinho a partir do `lang` (e ainda baixa vozes do
    // Google). O Firefox só usa vozes instaladas no sistema e ignora o `lang`:
    // sem escolher a voz aqui, ele lê inglês/russo com a voz padrão em português.
    let voices = [];
    function loadVoices() {
        voices = window.speechSynthesis
            ? window.speechSynthesis.getVoices()
            : [];
    }
    if (window.speechSynthesis) {
        // Roda no topo do arquivo: um erro aqui derrubaria o runner inteiro e
        // nenhum exercício funcionaria — daí o try.
        try {
            loadVoices();
            // getVoices() costuma vir vazio na primeira chamada; o evento avisa quando enche.
            window.speechSynthesis.addEventListener(
                "voiceschanged",
                loadVoices,
            );
        } catch (e) {
            voices = [];
        }
    }

    function pickVoice(lang) {
        if (!voices.length) loadVoices();
        return Voz.pick(voices, lang);
    }

    // Avisa uma vez por idioma em vez de ler a frase com a voz errada.
    const warnedLangs = new Set();
    function warnMissingVoice(lang) {
        const base = (lang || "en-US").split("-")[0];
        if (warnedLangs.has(base)) return;
        warnedLangs.add(base);
        const host = document.querySelector(".exercises") || document.body;
        const warning = document.createElement("p");
        warning.className = "voice-warning";
        warning.innerHTML =
            '<i class="ph-duotone ph-warning"></i> Seu navegador não tem nenhuma voz de ' +
            `<strong>${Voz.name(lang)}</strong> instalada, então o áudio foi desligado para não ` +
            "ler a frase com sotaque errado. No Chrome/Edge as vozes vêm prontas; no " +
            "Firefox é preciso instalar a voz do idioma no sistema. " +
            `<a href="${window.BASE || "/"}configuracoes">Ver como resolver</a>`;
        host.insertBefore(warning, host.firstChild);
    }

    let recording = false; // gravando a fala: nada pode tocar, o microfone ouviria

    function speak(text, lang, speed) {
        if (!text || !window.speechSynthesis || recording) return;
        const voice = pickVoice(lang);
        // Lista vazia = vozes ainda carregando; aí vale tentar do jeito antigo.
        if (!voice && voices.length) {
            warnMissingVoice(lang);
            return;
        }
        const wasSpeaking =
            window.speechSynthesis.speaking || window.speechSynthesis.pending;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang || "en-US";
        if (voice) utterance.voice = voice;
        utterance.rate = speed || 1;
        // No Firefox, falar no mesmo tick de um cancel() às vezes engole a fala.
        if (wasSpeaking)
            setTimeout(() => {
                if (!recording) window.speechSynthesis.speak(utterance);
            }, 60);
        else window.speechSynthesis.speak(utterance);
    }

    document.addEventListener("click", (e) => {
        const el = e.target.closest(".listen-word");
        if (el) speak(el.dataset.audioText, el.dataset.audioLang, 1);
    });

    function listenSpan(text, lang) {
        const span = document.createElement("span");
        span.className = "listen-word";
        span.textContent = text;
        // O que é falado descarta pontuação de borda e rótulos ("Passiva: ...").
        span.dataset.audioText =
            text.replace(/^[^\p{L}]+/u, "").replace(/^\p{L}+:\s*/u, "") || text;
        span.dataset.audioLang = lang;
        span.title = "Clique para ouvir";
        return span;
    }

    // Percorre os nós de texto de `root` e deixa clicável o que o `splitter`
    // marcar como sendo do idioma estudado.
    function wireListen(root, splitter) {
        if (!root) return;
        const nodes = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                if (!parent || !node.nodeValue) return NodeFilter.FILTER_REJECT;
                if (parent.tagName === "SCRIPT" || parent.tagName === "STYLE")
                    return NodeFilter.FILTER_REJECT;
                if (parent.closest(".listen-word"))
                    return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            },
        });
        let node;
        while ((node = walker.nextNode())) nodes.push(node);

        nodes.forEach((textNode) => {
            const parts = splitter(textNode);
            if (!parts) return;
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
                frag.appendChild(
                    part.lang
                        ? listenSpan(part.text, part.lang)
                        : document.createTextNode(part.text),
                );
            });
            textNode.parentNode.replaceChild(frag, textNode);
        });
    }

    // Russo: o cirílico identifica sozinho o que é do idioma, em qualquer lugar
    // da página (lição, tabelas, blocos de exemplo, enunciados).
    const CYRILLIC_RUN = /[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*/g;

    function cyrillicSplitter(textNode) {
        const text = textNode.nodeValue;
        CYRILLIC_RUN.lastIndex = 0;
        if (!CYRILLIC_RUN.test(text)) return null;
        CYRILLIC_RUN.lastIndex = 0;
        const parts = [];
        let last = 0;
        let match;
        while ((match = CYRILLIC_RUN.exec(text))) {
            if (match.index > last)
                parts.push({ text: text.slice(last, match.index) });
            parts.push({ text: match[0], lang: "ru-RU" });
            last = match.index + match[0].length;
        }
        if (last < text.length) parts.push({ text: text.slice(last) });
        return parts;
    }

    // Idiomas em alfabeto latino (inglês) não se distinguem por caractere, então
    // vale a estrutura da lição: o idioma estudado aparece nos blocos de exemplo
    // e nas células das tabelas, enquanto a tradução vem entre parênteses ou
    // depois de um recuo de 2+ espaços. Cabeçalhos (th) são rótulos em português.
    const SEGMENT_SEP = /(\n+|\s{2,}|\([^)]*\))/;
    const LABEL_ONLY = /^\p{L}+:$/u;
    const PT_HINT = new RegExp(
        "[áàâãéêíóôõúüç]|\\w+mente\\b|\\b(" +
            "não|você|vocês|está|estão|estou|estamos|estava|são|sou|seja|eu|uma|umas|uns|com|para|pelo|pela|pelos|pelas|" +
            "que|isso|isto|aqui|ali|quando|também|então|mais|menos|muito|pouco|todos|todas|tudo|nada|porque|porém|mas|" +
            "como|onde|quem|qual|quais|sobre|entre|depois|antes|sempre|nunca|ainda|cada|mesmo|mesma|seu|sua|seus|suas|" +
            "nós|eles|elas|ele|ela|dos|das|nas|nos|faz|fazem|fazer|ser|ter|foi|era|eram|esse|essa|esses|essas|este|esta|" +
            "aquele|aquela|frase|verbo|verbos|palavra|forma|passado|futuro|presente|ação|hábito|pessoa|pessoas|coisa|coisas|" +
            "exemplo|regra|oração|sujeito|objeto|objetos|tempo|bem|obrigado|obrigada|sim|agora|hoje|ontem|meu|minha|nome|" +
            "gosto|quero|tenho|vou|vai|vamos|dizer|falar|ver|saber|jogar|mora|casa|livro|dia|dias|noite|ir|vir|comer|" +
            "escrever|pegar|levar|desistir|procurar|descobrir|levantar|desligar|ligar|adiar|entender|resolver|lidar|" +
            "contraste|causa|iniciante|básico|maioria|tira|mudo|consoante|vogal|ideias|animais|posse|lugares|datas|" +
            "artigos|voz|passiva|condicionais|ficar|alguns|casos|final|masculino|feminino|singular|plural|nível|letra|uso" +
            ")\\b",
        "i",
    );

    function looksTargetLanguage(s) {
        return /[A-Za-z]/.test(s) && !PT_HINT.test(s);
    }

    function makeLatinSplitter(lang) {
        return function (textNode) {
            const host = textNode.parentElement.closest("pre, code, td, th");
            if (!host || host.tagName === "TH") return null;
            const text = textNode.nodeValue;
            if (!/[A-Za-z]/.test(text)) return null;

            const parts = [];
            let changed = false;
            // split com grupo de captura: índices ímpares são os separadores.
            text.split(SEGMENT_SEP).forEach((chunk, i) => {
                if (!chunk) return;
                const core = chunk.trim();
                if (
                    i % 2 === 1 ||
                    !core ||
                    LABEL_ONLY.test(core) ||
                    !looksTargetLanguage(core)
                ) {
                    parts.push({ text: chunk });
                    return;
                }
                changed = true;
                const lead = chunk.slice(0, chunk.indexOf(core));
                const trail = chunk.slice(lead.length + core.length);
                if (lead) parts.push({ text: lead });
                parts.push({ text: core, lang });
                if (trail) parts.push({ text: trail });
            });
            return changed ? parts : null;
        };
    }

    // Só cursos de idiomas ganham o "clique para ouvir" na lição. O idioma
    // estudado vem dos exercícios — pt-BR marca alternativas em português.
    function detectTargetLang() {
        const lesson = document.querySelector(".lesson");
        if (!lesson || lesson.dataset.category !== "Idiomas") return null;
        const counts = new Map();
        document
            .querySelectorAll(".exercise[data-audio-lang]")
            .forEach((ex) => {
                const lang = ex.dataset.audioLang;
                if (!lang || lang.startsWith("pt")) return;
                counts.set(lang, (counts.get(lang) || 0) + 1);
            });
        let best = null;
        counts.forEach((n, lang) => {
            if (!best || n > counts.get(best)) best = lang;
        });
        return best;
    }

    // --- 1. Renderizar markdown da lição e dos enunciados ---
    function renderMarkdown() {
        const targetLang = detectTargetLang();
        const latinSplitter =
            targetLang && !targetLang.startsWith("ru")
                ? makeLatinSplitter(targetLang)
                : null;

        const roots = [];
        const lessonEl = document.getElementById("lesson-content");
        const lessonMd = document.getElementById("lesson-md");
        if (lessonEl && lessonMd) {
            lessonEl.innerHTML = marked.parse(lessonMd.textContent);
            roots.push(lessonEl);
        }
        document.querySelectorAll(".exercise").forEach((ex) => {
            const target = ex.querySelector("[data-prompt]");
            const src = ex.querySelector("[data-prompt-md]");
            if (target && src) {
                target.innerHTML = marked.parse(src.textContent);
                roots.push(target);
            }
        });

        roots.forEach((root) => {
            Xadrez.renderDiagrams(root);
            wireListen(root, cyrillicSplitter);
            if (latinSplitter) wireListen(root, latinSplitter);
        });

        if (lessonEl && document.querySelector('.lesson[data-category="Idiomas"]'))
            lessonEl.querySelectorAll("pre").forEach(markColumnGaps);
        if (lessonEl) {
            lessonEl.querySelectorAll("blockquote").forEach(makeCallout);
            splitSections(lessonEl);
        }
    }

    // Citação que começa com símbolo ("> 💡 ...") ou rótulo ("> Tema: ...") vira
    // uma caixa com ícone e nome. Sem um dos dois, continua sendo citação.
    const CALLOUTS = {
        "💡": ["dica", "ph-lightbulb", "Dica"],
        "🎯": ["foco", "ph-target", "Ponto-chave"],
        "⚠️": ["atencao", "ph-warning", "Atenção"],
    };
    function makeCallout(quote) {
        const first = quote.querySelector("p")?.firstChild;
        if (!first || first.nodeType !== Node.TEXT_NODE) return;
        const symbol = first.nodeValue.match(/^\s*(\p{Extended_Pictographic}\uFE0F?)\s*/u);
        const label = first.nodeValue.match(/^\s*(Tema|Nos Extras):\s*/);
        if (!symbol && !label) return;
        first.nodeValue = first.nodeValue.slice((symbol || label)[0].length);
        const [kind, icon, name] = symbol
            ? CALLOUTS[symbol[1]] || ["nota", "", ""]
            : ["nota", "ph-link", label[1]];
        const badge = document.createElement("span");
        badge.className = "callout-icon";
        badge.setAttribute("aria-hidden", "true");
        if (icon) badge.innerHTML = `<i class="ph-duotone ${icon}"></i>`;
        else badge.textContent = symbol[1];
        const body = document.createElement("div");
        if (name) {
            const title = document.createElement("strong");
            title.className = "callout-title";
            title.textContent = name;
            body.append(title);
        }
        body.append(...quote.childNodes);
        quote.className = `callout callout-${kind}`;
        quote.append(body, badge);
    }

    // Cada parte da lição (título com a abertura, depois cada "##") vira um bloco.
    function splitSections(root) {
        let block = null;
        [...root.childNodes].forEach((node) => {
            if (!block || node.nodeName === "H2") {
                block = document.createElement("section");
                block.className = "lesson-block";
                root.append(block);
            }
            block.append(node);
        });
    }

    // Nos exemplos de idioma, a tradução vem depois de um recuo de 2+ espaços.
    // Marcar o recuo deixa o CSS quebrar a linha ali quando a tela é estreita,
    // em vez de cortar a tradução.
    function markColumnGaps(pre) {
        const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
        const nodes = [];
        let node;
        while ((node = walker.nextNode())) nodes.push(node);
        let lineStart = true;
        nodes.forEach((textNode) => {
            const frag = document.createDocumentFragment();
            textNode.nodeValue.split(/(\n| {2,})/).forEach((part) => {
                if (!part) return;
                if (/^ {2,}$/.test(part) && !lineStart) {
                    const gap = document.createElement("span");
                    gap.className = "col-gap";
                    gap.textContent = part;
                    frag.appendChild(gap);
                } else {
                    frag.appendChild(document.createTextNode(part));
                }
                if (part === "\n") lineStart = true;
                else if (part.trim()) lineStart = false;
            });
            textNode.parentNode.replaceChild(frag, textNode);
        });
    }

    // --- 2. Editores de código (CodeMirror) ---
    const editors = new Map();

    function setupEditors() {
        document.querySelectorAll(".exercise").forEach((ex) => {
            const textarea = ex.querySelector(".code-editor");
            if (!textarea) return;
            const cm = CodeMirror.fromTextArea(textarea, {
                mode: textarea.dataset.lang === "sql" ? "text/x-sql" : "python",
                theme: "material-darker",
                lineNumbers: true,
                indentUnit: 4,
                viewportMargin: Infinity,
            });
            editors.set(ex, cm);
        });
    }

    // --- 2b. Exercícios de múltipla escolha (quiz) ---
    function setupQuizzes() {
        document
            .querySelectorAll('.exercise[data-type="quiz"]')
            .forEach((ex) => {
                const container = ex.querySelector("[data-quiz-options]");
                const dataEl = ex.querySelector("[data-quiz-options-data]");
                if (!container || !dataEl) return;

                let opts = [];
                try {
                    opts = JSON.parse(dataEl.textContent);
                } catch (e) {
                    opts = [];
                }

                const audioLang = ex.dataset.audioLang || "en-US";

                // No conteúdo a certa costuma vir primeiro: sorteia a ordem a cada
                // vez que a página abre (a correção compara o texto, não a posição).
                for (let i = opts.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [opts[i], opts[j]] = [opts[j], opts[i]];
                }

                opts.forEach((opt) => {
                    const row = document.createElement("div");
                    row.className = "quiz-option-row";

                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "quiz-option";
                    btn.textContent = opt;
                    btn.addEventListener("click", () => {
                        container
                            .querySelectorAll(".quiz-option")
                            .forEach((b) => b.classList.remove("is-selected"));
                        btn.classList.add("is-selected");
                    });

                    const audioBtn = document.createElement("button");
                    audioBtn.type = "button";
                    audioBtn.className = "btn btn-secondary btn-icon btn-audio";
                    audioBtn.innerHTML =
                        '<i class="ph-duotone ph-speaker-high"></i>';
                    audioBtn.setAttribute("aria-label", "Ouvir");
                    audioBtn.dataset.audioText = opt;
                    audioBtn.dataset.audioLang = optionAudioLang(
                        opt,
                        audioLang,
                    );
                    audioBtn.dataset.speed = "1";

                    row.appendChild(btn);
                    // Curso sem idioma não tem o que ouvir.
                    if (ex.dataset.audioLang) row.appendChild(audioBtn);
                    container.appendChild(row);
                });
            });
    }

    // Alternativas de quiz de idioma misturam teoria em português com o idioma
    // estudado: a voz sai de cada alternativa, não do exercício inteiro. Cirílico
    // é lido em russo; num exercício de inglês, pistas de português (acento ou
    // palavra comum) fora dos parênteses de glosa trocam para pt-BR.
    const OPTION_PT_HINT =
        /[ãõçáéíóúâêôà]|\b(não|que|para|uma|um|dos|das|pelo|pela|sem|mais|ou|se|quando|porque|onde|qual|quem|isso|esse|essa|eu|ele|ela|eles|elas|vou|tenho|muito|obrigado|obrigada|de|da|do|em|na|os)\b/i;

    function optionAudioLang(opt, exerciseLang) {
        const letters = opt.match(/\p{L}/gu) || [];
        const cyrillic = letters.filter((c) => /[а-яёА-ЯЁ]/.test(c)).length;
        if (letters.length && cyrillic / letters.length > 0.5) return "ru-RU";
        if (exerciseLang.startsWith("ru")) return "pt-BR";
        if (
            exerciseLang.startsWith("en") &&
            OPTION_PT_HINT.test(opt.replace(/\([^)]*\)/g, ""))
        )
            return "pt-BR";
        return exerciseLang;
    }

    // --- 2c. Teclado cirílico virtual (exercícios de russo) ---
    const CYRILLIC_LETTERS =
        "а б в г д е ё ж з и й к л м н о п р с т у ф х ц ч ш щ ъ ы ь э ю я".split(
            " ",
        );

    function insertAtCursor(input, text) {
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        input.value =
            input.value.slice(0, start) + text + input.value.slice(end);
        const pos = start + text.length;
        input.focus();
        input.setSelectionRange(pos, pos);
    }

    // Na tela de toque, o teclado do celular cobriria este: ele só abre se a pessoa
    // pedir, e a escolha fica guardada.
    const touchScreen = matchMedia("(pointer: coarse)").matches;
    const PHONE_KEYBOARD = "estudai:teclado-do-celular";
    function phoneKeyboard() {
        try {
            return localStorage.getItem(PHONE_KEYBOARD) === "sim";
        } catch (e) {
            return false;
        }
    }
    function paintKeyboards() {
        const phone = phoneKeyboard();
        document.querySelectorAll("[data-cyrillic-keyboard]").forEach((kb) => {
            const input = kb.closest(".exercise").querySelector(".text-input");
            if (phone) input.removeAttribute("inputmode");
            else input.setAttribute("inputmode", "none");
            kb.classList.toggle("is-phone", phone);
            kb.querySelector(".kb-switch").lastChild.textContent = phone
                ? " Teclado do app"
                : " Teclado do celular";
        });
    }
    function keyboardSwitch(input) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kb-switch";
        btn.innerHTML = '<i class="ph-duotone ph-keyboard"></i><span></span>';
        btn.addEventListener("click", () => {
            try {
                localStorage.setItem(PHONE_KEYBOARD, phoneKeyboard() ? "nao" : "sim");
            } catch (e) {
                // Sem armazenamento, fica o teclado do app.
            }
            paintKeyboards();
            input.blur(); // o celular só troca de teclado quando o campo ganha foco de novo
            input.focus();
        });
        return btn;
    }

    function setupCyrillicKeyboards() {
        document.querySelectorAll("[data-cyrillic-keyboard]").forEach((kb) => {
            const exercise = kb.closest(".exercise");
            const input = exercise
                ? exercise.querySelector(".text-input")
                : null;
            if (!input) return;

            CYRILLIC_LETTERS.forEach((letra) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "kb-key";
                btn.textContent = letra;
                btn.title = "Clique para ouvir e inserir";
                btn.addEventListener("click", () => {
                    insertAtCursor(input, letra);
                    speak(letra, "ru-RU", 0.8);
                });
                kb.appendChild(btn);
            });

            const spaceBtn = document.createElement("button");
            spaceBtn.type = "button";
            spaceBtn.className = "kb-key kb-key-wide";
            spaceBtn.textContent = "espaço";
            spaceBtn.addEventListener("click", () =>
                insertAtCursor(input, " "),
            );
            kb.appendChild(spaceBtn);

            const backBtn = document.createElement("button");
            backBtn.type = "button";
            backBtn.className = "kb-key kb-key-wide";
            backBtn.textContent = "⌫";
            backBtn.addEventListener("click", () => {
                const start = input.selectionStart ?? input.value.length;
                const end = input.selectionEnd ?? input.value.length;
                if (start === end && start > 0) {
                    input.value =
                        input.value.slice(0, start - 1) +
                        input.value.slice(start);
                    input.focus();
                    input.setSelectionRange(start - 1, start - 1);
                } else {
                    input.value =
                        input.value.slice(0, start) + input.value.slice(end);
                    input.focus();
                    input.setSelectionRange(start, start);
                }
            });
            kb.appendChild(backBtn);
            if (touchScreen) kb.appendChild(keyboardSwitch(input));
        });
        if (touchScreen) paintKeyboards();
    }

    // --- 3. Pyodide (carregado sob demanda) ---
    let pyodidePromise = null;
    const statusEl = document.getElementById("pyodide-status");
    const codeExercisesCount = document.querySelectorAll(
        '.exercise[data-type="code"], .exercise:not([data-type])',
    ).length;

    if (statusEl && codeExercisesCount === 0) {
        statusEl.style.display = "none";
    }

    function ensurePyodide() {
        if (!pyodidePromise) {
            pyodidePromise = loadPyodide().then((py) => {
                if (statusEl) {
                    statusEl.innerHTML =
                        '<i class="ph-duotone ph-check-circle"></i> Ambiente Python pronto!';
                    statusEl.classList.add("ready");
                }
                return py;
            });
        }
        return pyodidePromise;
    }

    // --- 3b. sql.js (carregado sob demanda, só quando há exercício sql) ---
    let sqlJsPromise = null;

    function ensureSqlJs() {
        if (!sqlJsPromise) {
            sqlJsPromise = initSqlJs({
                locateFile: (file) =>
                    `https://cdn.jsdelivr.net/npm/sql.js@1.14.1/dist/${file}`,
            });
        }
        return sqlJsPromise;
    }

    // Roda setup_sql (schema/dados) + uma query numa base sqlite em memória.
    // Retorna {columns, rows} da última instrução (deve ser um único SELECT).
    function runSqlQuery(SQL, setupSql, query) {
        const trimmed = query.trim();
        if (!trimmed) {
            throw { userError: "Escreva uma consulta antes de verificar." };
        }
        // Statements separados por ; (ignorando um ; final solto) -> exige uma única consulta.
        const statementCount = trimmed.replace(/;\s*$/, "").split(";").length;
        if (statementCount > 1) {
            throw {
                userError:
                    "Escreva uma única consulta SELECT (sem múltiplos comandos separados por ';').",
            };
        }

        const db = new SQL.Database();
        try {
            if (setupSql) db.run(setupSql);
            const result = db.exec(trimmed);
            if (result.length === 0) {
                throw {
                    userError:
                        "Sua consulta não retornou nenhuma tabela de resultado — use um SELECT.",
                };
            }
            const { columns, values } = result[0];
            return { columns, rows: values };
        } catch (err) {
            if (err && err.userError) throw err;
            throw { userError: null, raw: err };
        } finally {
            db.close();
        }
    }

    // Para exercícios de INSERT/UPDATE/DELETE: roda o comando do aluno (que não
    // retorna linhas) e então uma consulta de verificação fixa, pra comparar o
    // estado da tabela depois do comando.
    function runSqlStatementAndVerify(SQL, setupSql, statement, verifyQuery) {
        const trimmed = statement.trim();
        if (!trimmed) {
            throw { userError: "Escreva um comando antes de verificar." };
        }
        const statementCount = trimmed.replace(/;\s*$/, "").split(";").length;
        if (statementCount > 1) {
            throw {
                userError:
                    "Escreva um único comando (sem múltiplos comandos separados por ';').",
            };
        }

        const db = new SQL.Database();
        try {
            if (setupSql) db.run(setupSql);
            db.run(trimmed);
            const result = db.exec(verifyQuery);
            if (result.length === 0) {
                throw {
                    userError: null,
                    raw: new Error(
                        "A consulta de verificação não retornou dados.",
                    ),
                };
            }
            const { columns, values } = result[0];
            return { columns, rows: values };
        } catch (err) {
            if (err && err.userError !== undefined) throw err;
            throw { userError: null, raw: err };
        } finally {
            db.close();
        }
    }

    // Compara duas tabelas de resultado (colunas na mesma ordem sempre importam;
    // ordem das linhas só importa se orderMatters for true).
    function compareSqlResults(a, b, orderMatters) {
        if (a.columns.length !== b.columns.length) return false;
        const stringifyRow = (row) =>
            JSON.stringify(row.map((v) => (v === null ? " NULL" : String(v))));
        let rowsA = a.rows.map(stringifyRow);
        let rowsB = b.rows.map(stringifyRow);
        if (!orderMatters) {
            rowsA = [...rowsA].sort();
            rowsB = [...rowsB].sort();
        }
        return JSON.stringify(rowsA) === JSON.stringify(rowsB);
    }

    function renderSqlResultTable(container, columns, rows) {
        container.innerHTML = "";
        container.hidden = false;
        const table = document.createElement("table");
        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        columns.forEach((col) => {
            const th = document.createElement("th");
            th.textContent = col;
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        if (rows.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = columns.length || 1;
            td.textContent = "(nenhuma linha retornada)";
            tr.appendChild(td);
            tbody.appendChild(tr);
        } else {
            rows.forEach((row) => {
                const tr = document.createElement("tr");
                row.forEach((cell) => {
                    const td = document.createElement("td");
                    td.textContent = cell === null ? "NULL" : String(cell);
                    tr.appendChild(td);
                });
                tbody.appendChild(tr);
            });
        }
        table.appendChild(tbody);
        container.appendChild(table);
    }

    function resolveSetupSql(ex) {
        const topicSetupEl =
            ex.querySelector("[data-topic-setup-sql]") ||
            document.getElementById("topic-setup-sql");
        const topicSetupSql = topicSetupEl ? topicSetupEl.textContent : "";
        const optionsEl = ex.querySelector("[data-exercise-options]");
        let opts = null;
        if (optionsEl && optionsEl.textContent.trim()) {
            try {
                opts = JSON.parse(optionsEl.textContent);
            } catch (e) {
                opts = null;
            }
        }
        const setupSql =
            (opts && typeof opts === "object" && opts.setup_sql) ||
            topicSetupSql;
        const orderMatters = !!(opts && opts.order_matters);
        const verifyQuery = (opts && opts.verify_query) || null;
        return { setupSql, orderMatters, verifyQuery };
    }

    // --- 4. Estado de conclusão dos exercícios ---
    const speechRecognitionSupported = !!(
        window.SpeechRecognition || window.webkitSpeechRecognition
    );
    const allExercises = [...document.querySelectorAll(".exercise")];
    const exIdOf = (ex) => parseInt(ex.dataset.exerciseId, 10);
    // Exercícios de fala que o aluno não pode responder agora (microfone negado
    // ou "Pular fala").
    const skipped = new Set();
    // Sem reconhecimento de voz (Firefox, Safari) não há como responder um
    // exercício de fala — ele sai da conta da nota em vez de valer um zero injusto.
    function gradedExercises() {
        return allExercises.filter(
            (ex) =>
                ex.dataset.type !== "speak" ||
                (speechRecognitionSupported && !skipped.has(exIdOf(ex))),
        );
    }
    const passed = new Set();
    const seenSolution = new Set(); // viu a solução: só vale ponto depois de refazer
    const attempted = new Set(); // Rastreia exercícios que o aluno já tentou
    const completeBtn = document.getElementById("complete-btn");

    function missingExercises() {
        return gradedExercises().filter((ex) => !attempted.has(exIdOf(ex)));
    }

    function refreshCompleteButton() {
        if (!completeBtn || completeBtn.classList.contains("is-done")) return;
        const missing = missingExercises();
        // Com pendência o botão continua clicável: leva ao primeiro que falta.
        completeBtn.classList.toggle("is-pending", missing.length > 0);
        if (missing.length > 0) {
            const numbers = missing.map((ex) => allExercises.indexOf(ex) + 1);
            if (numbers.length === 1)
                completeBtn.textContent = `Falta o exercício ${numbers[0]}`;
            else if (numbers.length <= 4)
                completeBtn.textContent = `Faltam os exercícios ${numbers.slice(0, -1).join(", ")} e ${numbers[numbers.length - 1]}`;
            else
                completeBtn.textContent = `Faltam ${numbers.length} exercícios`;
        } else if (allExercises.length > 0) {
            completeBtn.textContent = "Marcar como concluído";
        }
    }

    // --- 4b. Nota do tópico (0 a 10) ---
    // Cada exercício vale 1 ponto quando fica correto. Erros não penalizam a
    // nota: o aluno pode revisar a lição e tentar novamente.
    const wrongTries = new Map(); // exId -> erros antes de acertar
    const scorePanel = document.getElementById("score-panel");
    // Melhor nota já salva no servidor (vazia em tópico ainda não avaliado).
    const savedScore =
        scorePanel && scorePanel.dataset.savedScore !== ""
            ? Number(scorePanel.dataset.savedScore)
            : null;
    // Espelho local da melhor nota já mandada ao servidor, para não repetir POST
    // que o servidor descartaria de qualquer jeito.
    let bestSavedScore = savedScore;

    function paintScore(value, detail, isFull) {
        scorePanel.hidden = false;
        scorePanel.querySelector("[data-score]").textContent = value;
        scorePanel.querySelector("[data-score-detail]").textContent = detail;
        scorePanel.classList.toggle("is-full", isFull);
        scorePanel.dataset.medal = Medalhas.of(Number(value.replace(",", ".")));
    }

    function registerMiss(ex) {
        const exId = exIdOf(ex);
        if (passed.has(exId) && !reviewing.has(exId)) return;
        wrongTries.set(exId, (wrongTries.get(exId) || 0) + 1);
        if (!restoring) Revisao.miss(reviewId(ex), ex.dataset.type);
    }

    function registerHit(ex) {
        const exId = exIdOf(ex);
        if (!passed.has(exId) && !restoring) Estudo.addHit();
        passed.add(exId);
        if (onReviewPage) Revisao.hit(reviewId(ex));
    }

    // A resposta certa apareceu na tela: acertar agora seria só copiar.
    function markSolutionSeen(exId) {
        if (!passed.has(exId) || reviewing.has(exId)) seenSolution.add(exId);
    }

    // Copiar a solução à vista não vale ponto: o exercício fica para refazer.
    function acceptAnswer(ex, output) {
        if (!seenSolution.has(exIdOf(ex))) {
            registerHit(ex);
            return;
        }
        output.classList.remove("ok");
        output.textContent = onReviewPage
            ? "Certo, mas com a solução. Ele volta amanhã."
            : "Certo, mas com a solução. Refaça para valer ponto.";
        registerMiss(ex);
    }

    function exercisePoints(exId) {
        return passed.has(exId) ? 1 : 0;
    }

    function currentScore() {
        const graded = gradedExercises();
        if (graded.length === 0) return null;
        let points = 0;
        graded.forEach((ex) => {
            points += exercisePoints(parseInt(ex.dataset.exerciseId, 10));
        });
        // nota = pontos/total * 10, arredondada a 1 casa decimal.
        return Math.round((100 * points) / graded.length) / 10;
    }

    function refreshScorePanel() {
        const totalExercises = gradedExercises().length;
        if (!scorePanel || totalExercises === 0) return;
        const restartBtn = document.getElementById("restart-btn");
        if (restartBtn) restartBtn.hidden = attempted.size === 0;
        const score = currentScore();
        // O número grande é sempre a melhor nota: refazer um tópico não pode fazer
        // a nota antiga "sumir" enquanto a tentativa atual ainda está no começo.
        const best = savedScore !== null ? Math.max(savedScore, score) : score;
        paintScore(
            best.toFixed(1).replace(".", ","),
            `${passed.size} de ${totalExercises} certos`,
            best === 10,
        );
    }

    // Se o tópico já estava concluído e o aluno refez os exercícios, guarda a nota
    // nova sem precisar de clique — o servidor só troca se for melhor que a antiga.
    function autoSaveScore() {
        if (!completeBtn || !completeBtn.classList.contains("is-done")) return;
        if (gradedExercises().length === 0) return;
        // Salva assim que a tentativa atual supera a melhor nota guardada. Antes só
        // salvava se o aluno refizesse os exercícios todos de uma sentada, então
        // corrigir só os que errou não guardava nada.
        const score = currentScore();
        if (bestSavedScore !== null && score <= bestSavedScore) return;
        bestSavedScore = score;
        Progress.markDone(
            parseInt(completeBtn.dataset.topicId, 10),
            score,
        ).catch(() => {});
    }

    function onAnswerChecked(ex) {
        if (ex) {
            const exId = exIdOf(ex);
            if (reviewing.has(exId) && lastCheckOk(ex)) {
                reviewing.delete(exId);
                wrongTries.delete(exId);
            }
            revealAnswerAudio(ex);
        }
        if (restoring) return;
        if (ex)
            document.dispatchEvent(
                new CustomEvent("exercicio-respondido", { detail: ex }),
            );
        saveAnswers();
        refreshCompleteButton();
        refreshScorePanel();
        autoSaveScore();
        refreshSummary();
    }

    function lastCheckOk(ex) {
        return !!ex.querySelector(".output.ok, .speak-result.ok");
    }

    // O alto-falante dos exercícios de escrever lê a solução: só aparece
    // depois que o aluno acertou ou viu a solução.
    function revealAnswerAudio(ex) {
        const btn = ex.querySelector("[data-reveals-answer]");
        if (btn && (lastCheckOk(ex) || seenSolution.has(exIdOf(ex)))) btn.hidden = false;
    }

    // --- 4c. Respostas guardadas no navegador ---
    // Ficam no localStorage até "Recomeçar do zero". A chave de cada exercício vem
    // do conteúdo, porque os ids mudam a cada vez que o app reinicia.
    const lessonBox = document.querySelector(".lesson");
    const storageKey = lessonBox ? lessonBox.dataset.storageKey : null;
    let restoring = false;

    const exerciseKeys = Revisao.keysOf(allExercises);

    // Na página de revisão cada exercício já traz de que lição veio.
    const onReviewPage = !!document.querySelector("[data-review]");
    const reviewId = (ex) =>
        ex.dataset.reviewId ||
        `${storageKey.slice("respostas:".length)}:${exerciseKeys.get(ex)}`;

    // Exercícios de tabuleiro (xadrez.js), que guardam a própria resposta.
    const boards = new Map();
    function setupBoards() {
        allExercises.forEach((ex) => {
            if (!ex.querySelector("[data-board]")) return;
            const board = Xadrez.exercise(ex, () => runExercise(ex));
            if (board) boards.set(ex, board);
        });
    }

    function readAnswer(ex) {
        if (boards.has(ex)) return boards.get(ex).read();
        const cm = editors.get(ex);
        if (cm) {
            const starter = ex.querySelector(".code-editor").defaultValue;
            return cm.getValue().trim() === starter.trim() ? "" : cm.getValue();
        }
        if (ex.dataset.type === "quiz") {
            const selected = ex.querySelector(".quiz-option.is-selected");
            return selected ? selected.textContent : "";
        }
        const input = ex.querySelector(".text-input");
        return input ? input.value : "";
    }

    function writeAnswer(ex, answer) {
        if (boards.has(ex)) return boards.get(ex).write(answer);
        const cm = editors.get(ex);
        const input = ex.querySelector(".text-input");
        if (cm) cm.setValue(answer);
        else if (input) input.value = answer;
        else
            ex.querySelectorAll(".quiz-option").forEach((b) =>
                b.classList.toggle("is-selected", b.textContent === answer),
            );
    }

    function saveAnswers() {
        if (!storageKey || restoring) return;
        const data = {};
        allExercises.forEach((ex) => {
            const exId = exIdOf(ex);
            const item = {};
            const answer = readAnswer(ex);
            if (answer) item.answer = answer;
            if (attempted.has(exId)) item.tried = true;
            if (passed.has(exId)) item.ok = true;
            if (wrongTries.has(exId)) item.misses = wrongTries.get(exId);
            if (skipped.has(exId)) item.skipped = true;
            if (seenSolution.has(exId)) item.seen = true;
            // Só refaz a correção ao reabrir se a resposta à vista já foi verificada.
            const output = ex.querySelector("[data-output]");
            if (output && !output.hidden) item.checked = true;
            if (Object.keys(item).length) data[exerciseKeys.get(ex)] = item;
        });
        try {
            if (Object.keys(data).length)
                localStorage.setItem(storageKey, JSON.stringify(data));
            else localStorage.removeItem(storageKey);
        } catch (e) {
            // Navegador sem armazenamento: a lição funciona, só não guarda.
        }
    }

    function restoreAnswers() {
        let data = null;
        try {
            data = JSON.parse(localStorage.getItem(storageKey));
        } catch (e) {
            data = null;
        }
        if (!data) return;
        restoring = true;
        allExercises.forEach((ex) => {
            const item = data[exerciseKeys.get(ex)];
            if (!item) return;
            const exId = exIdOf(ex);
            const type = ex.dataset.type || "code";
            if (item.answer) writeAnswer(ex, item.answer);
            if (item.skipped) skipExercise(ex);
            if (item.seen) seenSolution.add(exId);
            if (["text", "audio", "quiz", "casas"].includes(type) && item.checked && item.answer)
                runExercise(ex);
            else if (item.ok) {
                const box = ex.querySelector(
                    type === "speak" ? ".speak-result" : "[data-output]",
                );
                box.hidden = false;
                box.classList.add("ok");
                box.textContent = "Você já acertou este exercício.";
            }
            if (item.tried) {
                attempted.add(exId);
                revealAnswerAudio(ex);
            } else attempted.delete(exId);
            if (item.ok) passed.add(exId);
            else passed.delete(exId);
            if (item.misses) wrongTries.set(exId, item.misses);
            else wrongTries.delete(exId);
        });
        restoring = false;
        if (attempted.size > 0) onAnswerChecked();
        else refreshCompleteButton();
    }

    // --- 4d. Fechamento da lição ---
    const summary = document.getElementById("lesson-summary");
    const reviewing = new Set(); // exercícios sendo refeitos agora
    const missedExercises = () =>
        allExercises.filter((ex) => wrongTries.has(exIdOf(ex)));

    // --- 4e. Baralho: um exercício por vez ---
    // Passa de carta pelas setas, pelos pontinhos ou deslizando.
    const deck = document.createElement("div");
    const pager = document.createElement("div");
    const steps = document.createElement("nav");
    let current = allExercises[0];
    const inPlay = () => allExercises.filter((ex) => !ex.hidden);

    function setupDeck() {
        if (!current) return;
        deck.className = "deck";
        current.before(deck);
        deck.append(...allExercises);
        steps.className = "steps";
        steps.setAttribute("aria-label", "Exercícios");
        steps.append(
            ...allExercises.map((ex) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.addEventListener("click", () => showExercise(ex));
                return btn;
            }),
        );
        pager.className = "pager";
        pager.innerHTML =
            '<button type="button" class="btn btn-secondary" data-prev aria-label="Anterior"><i class="ph-duotone ph-arrow-left"></i></button>' +
            '<div class="pager-middle"><span data-position></span></div>' +
            '<button type="button" class="btn" data-next aria-label="Próximo"><i class="ph-duotone ph-arrow-right"></i></button>';
        pager.querySelector(".pager-middle").append(steps);
        pager.querySelector("[data-prev]").addEventListener("click", () => move(-1));
        pager.querySelector("[data-next]").addEventListener("click", () => move(1));
        deck.after(pager);
        setupSwipe();
        showExercise(missingExercises()[0] || current, false);
    }

    // Para onde o "Próximo" leva: depois do último, volta ao primeiro sem resposta.
    function neighbor(step) {
        const list = inPlay();
        const next = list[list.indexOf(current) + step];
        if (next || step < 0) return next;
        return missingExercises().find((ex) => ex !== current && !ex.hidden);
    }
    function move(step) {
        const ex = neighbor(step);
        if (ex) showExercise(ex, true, step);
    }

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    function showExercise(ex, animate = true, step) {
        const old = current;
        current = ex;
        // Troca rápida: a carta que ainda estava saindo some de vez.
        allExercises.forEach((other) => {
            other.classList.toggle("is-away", other !== ex);
            other.classList.remove("is-leaving");
            other.getAnimations().forEach((a) => a.cancel());
        });
        const dragged = old.style.transform || "none";
        old.style.transform = "";
        // O editor não se mede enquanto está escondido.
        if (editors.has(ex)) editors.get(ex).refresh();
        paintSteps();
        if (!animate || old === ex) return;
        if (deck.getBoundingClientRect().top < 0) deck.scrollIntoView();
        if (calm.matches) return;
        const forward =
            (step || allExercises.indexOf(ex) - allExercises.indexOf(old)) > 0;
        const away = `translateX(${forward ? -105 : 105}%) rotate(${forward ? -7 : 7}deg)`;
        old.classList.add("is-leaving");
        old.animate(
            [
                { transform: dragged, opacity: 1 },
                { opacity: 1, offset: 0.7 },
                { transform: away, opacity: 0 },
            ],
            { duration: 260, easing: "ease-in" },
        ).onfinish = () => old.classList.remove("is-leaving");
        ex.animate(
            [{ transform: "translateY(-14px) scale(0.92)" }, { transform: "none" }],
            { duration: 260, easing: "ease-out" },
        );
    }

    function setupSwipe() {
        let start = null;
        deck.addEventListener(
            "touchstart",
            (e) => {
                const { clientX: x, clientY: y } = e.touches[0];
                // Onde o dedo já tem outro uso: texto, código, tabela e a borda (voltar).
                const busy = e.target.closest("input, .CodeMirror, pre, table, .sql-result, .tabuleiro");
                const edge = x < 24 || x > innerWidth - 24;
                start = e.touches.length > 1 || busy || edge ? null : { x, y };
            },
            { passive: true },
        );
        const distance = (e) => {
            const dx = e.changedTouches[0].clientX - start.x;
            const dy = e.changedTouches[0].clientY - start.y;
            return Math.abs(dx) > 2 * Math.abs(dy) ? dx : 0;
        };
        // A carta acompanha o dedo.
        deck.addEventListener(
            "touchmove",
            (e) => {
                if (!start || calm.matches) return;
                const dx = distance(e);
                current.style.transform =
                    Math.abs(dx) > 8 ? `translateX(${dx}px) rotate(${dx / 40}deg)` : "";
            },
            { passive: true },
        );
        const release = (e) => {
            if (!start) return;
            const dx = e.type === "touchend" ? distance(e) : 0;
            start = null;
            const step = dx < 0 ? 1 : -1;
            if (Math.abs(dx) > 60 && neighbor(step)) return move(step);
            const from = current.style.transform;
            current.style.transform = "";
            if (from)
                current.animate([{ transform: from }, { transform: "none" }], {
                    duration: 160,
                    easing: "ease-out",
                });
        };
        deck.addEventListener("touchend", release);
        deck.addEventListener("touchcancel", release);
    }

    function paintSteps() {
        if (!steps.children.length) return;
        allExercises.forEach((ex, i) => {
            const id = exIdOf(ex);
            const state = passed.has(id) ? "certo" : attempted.has(id) ? "errado" : "";
            const btn = steps.children[i];
            btn.className = state && `is-${state}`;
            btn.hidden = ex.hidden;
            btn.setAttribute("aria-label", `Exercício ${i + 1}${state && `, ${state}`}`);
            if (ex === current) btn.setAttribute("aria-current", "step");
            else btn.removeAttribute("aria-current");
        });
        const list = inPlay();
        const place = list.indexOf(current);
        pager.querySelector("[data-position]").textContent = `${place + 1} de ${list.length}`;
        deck.dataset.left = Math.min(2, list.length - 1 - place); // cartas à vista atrás
        const answered = attempted.has(exIdOf(current)) || passed.has(exIdOf(current));
        const next = pager.querySelector("[data-next]");
        pager.querySelector("[data-prev]").disabled = !neighbor(-1);
        next.disabled = !neighbor(1);
        next.classList.toggle("btn-primary", answered && !next.disabled);
        next.classList.toggle("btn-secondary", !answered || next.disabled);
        const count = document.querySelector("[data-tab-count]");
        if (count) count.textContent = `${passed.size}/${allExercises.length}`;
    }

    // Em tela estreita só uma das partes aparece; cada uma guarda onde a leitura parou.
    const scrolls = {};
    function setView(view) {
        const tabs = document.querySelector("[data-tabs]");
        if (!tabs || document.body.dataset.view === view) return;
        scrolls[document.body.dataset.view] = scrollY;
        document.body.dataset.view = view;
        tabs.querySelectorAll("button").forEach((b) =>
            b.setAttribute("aria-pressed", b.dataset.view === view),
        );
        scrollTo(0, scrolls[view] || 0);
        if (view === "exercicios") showExercise(current, false);
    }

    function refreshSummary() {
        paintSteps();
        if (!summary || !completeBtn) return;
        const isDone = completeBtn.classList.contains("is-done");
        const finished = missingExercises().length === 0;
        // Lição só de leitura não tem o que resumir antes de marcar como lida.
        const visible = allExercises.length > 0 ? finished : isDone;
        summary.hidden = !visible;
        completeBtn.hidden = visible;
        if (!visible) return;

        const part = (name) => summary.querySelector(`[data-summary-${name}]`);
        const total = gradedExercises().length;
        const misses = missedExercises();
        part("title").textContent = isDone
            ? "Lição concluída"
            : "Você respondeu tudo";
        // Nota e medalha são da melhor tentativa: só aparecem depois de concluir.
        const best = isDone && total ? Math.max(savedScore ?? 0, currentScore()) : null;
        const medal = best === null ? "" : Medalhas.of(best);
        part("result").hidden = best === null;
        if (best !== null)
            part("result").textContent =
                (medal ? `Medalha de ${medal} · ` : "") +
                `Nota ${best.toFixed(1).replace(".", ",")}`;
        part("medal").hidden = !medal;
        if (medal) part("medal").replaceChildren(Medalhas.icon(medal));

        part("complete").hidden = isDone;
        part("next").hidden = !isDone;
        const redo = part("redo");
        // Some só enquanto há exercício reaberto e ainda sem resposta.
        const waiting = allExercises.some(
            (ex) =>
                reviewing.has(exIdOf(ex)) &&
                !ex.querySelector(".output:not([hidden]), .speak-result:not([hidden])"),
        );
        redo.hidden = misses.length === 0 || waiting;
        redo.textContent =
            misses.length === 1
                ? "Refazer o que errei"
                : `Refazer os ${misses.length} que errei`;
        part("all").hidden = !allExercises.some((ex) => ex.hidden);
    }

    function goToExercise(ex) {
        ex.hidden = false;
        setView("exercicios");
        showExercise(ex);
        ex.scrollIntoView({ block: "nearest" });
        const field = ex.querySelector(".text-input, .quiz-option, .btn-speak");
        if (field) field.focus({ preventScroll: true });
    }

    // Mostra só os exercícios com erro, em branco. Os pontos já ganhos ficam:
    // refazer pode melhorar a nota, nunca piorar.
    function redoMissed() {
        const misses = missedExercises();
        if (!misses.length) return;
        allExercises.forEach((ex) => {
            ex.hidden = !misses.includes(ex);
        });
        misses.forEach((ex) => {
            reviewing.add(exIdOf(ex));
            seenSolution.delete(exIdOf(ex));
            const starter = ex.querySelector(".code-editor");
            writeAnswer(ex, starter ? starter.defaultValue : "");
            ex.querySelectorAll(".quiz-option").forEach((b) => {
                b.classList.remove("is-correct", "is-wrong");
                b.disabled = false;
            });
            ex.querySelectorAll(
                "[data-output], .speak-result, [data-sql-result], [data-reveals-answer]",
            ).forEach((el) => {
                el.hidden = true;
                el.classList.remove("ok", "err");
            });
        });
        saveAnswers();
        goToExercise(misses[0]);
        refreshSummary();
    }

    function showAllExercises() {
        allExercises.forEach((ex) => {
            ex.hidden = false;
        });
        reviewing.clear();
        refreshSummary();
    }

    function skipExercise(ex) {
        skipped.add(exIdOf(ex));
        const resultEl = ex.querySelector(".speak-result");
        resultEl.hidden = false;
        resultEl.className = "speak-result";
        resultEl.textContent =
            "Tudo bem: este exercício não entra na nota. Se quiser fazer depois, é só gravar.";
        if (onReviewPage) Revisao.postpone(reviewId(ex));
        if (!restoring) onAnswerChecked(ex);
    }

    // --- 5. Normalização de texto para exercícios de idioma ---
    // Contrações comuns viram a forma longa dos dois lados (I'm = I am), para o
    // corretor aceitar as duas formas.
    const CONTRACTIONS = [
        [/\bcan't\b/g, "cannot"],
        [/\bcan not\b/g, "cannot"],
        [/\bwon't\b/g, "will not"],
        [/n't\b/g, " not"],
        [/\bi'm\b/g, "i am"],
        [/'re\b/g, " are"],
        [/'ve\b/g, " have"],
        [/'ll\b/g, " will"],
        [/'d\b/g, " would"],
        [/\blet's\b/g, "let us"],
        [/\b(it|he|she|that|what|there|where|who|here|how)'s\b/g, "$1 is"],
    ];

    function normalize(s) {
        let t = s.toLowerCase().replace(/ё/g, "е").replace(/[’‘]/g, "'");
        for (const [pattern, repl] of CONTRACTIONS)
            t = t.replace(pattern, repl);
        return t
            .replace(/[.,!?;:'"“”…–—-]/g, "")
            .replace(/\s+/g, " ")
            .trim();
    }

    // --- 6. Feedback de erro melhorado para exercícios de texto ---
    // Antes das contrações serem expandidas, o corretor só tirava o apóstrofo
    // ("dont" = "don't"); as duas leituras continuam aceitas.
    function looseNormalize(s) {
        return s
            .toLowerCase()
            .replace(/ё/g, "е")
            .replace(/[.,!?;:'"’‘“”…–—-]/g, "")
            .replace(/\s+/g, " ")
            .trim();
    }

    function sameAnswer(a, b) {
        return (
            normalize(a) === normalize(b) ||
            looseNormalize(a) === looseNormalize(b)
        );
    }

    // `solution` e as outras respostas que o exercício aceita.
    function answersOf(ex) {
        const solution = ex.querySelector("[data-solution-code]").textContent.trim();
        const accept = ex.querySelector("[data-accept]");
        return [solution, ...(accept ? JSON.parse(accept.textContent) : [])];
    }

    // Tira de `words` uma ocorrência de cada palavra de `others`.
    function wordsLeft(words, others) {
        const left = [...others];
        return words.filter((w) => {
            const i = left.indexOf(w);
            if (i >= 0) left.splice(i, 1);
            return i < 0;
        });
    }

    // Aponta o que está errado sem escrever a palavra que falta: ela é a resposta.
    function buildTextErrorFeedback(student, answers) {
        const typed = normalize(student).split(" ").filter(Boolean);
        const { extra, missing, total } = answers
            .map((answer) => {
                const words = normalize(answer).split(" ").filter(Boolean);
                return {
                    extra: wordsLeft(typed, words),
                    missing: wordsLeft(words, typed),
                    total: words.length,
                };
            })
            .reduce((best, item) =>
                item.extra.length + item.missing.length <
                best.extra.length + best.missing.length
                    ? item
                    : best,
            );

        if (missing.length === total) return "Ainda não. Tente de novo.";
        if (!extra.length && !missing.length)
            return "Quase lá! As palavras estão certas, confira a ordem.";
        const hints = [];
        if (extra.length) hints.push(`Confira: "${extra.join('", "')}".`);
        if (missing.length > extra.length) {
            const n = missing.length - extra.length;
            hints.push(n === 1 ? "Falta 1 palavra." : `Faltam ${n} palavras.`);
        }
        return `Quase lá! ${hints.join(" ")}`;
    }

    // --- 7. Rodar um exercício ---
    async function runExercise(ex) {
        const type = ex.dataset.type || "code";
        const output = ex.querySelector("[data-output]");
        const exId = parseInt(ex.dataset.exerciseId, 10);
        const solution = ex
            .querySelector("[data-solution-code]")
            .textContent.trim();

        output.hidden = false;
        output.className = "output";

        if (boards.has(ex)) {
            const board = boards.get(ex);
            const right = board.check();
            if (right === null) {
                output.classList.add("err");
                output.textContent = "Toque nas casas antes de verificar.";
                return;
            }
            attempted.add(exId);
            output.classList.add(right ? "ok" : "err");
            output.textContent = right
                ? "Correto! Muito bem."
                : `Não foi dessa vez. ${board.hint()}`.trim();
            if (right) acceptAnswer(ex, output);
            else registerMiss(ex);
            onAnswerChecked(ex);
            return;
        }

        if (type === "text" || type === "audio") {
            const studentInput = ex.querySelector(".text-input");
            const studentAnswer = studentInput ? studentInput.value : "";

            // Campo vazio não é resposta: não conta como exercício feito nem zera a nota.
            if (!studentAnswer.trim()) {
                output.classList.add("err");
                output.textContent = "Escreva sua resposta antes de verificar.";
                return;
            }
            attempted.add(exId);

            const answers = answersOf(ex);
            if (answers.some((answer) => sameAnswer(studentAnswer, answer))) {
                output.classList.add("ok");
                output.textContent = sameAnswer(studentAnswer, solution)
                    ? "Correto! Muito bem."
                    : `Correto! Outra forma: "${solution}"`;
                acceptAnswer(ex, output);
            } else {
                output.classList.add("err");
                output.textContent = buildTextErrorFeedback(
                    studentAnswer,
                    answers,
                );
                registerMiss(ex);
            }
            onAnswerChecked(ex);
            return;
        }

        if (type === "quiz") {
            const selected = ex.querySelector(".quiz-option.is-selected");
            const options = ex.querySelectorAll(".quiz-option");
            options.forEach((b) =>
                b.classList.remove("is-correct", "is-wrong"),
            );

            options.forEach((b) => {
                b.disabled = true; // a certa já está à vista
            });
            attempted.add(exId);

            if (sameAnswer(selected.textContent, solution)) {
                selected.classList.add("is-correct");
                output.classList.add("ok");
                output.textContent = "Correto! Muito bem.";
                acceptAnswer(ex, output);
            } else {
                selected.classList.add("is-wrong");
                options.forEach((b) => {
                    if (sameAnswer(b.textContent, solution))
                        b.classList.add("is-correct");
                });
                output.classList.add("err");
                output.textContent =
                    "Não foi dessa vez.";
                registerMiss(ex);
                markSolutionSeen(exId);
            }
            onAnswerChecked(ex);
            return;
        }

        if (type === "sql") {
            const resultEl = ex.querySelector("[data-sql-result]");
            const cm = editors.get(ex);
            const studentQuery = cm.getValue();
            const { setupSql, orderMatters, verifyQuery } = resolveSetupSql(ex);
            const run = (SQL, stmt) =>
                verifyQuery
                    ? runSqlStatementAndVerify(SQL, setupSql, stmt, verifyQuery)
                    : runSqlQuery(SQL, setupSql, stmt);

            let SQL;
            try {
                SQL = await ensureSqlJs();
            } catch (e) {
                output.classList.add("err");
                output.textContent =
                    "Não foi possível carregar o motor de SQL. Verifique sua conexão.";
                return;
            }
            attempted.add(exId);

            let studentResult;
            try {
                studentResult = run(SQL, studentQuery);
            } catch (err) {
                output.classList.add("err");
                if (err && err.userError) {
                    output.textContent = err.userError;
                } else {
                    output.textContent =
                        err && err.raw
                            ? err.raw.message
                            : "Erro ao executar seu comando.";
                }
                if (resultEl) resultEl.hidden = true;
                registerMiss(ex);
                onAnswerChecked(ex);
                return;
            }

            if (resultEl)
                renderSqlResultTable(
                    resultEl,
                    studentResult.columns,
                    studentResult.rows,
                );

            let solutionResult;
            try {
                solutionResult = run(SQL, solution);
            } catch (err) {
                output.classList.add("err");
                output.textContent =
                    "Erro interno no exercício (comando de referência falhou). Avise quem criou o curso.";
                return;
            }

            if (
                compareSqlResults(studentResult, solutionResult, orderMatters)
            ) {
                output.classList.add("ok");
                output.textContent = "Correto! Muito bem.";
                acceptAnswer(ex, output);
            } else {
                output.classList.add("err");
                output.textContent = verifyQuery
                    ? "Rodou, mas a tabela não ficou como o esperado."
                    : "Rodou, mas o resultado não é o esperado.";
                registerMiss(ex);
            }
            onAnswerChecked(ex);
            return;
        }

        // Code exercise logic
        const cm = editors.get(ex);
        const testCode = ex.querySelector("[data-test-code]").textContent;
        const studentCode = cm.getValue();

        output.textContent = "Executando…";

        let py;
        try {
            py = await ensurePyodide();
        } catch (e) {
            output.classList.add("err");
            output.textContent =
                "Não foi possível carregar o ambiente Python. Verifique sua conexão.";
            return;
        }
        attempted.add(exId);

        py.globals.set("_student_src", studentCode);
        py.globals.set("_test_src", testCode);

        try {
            await py.runPythonAsync(`
_ns = {"_student_code": _student_src}
exec(_student_src, _ns)
exec(_test_src, _ns)
`);
            output.classList.add("ok");
            output.textContent = "Correto! Muito bem.";
            acceptAnswer(ex, output);
            onAnswerChecked(ex);
        } catch (err) {
            output.classList.add("err");
            output.textContent = formatPyError(err.message);
            registerMiss(ex);
            onAnswerChecked(ex);
        } finally {
            py.globals.delete("_student_src");
            py.globals.delete("_test_src");
        }
    }

    // Extrai a mensagem útil do traceback do Python.
    function formatPyError(message) {
        const lines = message
            .trim()
            .split("\n")
            .filter((l) => l.trim());
        const last = lines[lines.length - 1] || "Erro desconhecido";
        if (last.startsWith("AssertionError")) {
            const msg = last.replace("AssertionError:", "").trim();
            return (
                msg || "O resultado não passou na verificação. Tente de novo."
            );
        }
        return last;
    }

    // --- 8. STT (Speech Recognition) ---
    function startSpeakExercise(ex) {
        const exId = parseInt(ex.dataset.exerciseId, 10);

        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            const resultEl = ex.querySelector(".speak-result");
            resultEl.hidden = false;
            resultEl.className = "speak-result err";
            resultEl.textContent =
                "Seu navegador não suporta reconhecimento de voz. Use o Chrome ou o Edge.";
            return;
        }

        const btn = ex.querySelector(".btn-speak");
        const resultEl = ex.querySelector(".speak-result");
        const audioLang = btn.dataset.audioLang || "en-US";
        const solution = ex
            .querySelector("[data-solution-code]")
            .textContent.trim();

        const recognition = new SpeechRecognition();
        recognition.lang = audioLang;
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;

        btn.innerHTML = '<i class="ph-duotone ph-record"></i> Ouvindo...';
        btn.disabled = true;
        resultEl.hidden = false;
        resultEl.className = "speak-result";

        // Cala o exemplo e espera o som sumir antes de abrir o microfone.
        recording = true;
        const listenBtn = ex.querySelector(".btn-audio");
        if (listenBtn) listenBtn.disabled = true;
        const synth = window.speechSynthesis;
        const wasPlaying = !!synth && (synth.speaking || synth.pending);
        if (synth) synth.cancel();
        resultEl.textContent = "Preparando...";
        setTimeout(
            () => {
                resultEl.textContent = "Fale agora...";
                recognition.start();
            },
            wasPlaying ? 400 : 0,
        );

        recognition.onresult = (event) => {
            const transcripts = Array.from(event.results[0]).map(
                (a) => a.transcript,
            );
            const best = transcripts[0];

            // Só aqui o exercício conta como respondido: microfone negado, sem fala ou
            // navegador sem reconhecimento não podem valer um zero na nota.
            attempted.add(exId);
            skipped.delete(exId);

            if (transcripts.some((t) => sameAnswer(t, solution))) {
                resultEl.className = "speak-result ok";
                resultEl.textContent = `Perfeito! Você disse: "${best}"`;
                registerHit(ex);
                onAnswerChecked(ex);
            } else {
                resultEl.className = "speak-result err";
                resultEl.textContent = `Ouvi: "${best}". Tente de novo.`;
                registerMiss(ex);
                onAnswerChecked(ex);
            }
        };

        recognition.onerror = (event) => {
            resultEl.className = "speak-result err";
            if (event.error === "no-speech") {
                resultEl.textContent =
                    "Nenhuma fala detectada. Fique mais perto do microfone.";
            } else if (event.error === "not-allowed") {
                skipExercise(ex);
                resultEl.textContent =
                    "Acesso ao microfone negado, então este exercício não entra na nota. " +
                    "Para praticar a fala, habilite o microfone nas configurações do navegador.";
            } else if (event.error === "aborted") {
                resultEl.textContent = "Gravação interrompida. Tente de novo.";
            } else {
                skipExercise(ex);
                resultEl.textContent =
                    `O reconhecimento de voz falhou (${event.error}), então este exercício ` +
                    "não entra na nota. Você pode tentar gravar de novo.";
            }
        };

        recognition.onend = () => {
            recording = false;
            if (listenBtn) listenBtn.disabled = false;
            btn.innerHTML =
                '<i class="ph-duotone ph-microphone"></i> Gravar fala';
            btn.disabled = false;
        };
    }

    // Deixa claro, já ao abrir o tópico, que a fala não roda neste navegador —
    // e que isso não custa nota (esses exercícios saem do total).
    function markUnsupportedSpeak() {
        if (speechRecognitionSupported) return;
        allExercises
            .filter((ex) => ex.dataset.type === "speak")
            .forEach((ex) => {
                const btn = ex.querySelector(".btn-speak");
                if (btn) {
                    btn.disabled = true;
                    btn.title =
                        "Reconhecimento de voz indisponível neste navegador";
                }
                const skipBtn = ex.querySelector("[data-skip]");
                if (skipBtn) skipBtn.hidden = true;
                const resultEl = ex.querySelector(".speak-result");
                if (!resultEl) return;
                resultEl.hidden = false;
                resultEl.className = "speak-result";
                resultEl.textContent =
                    "Este navegador não faz reconhecimento de voz — use o Chrome ou o Edge para " +
                    "praticar a fala. Este exercício não entra na nota da lição. ";
                const link = document.createElement("a");
                link.href = `${window.BASE || "/"}configuracoes`;
                link.textContent = "Ver o que cada navegador precisa";
                resultEl.appendChild(link);
            });
    }

    // --- 9. Ligar os botões ---
    function wireButtons() {
        document.querySelectorAll(".exercise").forEach((ex) => {
            const type = ex.dataset.type || "code";
            const runBtn = ex.querySelector("[data-run]");
            const solBtn = ex.querySelector("[data-solution]");
            const solution = ex
                .querySelector("[data-solution-code]")
                .textContent.trim();
            const exId = parseInt(ex.dataset.exerciseId, 10);

            if (runBtn) {
                runBtn.addEventListener("click", () => runExercise(ex));
            }

            if (solBtn) solBtn.addEventListener("click", () => {
                // Só pede confirmação se o aluno nunca tentou. Após erro, mostra direto.
                const hasAttempted = attempted.has(exId);
                const showSolution =
                    hasAttempted ||
                    confirm(
                        "Mostrar a solução? Tente resolver sozinho primeiro 🙂",
                    );
                if (showSolution) {
                    // Na fala, a frase já está na tela: ver a solução não muda nada.
                    if (type !== "speak") markSolutionSeen(exId);
                    refreshScorePanel();
                    if (boards.has(ex)) boards.get(ex).solve();
                    else if (type === "code" || type === "sql") {
                        editors.get(ex).setValue(solution);
                    } else if (type === "speak") {
                        const resultEl = ex.querySelector(".speak-result");
                        resultEl.hidden = false;
                        resultEl.className = "speak-result";
                        resultEl.textContent = `A pronúncia esperada é: "${solution}"`;
                    } else if (type === "quiz") {
                        ex.querySelectorAll(".quiz-option").forEach((b) => {
                            b.classList.remove("is-wrong");
                            b.classList.toggle(
                                "is-correct",
                                sameAnswer(b.textContent, solution),
                            );
                        });
                    } else {
                        const input = ex.querySelector(".text-input");
                        if (input) input.value = solution;
                        revealAnswerAudio(ex);
                    }
                    // Mostrar não é responder: a resposta à vista ainda não foi verificada.
                    const output = ex.querySelector("[data-output]");
                    if (output) output.hidden = true;
                    saveAnswers();
                }
            });

            const skipBtn = ex.querySelector("[data-skip]");
            if (skipBtn) skipBtn.addEventListener("click", () => skipExercise(ex));

            const input = ex.querySelector(".text-input");
            if (input) {
                input.addEventListener("keydown", (e) => {
                    // isComposing: Enter que só confirma um teclado de idioma.
                    if (e.key !== "Enter" || e.isComposing) return;
                    e.preventDefault();
                    runExercise(ex);
                });
            }

            // Guarda também o que foi escrito e ainda não verificado.
            const onEdit = () => {
                const output = ex.querySelector("[data-output]");
                if (output && !restoring) output.hidden = true;
                saveAnswers();
            };
            ex.addEventListener("input", onEdit);
            ex.querySelectorAll(".quiz-option, .kb-key").forEach((b) =>
                b.addEventListener("click", onEdit),
            );
            ex.querySelectorAll(".quiz-option").forEach((b) =>
                b.addEventListener("click", () => runExercise(ex)),
            );
            if (editors.has(ex)) editors.get(ex).on("change", saveAnswers);

            // Botões de TTS (áudio)
            const audioBtns = ex.querySelectorAll(".btn-audio");
            audioBtns.forEach((btn) => {
                btn.addEventListener("click", () => {
                    speak(
                        btn.dataset.audioText,
                        btn.dataset.audioLang || "en-US",
                        parseFloat(btn.dataset.speed || "1"),
                    );
                });
            });

            // Botão de STT (microfone)
            const speakBtn = ex.querySelector(".btn-speak");
            if (speakBtn) {
                speakBtn.addEventListener("click", () =>
                    startSpeakExercise(ex),
                );
            }
        });

        if (completeBtn) {
            completeBtn.addEventListener("click", async () => {
                if (completeBtn.classList.contains("is-done")) return;
                const missing = missingExercises();
                if (missing.length) {
                    goToExercise(missing[0]);
                    return;
                }
                const topicId = parseInt(completeBtn.dataset.topicId, 10);
                try {
                    await Progress.markDone(topicId, currentScore());
                    completeBtn.classList.add("is-done");
                    completeBtn.innerHTML =
                        '<i class="ph-duotone ph-check"></i> Concluído';
                    refreshSummary();
                } catch (e) {
                    alert("Não foi possível salvar o progresso.");
                }
            });
        }

        if (summary) {
            const on = (name, handler) =>
                summary
                    .querySelector(`[data-summary-${name}]`)
                    .addEventListener("click", handler);
            on("complete", () => completeBtn.click());
            on("redo", redoMissed);
            on("all", showAllExercises);
        }

        const restartBtn = document.getElementById("restart-btn");
        if (restartBtn) {
            restartBtn.addEventListener("click", () => {
                if (
                    !confirm(
                        "Apagar as respostas desta lição e começar de novo? Sua melhor nota salva continua.",
                    )
                )
                    return;
                try {
                    localStorage.removeItem(storageKey);
                } catch (e) {}
                location.reload();
            });
        }
    }

    // Ao reabrir um tópico já feito, mostra a nota guardada até o aluno responder
    // algo de novo — aí o painel passa a refletir a tentativa atual.
    function showSavedScore() {
        if (!scorePanel || gradedExercises().length === 0) return;
        const saved = scorePanel.dataset.savedScore;
        if (saved === "") return;
        paintScore(
            Number(saved).toFixed(1).replace(".", ","),
            "Sua melhor nota",
            Number(saved) === 10,
        );
    }

    // --- Inicialização ---
    function start() {
        renderMarkdown();
        setupEditors();
        setupQuizzes();
        setupBoards();
        setupCyrillicKeyboards();
        markUnsupportedSpeak();
        wireButtons();
        refreshCompleteButton();
        showSavedScore();
        if (storageKey) restoreAnswers();
        setupDeck();
        document.querySelectorAll("button[data-view]").forEach((b) =>
            b.addEventListener("click", () => setView(b.dataset.view)),
        );
        setView("licao");
        if (codeExercisesCount > 0) ensurePyodide();
    }
    // Na revisão este arquivo entra depois de a página já ter carregado.
    if (document.readyState === "loading")
        document.addEventListener("DOMContentLoaded", start);
    else start();
})();
