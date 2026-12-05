// ===== Navigation au clavier façon Vim =====
// "?" affiche l'aide. Les touches sont ignorées pendant la saisie dans un champ.
(function () {
    const LINE = 60;
    const SEQUENCE_DELAY = 800;
    const HINT_KEYS = 'asdfjklgh';
    const PAGES = ['/', '/navigation/cv', '/navigation/formations', '/navigation/experiences',
        '/navigation/projets', '/navigation/vie-associative', '/navigation/passions',
        '/navigation/posts'];
    const FIELDS = 'input, textarea, select, [contenteditable="true"]';
    const CLICKABLE = 'a[href], button:not(.hidden-duck), input:not([type="hidden"]), textarea, select, summary';
    const HELP = [
        ['j / k', 'descendre / monter'],
        ['h / l', 'aller à gauche / à droite'],
        ['d / u', 'demi-page (aussi Ctrl+d / Ctrl+u)'],
        ['gg / G', 'haut / bas de la page'],
        ['gt / gT', 'page suivante / précédente du menu'],
        ['H / L', 'reculer / avancer dans l\'historique'],
        ['f', 'suivre un lien : taper les lettres affichées'],
        ['/', 'chercher, puis Entrée'],
        ['n / N', 'résultat suivant / précédent'],
        ['Échap', 'fermer, annuler, quitter un champ'],
        ['?', 'afficher cette aide'],
    ];

    // Piques polies pour qui touche aux flèches.
    const SCOLDINGS = [
        'Des flèches ? Avec tout le respect que je vous dois : quelle audace.',
        'Sauf votre respect, j / k existent depuis 1976.',
        'Permettez-moi de vous traiter, très cordialement, de touriste du clavier.',
        'Cher·e utilisateur·ice de flèches, mes canards sont consternés.',
        'Vous êtes sans doute formidable, mais pas au clavier. Essayez hjkl.',
        'Je ne dirai pas que c\'est un crime. Je le pense très poliment.',
        'Votre main droite a fait tout ce voyage pour ça ? Mes condoléances.',
    ];
    const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    const SCOLDING_DURATION = 4000;

    let scolding = 0;
    let lastScolding = 0;
    let statusTimer = 0;
    let pending = '';
    let pendingTimer = 0;
    let hints = null;
    let typedHint = '';
    let help = null;
    let searchBar = null;
    let matches = [];
    let current = 0;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function scrollBy(x, y) {
        // "instant" : le défilement doux de la page saccade quand la touche est maintenue.
        window.scrollBy({ left: x, top: y, behavior: 'instant' });
    }

    function scrollToY(y) {
        window.scrollTo({ top: y, behavior: 'instant' });
    }

    function changePage(step) {
        // Les pages anglaises (/en/…) suivent le même ordre.
        let path = window.location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/')
            .replace(/^\/en(?=\/|$)/, '') || '/';
        if (path === '/navigation/cv-mobile') path = '/navigation/cv';
        if (path === '/navigation/fiche') {
            path = `/navigation/${new URLSearchParams(window.location.search).get('page')}`;
        }
        const index = Math.max(0, PAGES.indexOf(path));
        const target = PAGES[(index + step + PAGES.length) % PAGES.length];
        window.location.href = window.localPath ? window.localPath(target) : target;
    }

    // ----- Liens étiquetés (f) -----

    function isOnScreen(node) {
        const rect = node.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0
            && rect.top < window.innerHeight && rect.left < window.innerWidth
            && getComputedStyle(node).visibility !== 'hidden';
    }

    // Toutes les étiquettes ont la même longueur : aucune n'est le début d'une autre.
    function labels(count) {
        let list = [''];
        while (list.length < count || list[0] === '') {
            list = list.flatMap((start) => [...HINT_KEYS].map((key) => start + key));
        }
        return list.slice(0, count);
    }

    function showHints() {
        const targets = [...document.querySelectorAll(CLICKABLE)].filter(isOnScreen);
        if (!targets.length) return;
        const names = labels(targets.length);
        hints = targets.map((target, i) => {
            const rect = target.getBoundingClientRect();
            const tag = element('span', 'vim-hint', names[i]);
            // Décalée vers le coin pour laisser lire le libellé du lien.
            tag.style.left = `${Math.max(0, rect.left - 14)}px`;
            tag.style.top = `${Math.max(0, rect.top - 8)}px`;
            document.body.appendChild(tag);
            return { target, tag, name: names[i] };
        });
        typedHint = '';
    }

    function hideHints() {
        if (!hints) return;
        hints.forEach((hint) => hint.tag.remove());
        hints = null;
    }

    function typeHint(key) {
        typedHint += key.toLowerCase();
        const left = hints.filter((hint) => hint.name.startsWith(typedHint));
        if (!left.length) {
            hideHints();
            return;
        }
        hints.forEach((hint) => { hint.tag.hidden = !left.includes(hint); });
        if (left[0].name !== typedHint) return;
        const target = left[0].target;
        hideHints();
        if (target.matches('input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, select')) {
            target.focus();
        } else {
            target.click();
        }
    }

    // ----- Aide (?) -----

    function toggleHelp() {
        if (help) {
            help.remove();
            help = null;
            return;
        }
        help = element('div', 'vim-help');
        help.setAttribute('role', 'dialog');
        help.setAttribute('aria-label', 'Raccourcis clavier');
        const list = element('dl');
        HELP.forEach(([keys, text]) => list.append(element('dt', '', keys), element('dd', '', text)));
        help.append(element('p', 'vim-help-title', 'Raccourcis façon Vim'), list);
        help.addEventListener('click', toggleHelp);
        document.body.appendChild(help);
    }

    // ----- Recherche (/, n, N) -----

    function findMatches(query) {
        const needle = query.toLowerCase();
        const found = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const parent = node.parentElement;
            if (parent.closest('script, style, .vim-search, .vim-help') || !parent.getClientRects().length) continue;
            const text = node.data.toLowerCase();
            for (let at = text.indexOf(needle); at !== -1; at = text.indexOf(needle, at + needle.length)) {
                const range = document.createRange();
                range.setStart(node, at);
                range.setEnd(node, at + needle.length);
                found.push(range);
            }
        }
        return found;
    }

    function showMatch(index) {
        current = (index + matches.length) % matches.length;
        const range = matches[current];
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        range.startContainer.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
        notify(`${current + 1}/${matches.length}`);
    }

    function notify(text, duration = 1500) {
        document.querySelectorAll('.vim-status').forEach((node) => node.remove());
        const status = element('div', 'vim-status', text);
        status.setAttribute('role', 'status');
        document.body.appendChild(status);
        clearTimeout(statusTimer);
        statusTimer = setTimeout(() => status.remove(), duration);
    }

    function scold() {
        // Une touche maintenue ne doit pas faire défiler toutes les phrases.
        if (Date.now() - lastScolding < SCOLDING_DURATION) return;
        lastScolding = Date.now();
        notify(SCOLDINGS[scolding], SCOLDING_DURATION);
        scolding = (scolding + 1) % SCOLDINGS.length;
    }

    function closeSearch() {
        if (!searchBar) return;
        searchBar.remove();
        searchBar = null;
    }

    function runSearch(event) {
        event.preventDefault();
        const query = searchBar.querySelector('input').value;
        closeSearch();
        if (!query) return;
        matches = findMatches(query);
        if (!matches.length) {
            notify(`Introuvable : ${query}`);
            return;
        }
        // Comme dans Vim : on part de l'endroit affiché à l'écran.
        const first = matches.findIndex((range) => range.getBoundingClientRect().top >= 0);
        showMatch(first === -1 ? 0 : first);
    }

    function openSearch() {
        if (searchBar) return;
        searchBar = element('form', 'vim-search');
        const input = element('input');
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.setAttribute('aria-label', 'Rechercher dans la page');
        input.addEventListener('blur', closeSearch);
        searchBar.append(element('span', '', '/'), input);
        searchBar.addEventListener('submit', runSearch);
        document.body.appendChild(searchBar);
        input.focus();
    }

    // ----- Clavier -----

    const ACTIONS = {
        j: () => scrollBy(0, LINE),
        k: () => scrollBy(0, -LINE),
        h: () => scrollBy(-LINE, 0),
        l: () => scrollBy(LINE, 0),
        d: () => scrollBy(0, window.innerHeight / 2),
        u: () => scrollBy(0, -window.innerHeight / 2),
        G: () => scrollToY(document.documentElement.scrollHeight),
        H: () => window.history.back(),
        L: () => window.history.forward(),
        f: showHints,
        '/': openSearch,
        '?': toggleHelp,
        n: () => { if (matches.length) showMatch(current + 1); },
        N: () => { if (matches.length) showMatch(current - 1); },
        gg: () => scrollToY(0),
        gt: () => changePage(1),
        gT: () => changePage(-1),
    };

    function escape(field) {
        hideHints();
        if (help) toggleHelp();
        if (field) field.blur();
        window.getSelection().removeAllRanges();
        matches = [];
        pending = '';
    }

    function onKey(event) {
        // AltGr compose des caractères sur certains claviers : on le laisse passer.
        if (event.defaultPrevented || event.metaKey || event.altKey) return;
        const field = event.target.closest && event.target.closest(FIELDS);
        if (event.key === 'Escape') {
            escape(field);
            return;
        }
        if (field) return;
        // La flèche garde son effet : on se moque, on ne bloque pas.
        if (ARROWS.includes(event.key) && !event.ctrlKey && !event.shiftKey) {
            scold();
            return;
        }
        if (event.ctrlKey) {
            if (event.key !== 'd' && event.key !== 'u') return;
        } else if (hints && event.key.length === 1) {
            event.preventDefault();
            event.stopImmediatePropagation();
            typeHint(event.key);
            return;
        }

        const sequence = pending + event.key;
        pending = '';
        clearTimeout(pendingTimer);
        if (sequence === 'g') {
            pending = 'g';
            pendingTimer = setTimeout(() => { pending = ''; }, SEQUENCE_DELAY);
            return;
        }
        const action = Object.hasOwn(ACTIONS, sequence) ? ACTIONS[sequence] : ACTIONS[event.key];
        if (!Object.hasOwn(ACTIONS, sequence) && !Object.hasOwn(ACTIONS, event.key)) return;
        event.preventDefault();
        action();
    }

    // Phase de capture : une lettre tapée en mode "f" ne doit pas atteindre les autres écouteurs.
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', hideHints, { passive: true });
    window.addEventListener('resize', hideHints);
}());
