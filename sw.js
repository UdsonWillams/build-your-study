// Faz o site funcionar sem internet. tools/build_site.py copia este arquivo para a
// raiz do site, trocando os três valores abaixo.
const VERSION = "747ac3e1";
const FILES = ["static/estudai.webmanifest", "static/icons/192.png", "static/icons/512.png", "static/icons/apple-180.png", "static/icons/maskable-512.png"]; // ícones e manifesto
const CDN = ["https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.2/src/duotone/Phosphor-Duotone.woff2", "https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.2/src/duotone/style.css", "https://cdn.jsdelivr.net/npm/codemirror@5.65.16/lib/codemirror.css", "https://cdn.jsdelivr.net/npm/codemirror@5.65.16/lib/codemirror.js", "https://cdn.jsdelivr.net/npm/codemirror@5.65.16/mode/python/python.js", "https://cdn.jsdelivr.net/npm/codemirror@5.65.16/mode/sql/sql.js", "https://cdn.jsdelivr.net/npm/codemirror@5.65.16/theme/material-darker.css", "https://cdn.jsdelivr.net/npm/marked@4.3.0/marked.min.js", "https://cdn.jsdelivr.net/npm/sql.js@1.14.1/dist/sql-wasm.js", "https://cdn.jsdelivr.net/npm/sql.js@1.14.1/dist/sql-wasm.wasm", "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js", "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap", "https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,wght@0,400;0,600;1,400&display=swap"]; // editor, SQL, fontes e ícones, que vêm de outros sites

const PAGES = `estudai-paginas-${VERSION}`;
const TOOLS = "estudai-ferramentas-1"; // endereços com versão: servem entre atualizações
const TOOL_HOSTS = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
const TYPES = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  svg: "image/svg+xml",
};
const at = (path) => new URL(path, self.registration.scope).href;

// Todas as páginas chegam em um arquivo só: um download no lugar de centenas.
async function savePages() {
  const res = await fetch(at(`pacote.json?v=${VERSION}`), { cache: "no-cache" });
  if (!res.ok) throw new Error("pacote indisponível");
  const { version, files } = await res.json();
  // Logo depois de publicar, o servidor pode misturar as duas versões.
  if (version !== VERSION) throw new Error("pacote de outra versão");
  const cache = await caches.open(PAGES);
  const entries = Object.entries(files);
  while (entries.length)
    await Promise.all(
      entries.splice(0, 40).map(([path, text]) =>
        cache.put(
          at(path.replace(/(^|\/)index\.html$/, "$1")),
          new Response(text, { headers: { "Content-Type": TYPES[path.split(".").pop()] } }),
        ),
      ),
    );
  await cache.addAll(FILES.map(at));
}

async function saveTool(url) {
  const cache = await caches.open(TOOLS);
  const saved = await cache.match(url);
  const res = saved || (await fetch(url, { mode: "cors", credentials: "omit" }));
  if (!res.ok) throw new Error(url);
  if (!saved) await cache.put(url, res.clone());
  if (!url.includes("fonts.googleapis.com")) return;
  // As letras ficam em outros arquivos, indicados na folha de estilo das fontes.
  const css = await res.text();
  const fonts = [...css.matchAll(/\/\* (?:latin|cyrillic) \*\/[^}]*?url\(([^)]+)\)/g)];
  await Promise.all(fonts.map(([, font]) => saveTool(font)));
}

self.addEventListener("install", (e) => {
  // Sem uma ferramenta dá para estudar quase tudo, então ela não impede a instalação.
  e.waitUntil(Promise.all([savePages(), Promise.allSettled(CDN.map(saveTool))]));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter(
        (k) => k.startsWith("estudai-paginas-") && k !== PAGES,
      );
      await Promise.all(old.map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

// A versão nova só entra quando a pessoa toca em "Atualizar" ou fecha o app.
self.addEventListener("message", (e) => {
  if (e.data === "atualizar") self.skipWaiting();
});

async function page(request) {
  const url = new URL(request.url);
  // Como o servidor: sem a barra no fim, os endereços relativos da página quebrariam.
  if (request.mode === "navigate" && !/\/$|\.\w+$/.test(url.pathname)) {
    url.pathname += "/";
    return Response.redirect(url.href, 301);
  }
  const cache = await caches.open(PAGES);
  return (await cache.match(url.origin + url.pathname)) || fetch(request);
}

// Guarda na primeira vez o que não veio na instalação, como o Python.
async function tool(request) {
  const cache = await caches.open(TOOLS);
  const saved = await cache.match(request.url, { ignoreVary: true });
  if (saved) return saved;
  const res = await fetch(request);
  if (res.ok) {
    const copy = res.clone();
    cache.put(request.url, copy).catch(() => {}); // celular sem espaço: segue sem guardar
  }
  return res;
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.href.startsWith(self.registration.scope)) e.respondWith(page(e.request));
  else if (TOOL_HOSTS.includes(url.hostname)) e.respondWith(tool(e.request));
});
