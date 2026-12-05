// ===== CTF de /admin : quatre verrous, puis la trappe vers IQWACK =====
// Tout se passe chez le visiteur : aucun appel réseau, aucun vrai secret.
// Les réponses sont comparées par empreinte SHA-256 pour ne pas se lire ici.
(function () {
    const STEP_KEY = 'ctf-iqwack-step';
    const COOKIE = 'mare_role';
    // Une empreinte par verrou ; null : le verrou III se force par le cookie.
    const LOCKS = [
        '2c291c2e8f8b8996506c0c6fee48351be47663f8645e137a6a3837534ef8a040',
        '62076b8cbbb96a6e8a3595ac457869772bf6ecb387ac811a2e9f2219f8e54a5d',
        null,
        'f3516b33015f22f6403480341f2b138382b6dd34b10b69721a9aadab490b9641',
    ];
    const WRONG = [
        'Rien ne bouge.',
        'Quelqu\'un, derrière la porte, a ri.',
        'Le gardien note ton essai.',
        'Coin.',
    ];

    const form = document.getElementById('answer');
    const input = document.getElementById('word');
    const reply = document.getElementById('reply');
    let step = Math.min(Number(localStorage.getItem(STEP_KEY)) || 0, LOCKS.length);
    let misses = 0;

    function readRole() {
        const found = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`));
        return found ? found.slice(COOKIE.length + 1) : '';
    }

    function writeRole(role) {
        document.cookie = `${COOKIE}=${role}; path=/; max-age=86400; SameSite=Lax`;
    }

    function show() {
        document.querySelectorAll('.level').forEach((level) => {
            level.hidden = Number(level.dataset.level) !== step;
        });
        document.querySelectorAll('#locks li').forEach((lock, i) => {
            lock.classList.toggle('open', i < step);
        });
        form.hidden = step >= LOCKS.length || LOCKS[step] === null;
        if (LOCKS[step] === null && !readRole()) writeRole('visiteur');
    }

    function advance() {
        step += 1;
        window.trackEvent?.('ctf', `Verrou ${step} ouvert`);
        localStorage.setItem(STEP_KEY, step);
        reply.textContent = 'Clac.';
        input.value = '';
        show();
    }

    async function digest(text) {
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const current = step;
        const hash = await digest(input.value.trim().toLowerCase());
        if (current !== step) return;
        if (hash === LOCKS[step]) {
            advance();
            return;
        }
        reply.textContent = WRONG[misses % WRONG.length];
        misses += 1;
    });

    document.getElementById('badge').addEventListener('click', () => {
        const role = readRole();
        if (role === 'admin') {
            advance();
            return;
        }
        reply.textContent = `Badge lu : ${role || 'illisible'}. Seul un admin passe.`;
        if (!role) writeRole('visiteur');
    });

    document.getElementById('reset').addEventListener('click', () => {
        localStorage.removeItem(STEP_KEY);
        document.cookie = `${COOKIE}=; path=/; max-age=0`;
        step = 0;
        reply.textContent = '';
        show();
    });

    console.log('%cTu regardes sous la surface. Bien. Mais lis aussi la source.', 'color:#c0392b');
    show();
}());
