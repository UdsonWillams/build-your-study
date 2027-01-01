# 🚀 Estudaí

Um app **local** para estudar do seu jeito, com lições interativas no navegador. Você lê
uma lição curta, resolve um exercício (código, SQL, quiz, digitação, áudio ou fala) **no
próprio navegador**, e o app corrige na hora. O progresso fica salvo num banco SQLite
local — sem servidor externo, sem assinatura, sem conta.

O que começou como um treino de Python virou uma plataforma multi-curso: hoje o
Estudaí tem **6 trilhas completas**, cobrindo programação, banco de dados,
fundamentos de ciência da computação, dois idiomas e xadrez.

**Use agora, sem instalar nada:** <https://udsonwillams.github.io/estudai/>

## Cursos disponíveis

| Curso                                              | Categoria      | Nível                      |
| -------------------------------------------------- | -------------- | -------------------------- |
| 🐍 **Python do Zero**                              | Programação    | Iniciante                  |
| 🛢️ **SQL & Banco de Dados**                        | Banco de Dados | Iniciante ao Intermediário |
| 🧠 **Lógica de Programação & Estruturas de Dados** | Lógica         | Iniciante ao Avançado      |
| 🇬🇧 **Inglês do Zero**                              | Idiomas        | A1 a C1                    |
| 🇷🇺 **Russo do Zero**                               | Idiomas        | A1 a C1                    |
| ♞ **Xadrez do Zero**                               | Jogos          | Iniciante ao Intermediário |

Cada curso é dividido em **Níveis → Módulos → Lições**, com progresso salvo por
tópico e navegação sequencial (anterior/próximo).

Cada lição é uma aula com um caminho só: primeiro a **leitura**, que dá o conceito e o
contexto, e depois os **exercícios**. Respondidos os exercícios, a aula está feita.

## Versões

| Versão     | O que trouxe |
| ---------- | ------------ |
| **v4.5.0** | No computador, a lição virou um caminho só: a aula no meio da tela e, no fim dela, os exercícios. Caixas mais claras e capa original do YouTube nos vídeos |
| **v4.4.0** | Xadrez, Python, Lógica, SQL e o resto do inglês no mesmo molde da v4.3.0: todas as lições dos seis cursos seguem agora a mesma ordem |
| **v4.3.0** | Lições de russo e inglês (as 257 da v4.2.0) reorganizadas no mesmo molde: primeiro o que é o assunto, depois cada parte explicada antes dos exemplos. Caixa "Atenção" com cor mais suave |
| **v4.2.0** | Explicações de russo e inglês reescritas em linguagem simples, sem supor que a pessoa conhece termos de gramática. Exercícios que recusavam resposta certa foram corrigidos |
| **v4.1.0** | Vídeos também em inglês e russo: agora todo módulo de todo curso tem o seu. Os que são falados em inglês levam a bandeira |
| **v4.0.0** | Um vídeo do YouTube por módulo em xadrez, Python, SQL e lógica, como complemento da lição. Só carrega quando a pessoa toca |
| **v3.0.0** | Curso de xadrez com tabuleiro interativo: 9 módulos, das regras às combinações, mais dois de extras com 24 partidas marcantes. Lições de todos os cursos com título e partes em blocos separados |
| **v2.1.0** | Na fala, o exemplo vem antes de gravar e não toca durante a gravação; o teclado russo não abre mais o do celular; aviso de atualização novo |
| **v2.0.0** | Visual novo, cores por curso, exercícios em cartas e letra mais legível |
| **v1.0.0** | Cinco cursos, notas e medalhas, revisão do que errou, meta diária, site no GitHub Pages e instalação no celular |

### O que vem por aí

Planos, sem data e sujeitos a mudança:

- **v5: cursos de todo mundo.** Qualquer pessoa poderá criar um curso, de programação a
  receitas, com o nome de quem criou e um contato, se quiser. Virá com um passo a passo para
  contribuir com este repositório.

## Como os exercícios rodam (sem servidor)

Tudo roda **dentro do navegador**, via WebAssembly — o servidor só serve HTML/JSON, não
executa nada dos alunos:

| Tipo    | Como funciona                                                                                                                                                                                                                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `code`  | Código Python real, executado via [Pyodide](https://pyodide.org/) (Python compilado para WASM). O `test_code` roda `assert`s contra o código do aluno.                                                                                                                                                              |
| `sql`   | Consulta SQL real, executada via [sql.js](https://sql.js.org/) (SQLite compilado para WASM). O resultado da consulta do aluno é comparado com o de uma consulta de referência — não é comparação de texto. Suporta `SELECT` e também `INSERT`/`UPDATE`/`DELETE` (verificando o estado da tabela depois do comando). |
| `text`  | Resposta digitada, comparada de forma tolerante (sem diferenciar maiúsculas/pontuação; para russo, também aceita `е`/`ё` como equivalentes). Exercícios em russo mostram um **teclado cirílico virtual** clicável, e um botão 🔊 toca a pronúncia da resposta certa via TTS.                                        |
| `audio` | Toca uma frase por TTS (`speechSynthesis`, com opção de velocidade lenta) e o aluno transcreve o que ouviu.                                                                                                                                                                                                         |
| `speak` | O aluno fala em voz alta e o navegador transcreve via reconhecimento de voz (`SpeechRecognition`), comparando com a frase alvo. **Depende do navegador** — ver [Navegadores](#navegadores).                                                                                                                    |
| `quiz`  | Múltipla escolha, com feedback visual de certo/errado e destaque da opção correta. Cada alternativa tem um botão 🔊 próprio para ouvir a pronúncia daquela opção via TTS.                                                                                                                                            |
| `xadrez` | O aluno joga o lance no tabuleiro, tocando ou arrastando. As regras vêm do [chess.js](https://github.com/jhlywa/chess.js); em exercícios de mate, qualquer lance final que dê mate vale. |
| `casas` | O aluno toca nas casas pedidas do tabuleiro (para onde a peça vai, qual peão é fraco). |

Cada página de tópico só carrega os motores (Pyodide/sql.js/chess.js) que aquele tópico
realmente usa — um tópico só de quiz, por exemplo, não baixa nem o Python nem o SQL.

## Nota do tópico (0 a 10)

Todo tópico com exercícios recebe uma nota: **cada exercício vale 1 ponto quando fica
correto**, e a nota é `acertos / total × 10`. Errar não tira ponto — dá para rever a
lição e tentar de novo quantas vezes quiser. Quem abre **Ver solução** antes de acertar só
ganha o ponto refazendo o exercício.

- A nota aparece num painel acima dos exercícios.
- O servidor guarda só a **melhor nota** já obtida: refazer um tópico nunca piora o que
  você já tinha.
- Num tópico já concluído, cada acerto que supera a melhor nota é salvo na hora — não
  precisa refazer o tópico inteiro nem clicar em nada.
- Um exercício só entra na conta depois de **respondido**: clicar em "Verificar" com o
  campo vazio, ou tentar gravar a fala e o microfone falhar, não vale zero.
- Na página do curso, cada lição avaliada mostra sua medalha, e o cabeçalho traz a média
  das lições avaliadas.
- Cada lição avaliada rende uma medalha pela melhor nota: **ouro** com 10, **prata** de 9 a
  9,9 e **bronze** de 6 a 8,9. Concluir todas as lições de um nível rende o badge do nível,
  na cor da média. As faixas ficam em `web/static/js/medalhas.js`.

- Ver a solução, ou errar um quiz (que destaca a certa), tira o ponto daquele exercício até
  ele ser refeito em "Refazer o que errei".

Tópicos só de leitura (sem exercícios) não têm nota — só o "Marcar como lido".

## Revisão e meta diária

- Todo exercício errado entra na revisão, de qualquer curso. Ele volta em 1 dia e, a cada
  acerto, em 3, 7 e 15 dias; depois sai da lista. Errar de novo recomeça a contagem.
- A página inicial mostra quantos exercícios estão na hora de revisar, a meta do dia
  (escolhida em Configurações) e os dias seguidos com pelo menos um acerto.
- Isso fica no navegador, como as respostas, e vai junto em "Exportar progresso". O código
  está em `web/static/js/estudo.js` e `web/static/js/revisar.js`.

## Progresso e Lixeira

O progresso é salvo por tópico (via SQLite) e sobrevive a reinícios do app e a
atualizações de conteúdo. Cursos podem ser **desativados** (somem do catálogo, mas nada é
apagado) e reativados a qualquer momento pela **Lixeira** (`/lixeira`); só é possível
excluir um curso **definitivamente** depois de desativado — e mesmo assim, se o arquivo
`.json` do curso ainda existir em `app/content/`, a exclusão é lembrada (não volta sozinha
num próximo restart).

## Como rodar

Requer **Python 3.10+**.

```bash
# 1. (opcional) crie um ambiente virtual
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

# 2. instale as dependências
pip install -r requirements.txt

# 3. rode o app
uvicorn app.main:app --reload
```

Abra <http://localhost:8000> no navegador.

### Levar o progresso para outro lugar

Em **Configurações → Seu progresso** dá para exportar as lições concluídas, as notas e as
respostas num arquivo `.json`, e importar esse arquivo (ou o `study.db` de outra cópia do
app). Importar só acrescenta: nada concluído some, e fica sempre a maior nota.

### Navegadores

**Python, SQL e Lógica funcionam igual em qualquer navegador atual** — Pyodide, sql.js,
CodeMirror e o CSS são tudo WebAssembly/JS padrão, sem nada específico do Chrome.

A limitação está nos **cursos de idiomas**, e vem da Web Speech API, que os navegadores
implementam de forma bem diferente:

| Recurso                        | Chrome / Edge | Firefox                                       | Safari         |
| ------------------------------ | ------------- | --------------------------------------------- | -------------- |
| `code`, `sql`, `text`, `quiz`  | ✅            | ✅                                            | ✅             |
| Áudio/TTS (`audio`, botões 🔊) | ✅            | ⚠️ só com a voz do idioma instalada no sistema | ✅             |
| Exercícios `speak` (falar)     | ✅            | ⚠️ só no computador, versão 160 ou mais nova   | ⚠️ parcial      |

Quanto isso pesa: os exercícios `speak` são **7% do curso de inglês** e **16% do de
russo**. Todo o resto continua utilizável.

**O que o app faz quando o recurso não existe:**

- Sem reconhecimento de voz, os exercícios `speak` já abrem desabilitados, com o motivo
  explicado, e **saem do cálculo da nota** — um tópico de 10 exercícios vira um tópico de
  8, e dá para tirar 10,0 normalmente. Ninguém é penalizado pelo navegador que usa.
- Sem voz do idioma instalada, o app **avisa e não toca o áudio**, em vez de ler a frase
  em inglês/russo com a voz padrão em português. O Chrome não passa por isso porque traz
  vozes próprias; o Firefox só usa as vozes do sistema operacional.

A página **Configurações** do app mostra o que o seu navegador oferece para cada idioma e
testa a voz e o microfone na hora.

**Instalar a voz do idioma (Windows):** Configurações → Hora e idioma → Idioma e região →
adicione o idioma → Opções → Fala. Depois reinicie o navegador.

Para conferir quais vozes o seu navegador enxerga, abra o console (F12) e rode:

```js
speechSynthesis.getVoices().map((v) => v.lang + " — " + v.name);
```

> Na primeira vez que abrir um tópico com exercício de código/SQL, o Pyodide/sql.js são
> baixados (alguns segundos). Depois fica rápido, graças ao cache do navegador.

## Versão para o GitHub Pages

O app também pode virar um site estático, com os mesmos cursos e telas e sem servidor:

```bash
python tools/build_site.py                     # cria a pasta site/
python -m http.server 8080 --directory site    # teste em http://localhost:8080
```

O site é gerado a partir deste mesmo código, então não há nada para manter em dobro: mudou
um curso ou uma tela, é só rodar o comando de novo. A pasta `site/` não é versionada e o
`study.db` não entra nela. No site, o progresso de cada pessoa fica no navegador dela, e
não existem Lixeira nem "Desativar curso".

O site também instala como aplicativo no celular e funciona sem internet:

- `tools/build_site.py` gera o manifesto, o `pacote.json` (todas as páginas em um arquivo) e o
  `sw.js`, a partir de `web/pwa/sw.js`. Editor, SQL, fontes e ícones são guardados na
  instalação; o Python, na primeira lição de Python aberta com internet.
- Quando uma versão nova é publicada, quem já usa vê um aviso, fora das lições, e escolhe
  quando atualizar. O progresso não muda. A parte da tela está em `web/static/js/app.js`.

A publicação é manual: o conteúdo de `site/` vai para a branch `gh-pages`, que o GitHub Pages
serve. Enviar mudanças à `main` não atualiza o site.

## Estrutura do projeto

```
.
├─ app/
│  ├─ main.py            # FastAPI: páginas (catálogo, curso, tópico, lixeira) + API de progresso
│  ├─ database.py        # engine/sessão SQLAlchemy (SQLite)
│  ├─ models.py          # models ORM: Roadmap, Module, Topic, Exercise, Progress, DeletedRoadmap
│  ├─ schemas.py         # modelos Pydantic da API de progresso
│  ├─ seed.py            # carrega o conteúdo dos JSONs no banco (idempotente) + valida exercícios
│  └─ content/
│     ├─ python-do-zero.json
│     ├─ sql-do-zero.json
│     ├─ logica-de-programacao.json
│     ├─ ingles-do-zero.json
│     ├─ russo-do-zero/          # um .md por tópico (ver COMO-EDITAR.md); vale no lugar do .json
│     ├─ xadrez-do-zero/         # também um .md por tópico
│     └─ russo-do-zero.json      # formato antigo, guardado para poder voltar
├─ web/
│  ├─ templates/         # uma por página: catálogo, curso, lição, configurações, lixeira
│  └─ static/
│     ├─ css/           # broadsheet.css (design system) + style.css (telas do app)
│     └─ js/            # runner.js (exercícios e nota), voz.js (vozes), progress.js (API),
│                        #   site.js (progresso no navegador), dados.js (exportar/importar)
├─ tools/                # geradores dos cursos grandes, roadmaps e build_site.py (site estático)
├─ web-antigo/           # front-end da primeira versão, mantido só como referência
├─ requirements.txt
└─ study.db              # banco SQLite (gerado automaticamente, não versionado)
```

## Como adicionar novas aulas / cursos

Todo o conteúdo vive em `app/content/*.json`. Cursos pequenos (SQL, Lógica) são editados
direto no `.json`; os grandes (Python, Inglês, Russo) são **gerados** por scripts em
`tools/`, porque editar milhares de linhas de JSON escapado à mão quebra fácil:

```bash
python tools/build_python.py    # reescreve app/content/python-do-zero.json
python tools/build_ingles.py    # reescreve app/content/ingles-do-zero.json
python tools/build_russo.py     # reescreve app/content/russo-do-zero.json
```

`build_python.py` e `build_ingles.py` são incrementais: carregam o JSON atual como base e
só mexem nos módulos da fase em andamento, preservando os slugs (e o progresso) do que já
existe. Os planos de expansão de cada curso estão em `tools/PYTHON_ROADMAP.md`,
`tools/ENGLISH_ROADMAP.md` e `tools/RUSSIAN_ROADMAP.md`. Detalhes em
[`tools/README.md`](tools/README.md).

Para criar um curso novo do zero, adicione um arquivo `.json` em `app/content/` seguindo
o formato:

```jsonc
{
  "slug": "meu-curso", // identificador único (sem espaços)
  "title": "Meu Curso",
  "description": "...",
  "category": "Geral", // agrupa cursos no filtro do catálogo
  "icon": "📚", // emoji do card
  "level": "Iniciante",
  "position": 5, // ordem entre os cursos no catálogo
  "modules": [
    {
      "slug": "modulo-1",
      "title": "Módulo 1 — ...",
      "summary": "...",
      "position": 0,
      "topics": [
        {
          "slug": "topico-1",
          "title": "Tópico 1",
          "position": 0,
          "lesson_md": "# Markdown da lição...",
          "setup_sql": "", // só para exercícios do tipo sql (ver abaixo)
          "exercises": [
            {
              "position": 0,
              "type": "code", // code (padrão) | sql | text | audio | speak | quiz
              "prompt": "Enunciado em markdown.",
              "starter_code": "# código inicial\n",
              "test_code": "assert resultado == 42, 'mensagem de erro'",
              "solution": "resultado = 42",
              "accept": ["outra resposta certa"], // opcional, só em text e audio
            },
          ],
        },
      ],
    },
  ],
}
```

Os cursos de russo e de xadrez usam o formato novo: uma pasta com um arquivo Markdown por
tópico. Nele, cada outra resposta certa vai em uma linha `Aceita:` logo depois de `R:`.
Para corrigir ou criar um curso assim, siga [`app/content/COMO-EDITAR.md`](app/content/COMO-EDITAR.md).

Depois é só reiniciar o app. O conteúdo é recarregado a cada inicialização, e o
**progresso e o estado ativo/desativado de cada curso são preservados** (religados pelos
`slug`).

> **Só adicione cursos de quem você confia.** Ao iniciar, o app executa no seu computador o
> código dos exercícios `code` para validar o conteúdo, e o texto das lições pode conter HTML.

### Níveis do curso

O campo opcional `"level"` de cada módulo (`nivel:` no `_modulo.md`) agrupa módulos
seguidos: `"A1 — Iniciante"` vira o nível **A1**, com o nome ao lado. Use exatamente o mesmo
texto em todos os módulos do grupo. Curso sem esse campo mostra os módulos sem níveis.

### Slugs precisam ser únicos entre TODOS os cursos

`slug` de módulo e de tópico são identificadores globais (usados nas URLs `/topic/{slug}`
e como chave para religar progresso) — não podem se repetir entre arquivos `.json`
diferentes. Antes de adicionar conteúdo novo, vale rodar uma checagem rápida:

```python
import json, glob
slugs = {}
for path in glob.glob("app/content/*.json"):
    d = json.load(open(path, encoding="utf-8"))
    for m in d.get("modules", []):
        slugs.setdefault(m["slug"], []).append(path)
        for t in m.get("topics", []):
            slugs.setdefault(t["slug"], []).append(path)
print({k: v for k, v in slugs.items() if len(v) > 1} or "sem colisões")
```

### Campos por tipo de exercício

| Campo                       | `code`                    | `sql`                                                                                                                              | `text` / `audio`                                   | `speak`             | `quiz`                                           |
| --------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------- | ------------------------------------------------ |
| `prompt`                    | ✅                        | ✅                                                                                                                                 | ✅                                                 | ✅                  | ✅                                               |
| `starter_code`              | ✅                        | opcional                                                                                                                           | —                                                  | —                   | —                                                |
| `test_code`                 | ✅ (asserts)              | —                                                                                                                                  | —                                                  | —                   | —                                                |
| `solution`                  | ✅ (código de referência) | ✅ (query/comando de referência)                                                                                                   | ✅ (resposta esperada)                             | ✅ (frase esperada) | ✅ (texto da opção correta)                      |
| `audio_text`                | —                         | —                                                                                                                                  | só `audio` (frase que o TTS lê)                    | ✅ (frase a falar)  | —                                                |
| `audio_lang`                | —                         | —                                                                                                                                  | ✅ (voz do 🔊)                                     | ✅                  | ✅ (voz do 🔊 de cada alternativa)               |
| `options`                   | —                         | metadados opcionais: `{"order_matters": true}`, `{"verify_query": "SELECT ..."}`, `{"setup_sql": "..."}` (sobrescreve o do tópico) | —                                                  | —                   | ✅ lista de alternativas, ex.: `["A", "B", "C"]` |

Exercícios `sql` usam `Topic.setup_sql` (DDL/DML compartilhado pelos exercícios daquele
tópico) — a consulta do aluno roda contra esse schema e o resultado é comparado ao da
`solution`, ignorando a ordem das linhas por padrão (ative `order_matters` quando a ordem
importar). Para `INSERT`/`UPDATE`/`DELETE`, defina `verify_query` em `options`: o app roda
o comando do aluno, depois a `verify_query`, e compara o estado resultante da tabela.

### Validação automática de conteúdo

Ao carregar os JSONs, o `seed()` **executa de verdade** cada exercício `code` (Python,
via `exec`) e `sql` (SQLite em memória) contra sua própria `solution`/`test_code` —
bugs de autoria (assert errado, SQL quebrado) derrubam o carregamento com uma mensagem
apontando o tópico e a posição do exercício, em vez de chegar até o aluno.

## Tecnologias

FastAPI · Uvicorn · SQLAlchemy · Jinja2 · SQLite · Pyodide · sql.js · chess.js · CodeMirror · Web Speech API (TTS/STT)

## Inspiração de conteúdo

- [gto76/python-cheatsheet](https://github.com/gto76/python-cheatsheet) (referência — licença CC BY-NC-SA)
- [TheAlgorithms/Python](https://github.com/TheAlgorithms/Python) (referência de algoritmos — licença MIT)

## Nome

O projeto se chama **Estudaí** desde 31/12/2026. O registro está em [NOME.md](NOME.md).
