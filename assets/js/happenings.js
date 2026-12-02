// ===== Happenings =====
// - Taper "pain" hors d'un champ : pluie de tartines, les canards viennent manger.
//   Trop de canards à la fois et la page penche.
// - Rester inactif un moment : fausse mise à jour (une fois par session).
// Chargé avant vim.js : la touche qui ferme la mise à jour ne doit pas
// déclencher un raccourci.
(function () {
    const DUCK_SRC = new URL('../Images/duck.svg', document.currentScript.src).href;
    const FIELDS = 'input, textarea, select, [contenteditable="true"]';

    const BREAD_WORD = 'pain';
    const SLICES = 8;
    const BREAD_DURATION = 12000;
    const TILT_DUCKS = 12; // au-delà, la page penche

    const IDLE_DELAY = 90000;
    const UPDATE_STEP = 700;
    const UPDATE_KEY = 'ducks-updated';

    let typed = '';
    let idleTimer = 0;
    let update = null;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    // ----- Pluie de pain -----

    function weigh() {
        const ducks = document.querySelectorAll('.bread-duck').length;
        document.body.classList.toggle('is-weighed-down', ducks > TILT_DUCKS);
    }

    function sendDuck(layer, slice, x, delay) {
        const duck = element('img', 'bread-duck');
        duck.src = DUCK_SRC;
        duck.alt = '';
        const fromLeft = x < 50;
        duck.classList.toggle('is-flipped', !fromLeft);
        duck.style.left = fromLeft ? '-12%' : '108%';
        layer.appendChild(duck);
        setTimeout(() => { duck.style.left = `${x}%`; }, delay);
        setTimeout(() => slice.classList.add('is-eaten'), delay + 2600);
    }

    function rainBread() {
        // Hors de <body>, pour rester droit quand la page penche.
        const layer = element('div', 'bread-layer');
        layer.setAttribute('aria-hidden', 'true');
        document.documentElement.appendChild(layer);
        for (let i = 0; i < SLICES; i++) {
            const x = 3 + (i + Math.random() * 0.6) * (90 / SLICES);
            const slice = element('span', 'bread-slice', '🍞');
            slice.style.left = `${x}%`;
            slice.style.animationDelay = `${Math.random()}s`;
            layer.appendChild(slice);
            sendDuck(layer, slice, x, 1800 + Math.random() * 1500);
        }
        weigh();
        setTimeout(() => {
            layer.remove();
            weigh();
        }, BREAD_DURATION);
    }

    // ----- Fausse mise à jour -----

    function alreadyUpdated() {
        try {
            return sessionStorage.getItem(UPDATE_KEY) === '1';
        } catch {
            return false;
        }
    }

    function rememberUpdate() {
        try {
            sessionStorage.setItem(UPDATE_KEY, '1');
        } catch {
            // Stockage indisponible : la blague pourra revenir.
        }
    }

    function closeUpdate() {
        clearInterval(update.timer);
        update.screen.remove();
        update = null;
    }

    function showUpdate() {
        if (update || alreadyUpdated() || document.hidden) return;
        if (document.documentElement.hasAttribute('data-cursed')) return;
        rememberUpdate();
        const screen = element('div', 'fake-update');
        screen.setAttribute('role', 'alertdialog');
        screen.setAttribute('aria-label', 'Fausse mise à jour : cliquer ou appuyer sur une touche pour fermer');
        const progress = element('p', '', 'Installation des plumes : 0 %');
        screen.append(element('div', 'fake-update-spinner'), progress,
            element('p', '', 'N’éteignez pas votre canard.'),
            element('small', '', '(C’est une blague : cliquez ou appuyez sur une touche.)'));
        screen.addEventListener('click', closeUpdate);
        document.documentElement.appendChild(screen);

        let percent = 0;
        const timer = setInterval(() => {
            percent += 1 + Math.floor(Math.random() * 4);
            if (percent < 99) {
                progress.textContent = `Installation des plumes : ${percent} %`;
                return;
            }
            progress.textContent = 'Échec : trop de plumes. Annulation des modifications…';
            clearInterval(timer);
        }, UPDATE_STEP);
        update = { screen, timer };
    }

    function wait() {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(showUpdate, IDLE_DELAY);
    }

    // ----- Écouteurs -----

    function onKey(event) {
        wait();
        if (update) {
            event.preventDefault();
            event.stopImmediatePropagation();
            closeUpdate();
            return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
        if (event.target.closest && event.target.closest(FIELDS)) return;
        typed = (typed + event.key.toLowerCase()).slice(-BREAD_WORD.length);
        if (typed !== BREAD_WORD) return;
        typed = '';
        rainBread();
    }

    window.addEventListener('keydown', onKey, true);
    ['mousemove', 'pointerdown', 'wheel', 'scroll', 'touchstart'].forEach((type) => {
        window.addEventListener(type, wait, { passive: true });
    });
    document.addEventListener('visibilitychange', wait);
    wait();
}());
