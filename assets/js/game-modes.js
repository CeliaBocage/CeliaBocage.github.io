// Page 404 : bascule entre le mode enfant (pêche) et le mode adulte (tir)
(function () {
    const KEY = 'duck-game-mode';
    const buttons = document.querySelectorAll('.game-modes button');

    function show(mode) {
        buttons.forEach(function (b) {
            b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false');
        });
        document.querySelectorAll('[data-game]').forEach(function (el) {
            el.hidden = el.dataset.game !== mode;
        });
        try {
            localStorage.setItem(KEY, mode);
        } catch (e) {
            // stockage indisponible
        }
    }

    buttons.forEach(function (b) {
        b.addEventListener('click', function () {
            show(b.dataset.mode);
        });
    });

    // Agrandir : plein écran si possible, sinon le jeu occupe toute la fenêtre
    function setBig(game, big) {
        game.classList.toggle('is-big', big);
        const btn = game.querySelector('.game-zoom');
        btn.textContent = big ? 'Réduire' : 'Agrandir';
        btn.setAttribute('aria-label', big ? 'Réduire le jeu' : 'Agrandir le jeu');
        document.body.style.overflow = big ? 'hidden' : '';
    }

    document.querySelectorAll('.game').forEach(function (game) {
        game.querySelector('.game-zoom').addEventListener('click', function () {
            const big = game.classList.contains('is-big');
            if (big) {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                } else {
                    setBig(game, false);
                }
                return;
            }
            setBig(game, true);
            if (game.requestFullscreen) {
                game.requestFullscreen().catch(function () {
                    // refusé (iPhone…) : on garde la version fenêtre
                });
            }
        });
    });

    document.addEventListener('fullscreenchange', function () {
        if (document.fullscreenElement) return;
        document.querySelectorAll('.game.is-big').forEach(function (game) {
            setBig(game, false);
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || document.fullscreenElement) return;
        document.querySelectorAll('.game.is-big').forEach(function (game) {
            setBig(game, false);
        });
    });

    let saved = null;
    try {
        saved = localStorage.getItem(KEY);
    } catch (e) {
        // stockage indisponible
    }
    show(saved === 'adult' ? 'adult' : 'kid');
})();
