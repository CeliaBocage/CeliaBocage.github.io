// ===== /sbom : un verrou de CTF, puis la liste des composants du site =====
// Comme le CTF de /admin, tout se passe chez le visiteur : c'est un jeu, pas
// une protection. La réponse est comparée par empreinte SHA-256.
(function () {
    const OPEN_KEY = 'ctf-sbom-open';
    const LOCK = 'de132bdae8878963e0a2c69d5e2cdb71964dc0cc91a15a60da5c251da0c82cd2';
    const SOON_DAYS = 180;

    const door = document.getElementById('door');
    const list = document.getElementById('sbom');
    const form = document.getElementById('answer');
    const input = document.getElementById('word');
    const reply = document.getElementById('reply');
    const summary = document.getElementById('summary');
    const groups = document.getElementById('groups');

    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    const property = (item, name) => item.properties.find((p) => p.name === name)?.value;

    // L'état est calculé à l'affichage : une date passée devient « Fin de vie ».
    function status(eol) {
        if (!eol) return { label: 'Pas de date', level: 'unknown' };
        const days = (Date.parse(eol) - Date.now()) / 86400000;
        if (days < 0) return { label: 'Fin de vie', level: 'dead' };
        if (days < SOON_DAYS) return { label: 'Bientôt', level: 'soon' };
        return { label: 'Supporté', level: 'ok' };
    }

    function row(item) {
        const eol = property(item, 'support:eol');
        const { label, level } = status(eol);
        const line = element('tr');
        const name = element('th');
        name.scope = 'row';
        const url = item.externalReferences?.[0]?.url;
        const title = element(url ? 'a' : 'span', item.name);
        if (url) {
            title.href = url;
            title.target = '_blank';
            title.rel = 'noopener';
        }
        name.append(title);
        const end = element('td');
        end.append(element('span', label, `state ${level}`), ` ${eol || ''}`);
        line.append(
            name,
            element('td', item.version),
            element('td', item.licenses?.[0]?.license.id || '–'),
            end,
            element('td', property(item, 'support:note')),
        );
        return line;
    }

    function table(title, items) {
        const section = element('section');
        const wrap = element('div', '', 'scroll');
        const grid = element('table');
        const head = grid.createTHead().insertRow();
        ['Composant', 'Version', 'Licence', 'Fin de vie', 'Remarque'].forEach((label) => {
            const cell = element('th', label);
            cell.scope = 'col';
            head.append(cell);
        });
        grid.createTBody().append(...items.map(row));
        wrap.append(grid);
        section.append(element('h2', `${title} (${items.length})`), wrap);
        return section;
    }

    async function load() {
        try {
            const response = await fetch('/assets/sbom.json');
            if (!response.ok) throw new Error(response.status);
            const { components, metadata } = await response.json();
            const names = [...new Set(components.map((item) => item.group))];
            groups.replaceChildren(...names.map(
                (name) => table(name, components.filter((item) => item.group === name)),
            ));
            const checked = new Date(metadata.timestamp).toLocaleDateString('fr-FR');
            summary.textContent = `${components.length} composants, informations vérifiées le ${checked}.`;
        } catch {
            summary.textContent = 'La liste n\'a pas pu être chargée.';
        }
    }

    function show() {
        const open = localStorage.getItem(OPEN_KEY) === '1';
        door.hidden = open;
        list.hidden = !open;
        if (open) load();
    }

    async function digest(text) {
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (await digest(input.value.trim().toLowerCase()) !== LOCK) {
            reply.textContent = 'Rien ne bouge.';
            return;
        }
        window.trackEvent?.('ctf', 'Verrou SBOM ouvert');
        localStorage.setItem(OPEN_KEY, '1');
        input.value = '';
        reply.textContent = '';
        show();
    });

    document.getElementById('reset').addEventListener('click', () => {
        localStorage.removeItem(OPEN_KEY);
        show();
    });

    show();
}());
