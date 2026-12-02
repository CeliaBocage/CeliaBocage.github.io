// ===== La mare : interpréteur de commandes =====
// Liste blanche : seule une commande présente dans la table peut s'exécuter.
// Aucun eval, aucune évaluation de la saisie. Chaque commande renvoie du texte
// brut, que l'interface affiche sans jamais l'interpréter comme du HTML.
(function () {
    const MAX_HISTORY = 50;

    // Une réponse par tentative ; la dernière reste.
    const SUDO_REPLIES = [
        'visiteur n\'est pas dans le fichier sudoers. Cet incident sera signalé au canard.',
        'Encore ? Le canard prend des notes.',
        'Le canard a transmis ton dossier à sa mère.',
        'Coin. (Traduction : non.)',
    ];

    function create(fs, ui) {
        let cwd = fs.home;
        const history = [];
        let sudoTries = 0;
        const path = (arg) => fs.resolve(arg, cwd);
        const label = () => (cwd === fs.home || cwd.startsWith(`${fs.home}/`)
            ? `~${cwd.slice(fs.home.length)}` : cwd);

        function need(args, usage) {
            if (!args.length) throw new Error(`usage : ${usage}`);
        }

        function list(dir, all) {
            return [...dir.keys()]
                .filter((name) => all || !name.startsWith('.'))
                .sort()
                .map((name) => (fs.isDir(dir.get(name)) ? `${name}/` : name));
        }

        function tree(dir, indent) {
            return [...dir.keys()].filter((name) => !name.startsWith('.')).sort().flatMap((name) => {
                const child = dir.get(name);
                const line = `${indent}${name}${fs.isDir(child) ? '/' : ''}`;
                // Le contenu du coffre n'apparaît pas dans l'arbre.
                if (!fs.isDir(child) || name === 'coffre') return [line];
                return [line, ...tree(child, `${indent}  `)];
            });
        }

        const commands = new Map([
            ['help', { help: 'cette liste', run: () => [...commands]
                .filter(([, c]) => c.help)
                .map(([name, c]) => `${name.padEnd(9)} ${c.help}`)
                .join('\n') }],
            ['ls', { help: 'lister un dossier (-a : tout)', run: (args) => {
                const all = args.some((a) => a.startsWith('-') && a.includes('a'));
                const target = path(args.find((a) => !a.startsWith('-')) || '.');
                const node = fs.get(target);
                return fs.isDir(node) ? list(node, all).join('  ') : target;
            } }],
            ['cd', { help: 'changer de dossier', run: (args) => {
                const target = path(args[0] || '~');
                if (!fs.isDir(fs.get(target))) throw new Error(`${target} : pas un dossier`);
                cwd = target;
                return '';
            } }],
            ['pwd', { help: 'dossier courant', run: () => cwd }],
            ['cat', { help: 'afficher un fichier', run: (args) => {
                need(args, 'cat <fichier>');
                return args.map((a) => fs.read(path(a))).join('\n');
            } }],
            ['tree', { help: 'arborescence', run: (args) => {
                const target = path(args[0] || '.');
                const node = fs.get(target);
                return fs.isDir(node) ? [target, ...tree(node, '  ')].join('\n') : target;
            } }],
            ['grep', { help: 'chercher un mot dans un fichier', run: (args) => {
                if (args.length < 2) throw new Error('usage : grep <mot> <fichier>');
                // Recherche de texte simple : pas de regex fournie par la saisie.
                const word = args[0].toLowerCase();
                return fs.read(path(args[1])).split('\n')
                    .filter((line) => line.toLowerCase().includes(word))
                    .join('\n');
            } }],
            ['echo', { help: 'écrire du texte (> ou >> /tmp/x)', run: (args) => {
                const at = args.findIndex((a) => a === '>' || a === '>>');
                if (at === -1) return args.join(' ');
                need(args.slice(at + 1), 'echo texte > /tmp/fichier');
                fs.write(path(args[at + 1]), args.slice(0, at).join(' '), args[at] === '>>');
                return '';
            } }],
            ['rm', { help: 'supprimer un fichier de /tmp', run: (args) => {
                need(args, 'rm <fichier>');
                if (args.some((a) => a.startsWith('-'))) return 'rm : pas d\'options ici, on se calme.';
                args.forEach((a) => fs.remove(path(a)));
                return '';
            } }],
            ['unlock', { help: 'ouvrir le coffre', run: (args) => {
                need(args, 'unlock <mot-de-passe>');
                return fs.unlock(args[0])
                    ? 'Clac. /var/coffre est ouvert.'
                    : 'Le coffre ne bouge pas.';
            } }],
            ['whoami', { help: 'qui suis-je', run: () => 'visiteur' }],
            ['history', { help: 'commandes tapées', run: () => history
                .map((line, i) => `${String(i + 1).padStart(3)}  ${line}`)
                .join('\n') }],
            ['clear', { help: 'vider l\'écran', run: () => {
                ui.clear();
                return '';
            } }],
            ['exit', { help: 'refermer la porte', run: () => {
                ui.close();
                return '';
            } }],
            // Non listées dans help.
            ['sudo', { run: () => {
                const reply = SUDO_REPLIES[Math.min(sudoTries, SUDO_REPLIES.length - 1)];
                sudoTries += 1;
                return reply;
            } }],
            // La faute de frappe classique pour "ls".
            ['sl', { run: () => {
                ui.parade();
                return '';
            } }],
            ['coin', { run: () => 'Coin coin.' }],
        ]);

        return {
            prompt: () => `visiteur@mare:${label()}$`,
            history,
            run(line) {
                const text = line.trim();
                if (!text) return '';
                history.push(text);
                if (history.length > MAX_HISTORY) history.shift();
                // Mots séparés par des espaces, guillemets pour les regrouper.
                const words = (text.match(/"[^"]*"|'[^']*'|>>|>|[^\s>"']+/g) || [])
                    .map((w) => w.replace(/^(["'])(.*)\1$/, '$2'));
                const [name, ...args] = words;
                const command = commands.get(name);
                if (!command) return `${name} : commande introuvable (essaie "help")`;
                try {
                    return command.run(args);
                } catch (error) {
                    return `${name} : ${error.message}`;
                }
            },
            // Complétion avec Tab : commande en premier mot, chemin ensuite.
            complete(line) {
                const start = line.lastIndexOf(' ') + 1;
                const word = line.slice(start);
                const slash = word.lastIndexOf('/') + 1;
                const typed = word.slice(slash);
                let names;
                try {
                    if (start === 0 && slash === 0) {
                        names = [...commands].filter(([, c]) => c.help).map(([n]) => `${n} `);
                    } else {
                        const dir = fs.get(path(word.slice(0, slash) || '.'));
                        names = fs.isDir(dir) ? list(dir, typed.startsWith('.')) : [];
                    }
                } catch {
                    return line;
                }
                const matches = names.filter((n) => n.startsWith(typed));
                if (matches.length !== 1) return line;
                return line.slice(0, start) + word.slice(0, slash) + matches[0];
            },
        };
    }

    window.Mare.createShell = create;
}());
