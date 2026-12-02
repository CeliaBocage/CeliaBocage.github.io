// ===== La mare : système de fichiers virtuel, en mémoire =====
// Rien ne touche au disque, au réseau ni au stockage du navigateur : tout
// disparaît au rechargement. Les dossiers sont des Map, donc des noms comme
// "__proto__" restent de simples noms. Seul /tmp est inscriptible, et
// /var/coffre reste fermé tant que le mot de passe n'a pas été donné.
(function () {
    const MAX_FILE = 2000;
    const MAX_TMP_FILES = 20;
    const HOME = '/home/visiteur';
    const VAULT = '/var/coffre';
    // Empreinte du mot de passe (FNV-1a) : évite de le lire d'un coup d'oeil.
    // Ce n'est pas une protection, tout le code est côté visiteur.
    const VAULT_HASH = 0x59a38d2b;

    function hash(text) {
        let h = 0x811c9dc5;
        for (let i = 0; i < text.length; i += 1) {
            h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
        }
        return h;
    }

    function build(node) {
        if (typeof node === 'string') return node;
        return new Map(Object.entries(node).map(([name, child]) => [name, build(child)]));
    }

    function fail(path, reason) {
        throw new Error(`${path} : ${reason}`);
    }

    function create(files) {
        const root = build(files);
        let unlocked = false;

        function resolve(path, cwd) {
            let full = path === '~' || path.startsWith('~/') ? HOME + path.slice(1) : path;
            if (!full.startsWith('/')) full = `${cwd}/${full}`;
            const parts = [];
            full.split('/').forEach((part) => {
                if (part === '..') parts.pop();
                else if (part && part !== '.') parts.push(part);
            });
            return `/${parts.join('/')}`;
        }

        function get(path) {
            if (!unlocked && (path === VAULT || path.startsWith(`${VAULT}/`))) {
                fail(path, 'permission refusée (coffre fermé)');
            }
            let node = root;
            path.split('/').filter(Boolean).forEach((part) => {
                if (!(node instanceof Map) || !node.has(part)) {
                    fail(path, 'aucun fichier ou dossier de ce nom');
                }
                node = node.get(part);
            });
            return node;
        }

        function parentInTmp(path) {
            const cut = path.lastIndexOf('/');
            if (path.slice(0, cut) !== '/tmp') fail(path, 'lecture seule (seul /tmp est inscriptible)');
            const name = path.slice(cut + 1);
            if (!/^[\w.-]{1,32}$/.test(name)) fail(path, 'nom de fichier refusé');
            return { dir: root.get('tmp'), name };
        }

        return {
            home: HOME,
            resolve,
            get,
            isDir: (node) => node instanceof Map,
            read(path) {
                const node = get(path);
                if (node instanceof Map) fail(path, 'est un dossier');
                return node;
            },
            write(path, text, append) {
                const { dir, name } = parentInTmp(path);
                if (!dir.has(name) && dir.size >= MAX_TMP_FILES) fail(path, '/tmp est plein');
                const before = append && dir.has(name) ? `${dir.get(name)}\n` : '';
                const content = before + text;
                if (content.length > MAX_FILE) fail(path, 'fichier trop gros');
                dir.set(name, content);
            },
            remove(path) {
                const { dir, name } = parentInTmp(path);
                if (!dir.delete(name)) fail(path, 'aucun fichier de ce nom');
            },
            unlock(word) {
                if (hash(word) === VAULT_HASH) unlocked = true;
                return unlocked;
            },
        };
    }

    window.Mare.createFs = create;
}());
