// Vídeo da lição: a capa vira o player do YouTube no primeiro toque.
(() => {
    const cover = document.querySelector("[data-video]");
    if (!cover) return;
    const offline = document.querySelector(".video-offline");
    let player = null;

    // A capa original vem do YouTube. Sem internet fica o fundo na cor do curso.
    const image = new Image();
    const sizes = ["maxresdefault", "hqdefault"]; // nem todo vídeo tem a maior
    const nextSize = () => {
        const size = sizes.shift();
        if (size) image.src = `https://i.ytimg.com/vi/${cover.dataset.video}/${size}.jpg`;
        else image.remove();
    };
    image.alt = "";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", nextSize);
    // Quando o tamanho não existe, o YouTube responde com uma imagem cinza de 120 px.
    image.addEventListener("load", () => {
        if (image.naturalWidth <= 120) nextSize();
        else cover.prepend(image);
    });
    nextSize();

    cover.addEventListener("click", () => {
        offline.hidden = navigator.onLine;
        if (!navigator.onLine) return;
        player = document.createElement("iframe");
        player.className = "video-player";
        player.title = document.querySelector(".video-title").textContent;
        player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        player.allowFullscreen = true;
        player.referrerPolicy = "strict-origin-when-cross-origin"; // o YouTube exige saber a origem
        player.src = `https://www.youtube-nocookie.com/embed/${cover.dataset.video}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`;
        cover.replaceWith(player);
        player.focus();
    });

    // Os exercícios escondem a lição: o vídeo não segue tocando por trás.
    document.querySelectorAll('[data-view="exercicios"]').forEach((button) =>
        button.addEventListener("click", () => {
            if (player?.offsetParent) return;
            player?.contentWindow.postMessage(
                JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
                "https://www.youtube-nocookie.com",
            );
        }),
    );
})();
