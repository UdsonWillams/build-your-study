// Vídeo da lição: a capa vira o player do YouTube no primeiro toque.
(() => {
    const cover = document.querySelector("[data-video]");
    if (!cover) return;
    const offline = document.querySelector(".video-offline");
    let player = null;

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

    // No celular os exercícios escondem a lição: o vídeo não segue tocando por trás.
    document.querySelectorAll('[data-view="exercicios"]').forEach((button) =>
        button.addEventListener("click", () => {
            if (player?.offsetParent) return; // tela larga: continua à vista
            player?.contentWindow.postMessage(
                JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
                "https://www.youtube-nocookie.com",
            );
        }),
    );
})();
