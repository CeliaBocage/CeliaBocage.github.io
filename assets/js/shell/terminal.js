// ===== La mare : porte cachée et interface du terminal =====
// Deux façons d'ouvrir : taper "coin" au clavier sur la page, ou toucher cinq
// fois de suite le curseur qui clignote. "exit" ou Échap referment.
(function () {
    const SECRET = 'coin';
    const TAPS = 5;
    const TAP_DELAY = 600;
    const MAX_BLOCKS = 100;
    // Le canard qui remplace le train de "sl", tourné vers la gauche.
    const PARADE_DUCK = [
        '    __',
        '  <(o )___     COIN COIN',
        '   ( ._> /',
        "    `---'",
    ].join('\n');

    const terminal = document.querySelector('.home .terminal');
    const cursor = terminal && terminal.querySelector('.cursor');
    if (!cursor) return;

    const idleLine = cursor.closest('p');
    const body = idleLine.parentElement;
    let box = null;
    let screen;
    let input;
    let prompt;
    let shell;
    let position = 0;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        // textContent uniquement : la saisie ne devient jamais du HTML.
        if (text) node.textContent = text;
        return node;
    }

    function print(className, text) {
        screen.appendChild(element('div', className, text));
        while (screen.childElementCount > MAX_BLOCKS) screen.firstChild.remove();
        screen.scrollTop = screen.scrollHeight;
    }

    // Traverse l'écran de droite à gauche, puis disparaît.
    function parade() {
        const duck = element('div', 'mare-parade', PARADE_DUCK);
        duck.setAttribute('aria-hidden', 'true');
        duck.addEventListener('animationend', () => duck.remove());
        screen.appendChild(duck);
        screen.scrollTop = screen.scrollHeight;
    }

    function submit(event) {
        event.preventDefault();
        const line = input.value;
        input.value = '';
        print('mare-typed', `${shell.prompt()} ${line}`);
        // Seul le nom de la commande est noté, jamais ses arguments.
        const command = line.trim().split(/\s+/)[0];
        if (command) window.trackEvent?.('terminal', command.slice(0, 30));
        const output = shell.run(line);
        if (output) print('mare-output', output);
        prompt.textContent = shell.prompt();
        position = shell.history.length;
        screen.scrollTop = screen.scrollHeight;
    }

    function keys(event) {
        if (event.key === 'Escape') {
            close();
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            const step = event.key === 'ArrowUp' ? -1 : 1;
            position = Math.max(0, Math.min(shell.history.length, position + step));
            input.value = shell.history[position] || '';
        } else if (event.key === 'Tab' && !event.shiftKey && input.value) {
            // Ligne vide : Tab garde son rôle de navigation.
            event.preventDefault();
            input.value = shell.complete(input.value);
        } else if (event.key === 'l' && event.ctrlKey) {
            event.preventDefault();
            screen.textContent = '';
        }
    }

    function build() {
        shell = window.Mare.createShell(window.Mare.createFs(window.Mare.files), {
            clear: () => { screen.textContent = ''; },
            close,
            parade,
        });
        box = element('div', 'mare-shell');
        screen = element('div', 'mare-screen');
        screen.setAttribute('role', 'log');

        const form = element('form', 'mare-form');
        prompt = element('span', 'prompt', shell.prompt());
        input = element('input', 'mare-input');
        input.type = 'text';
        input.maxLength = 200;
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.setAttribute('autocapitalize', 'off');
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('aria-label', 'Commande du terminal');
        form.append(prompt, input);
        form.addEventListener('submit', submit);
        input.addEventListener('keydown', keys);

        // Cliquer dans le terminal redonne la main, sans gêner la sélection.
        box.addEventListener('click', () => {
            if (!String(window.getSelection())) input.focus();
        });
        box.append(screen, form);
        body.appendChild(box);
        print('mare-output', 'La porte s\'ouvre... Commence par : cat LISEZMOI.txt');
    }

    function open() {
        if (!box) build();
        idleLine.hidden = true;
        box.hidden = false;
        terminal.classList.add('is-open');
        input.focus();
    }

    function close() {
        box.hidden = true;
        idleLine.hidden = false;
        terminal.classList.remove('is-open');
        input.blur();
    }

    let typed = '';
    document.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
        if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
        typed = (typed + event.key.toLowerCase()).slice(-SECRET.length);
        if (typed !== SECRET) return;
        typed = '';
        // Sinon la dernière lettre du mot atterrit dans le champ.
        event.preventDefault();
        open();
        terminal.scrollIntoView({ block: 'nearest' });
    });

    let taps = 0;
    let lastTap = 0;
    idleLine.addEventListener('click', () => {
        const now = Date.now();
        taps = now - lastTap < TAP_DELAY ? taps + 1 : 1;
        lastTap = now;
        if (taps < TAPS) return;
        taps = 0;
        open();
    });
}());
