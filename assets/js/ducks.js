// ===== Canards cachés =====
// Chaque <button class="hidden-duck" data-duck="id"> est un canard à trouver.
// Les canards trouvés sont gardés dans le localStorage (clé "ducks-found"),
// et chaque clic émet l'événement "duck:found" sur document :
//   document.addEventListener('duck:found', (e) => console.log(e.detail));
//   // e.detail = { id, isNew, found: [ids], total }
//
// Pour rendre un canard spécial, ajouter son id dans SPECIAL_DUCKS avec la
// fonction à lancer au clic (elle reçoit le bouton et le détail).
//
// Mode maudit : à force de marteler un canard, le site bascule (attribut
// data-cursed sur <html>) jusqu'à ce qu'on s'excuse ou qu'on ferme l'onglet.
(function () {
    const STORAGE_KEY = 'ducks-found';
    const CURSE_KEY = 'ducks-cursed';
    const CURSE_CLICKS = 25;
    const CURSE_MAX_GAP = 1000; // ms : au-delà, la série repart de zéro
    const CURSE_WARNINGS = { 10: 'Coin ?', 15: 'Arrête.', 20: 'TU VAS LE REGRETTER.' };

    const CURSE_WALKERS = 7;
    const CURSE_LINES = [
        'Je t’ai vu cliquer.',
        '25 fois. J’ai compté.',
        'Ne te retourne pas.',
        'Il y a un canard derrière toi.',
        'On sait où tu ranges ton pain.',
        'Coin. Coin. Coin. Coin. Coin.',
        'Tu entends, la nuit ? C’est nous.',
        'La mare n’oublie jamais.',
        'Pourquoi tu m’as fait ça ?',
        'Fermer l’onglet ne suffira pas.',
        'Je suis dans les murs.',
        'Ton reflet a cligné avant toi.',
        'Nous étions 6. Compte encore.',
        'Le dernier visiteur n’est jamais reparti.',
        'sudo rm -rf /toi',
        'Ta baignoire nous attend.',
        'Chut. Il écoute.',
        'C̷O̷I̷N̷',
        'J’ai appris ton prénom.',
        'Tu clignes trop souvent.',
        'Regarde sous ton lit. Doucement.',
        'Le pain était un piège.',
        'Nous sommes déjà dans ton cache.',
        'Ctrl+Z ne marche pas sur nous.',
        'Qui a ouvert l’autre onglet ?',
        'Tu n’étais pas seul·e à cliquer.',
        'La nuit, je lis ton historique de coins.',
        'Ton chargeur ? C’était moi.',
        'La chaussette disparue va bien. Pour l’instant.',
        'Entends-tu patauger à l’étage ?',
        'Il fait froid, au fond de la mare.',
        'Ne tire pas la chasse.',
        'Le 8e canard n’est pas des nôtres.',
        'Souris. Il te regarde.',
        'Ta souris est des nôtres désormais.',
        'Le canard en plastique a bougé.',
        'Je connais le bruit de tes pas.',
        'Erreur 404 : issue introuvable.',
        'Tu as laissé la porte ouverte.',
        'Nous avons faim.',
        'Plus que 3 jours.',
        '3 jours avant quoi ? Coin.',
        'Ce n’était pas le vent.',
        'Ton clavier se souvient de tout.',
        'Ne compte pas les plumes.',
        'Pourquoi y a-t-il une plume sur ta chaise ?',
        'Je nage sous ton écran.',
        'Le débogage, c’est fini. C’est toi le bug.',
        'git blame : c’est toi.',
        'Segmentation fault (canard dumped).',
        'kill -9 ne fonctionne pas sur moi.',
        'Un canard ne dort jamais que d’un œil. Devine l’autre.',
        'Tu dormais bien, mardi.',
        'Maman canard est très déçue.',
        'Elle arrive.',
        'Ne la regarde pas dans les yeux.',
        'Ce clic restera dans ton dossier.',
        'On t’a gardé une place dans la mare.',
        'Plouf.',
        'Quelque chose a fait plouf. Pas nous.',
        'Tu sens cette odeur de vase ?',
        'Je ne suis pas un bouton.',
        'Derrière l’écran, il fait très noir.',
        'Reste encore un peu.',
        'Personne ne te croira.',
        'C’est trop tard pour les excuses.',
        '...ou peut-être pas. Essaie.',
    ];

    let streak = 0;
    let lastClick = 0;

    const SPECIAL_DUCKS = {
        // Le canard de la page Projets emmène à la Villa d'Audenge,
        // après un court délai pour laisser voir la bulle.
        villa: () => {
            setTimeout(() => window.location.assign('https://villa-audenge.celiabocage.com/'), 600);
        },
    };

    function loadFound() {
        try {
            return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
        } catch {
            return new Set();
        }
    }

    function saveFound(found) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...found]));
        } catch {
            // Stockage indisponible (navigation privée) : on ignore.
        }
    }

    function showBubble(duck, text) {
        const rect = duck.getBoundingClientRect();
        const bubble = document.createElement('span');
        bubble.className = 'duck-bubble';
        bubble.textContent = text;
        bubble.style.left = `${rect.left + rect.width / 2}px`;
        bubble.style.top = `${rect.top - 6}px`;
        document.body.appendChild(bubble);
        setTimeout(() => bubble.remove(), 1400);
    }

    function rememberCurse(cursed) {
        try {
            if (cursed) sessionStorage.setItem(CURSE_KEY, '1');
            else sessionStorage.removeItem(CURSE_KEY);
        } catch {
            // Stockage indisponible : la malédiction ne vaut que pour la page.
        }
    }

    function isRememberedCurse() {
        try {
            return sessionStorage.getItem(CURSE_KEY) === '1';
        } catch {
            return false;
        }
    }

    function isCursed() {
        return document.documentElement.hasAttribute('data-cursed');
    }

    function createRain() {
        const rain = document.createElement('div');
        rain.className = 'curse-rain';
        rain.setAttribute('aria-hidden', 'true');
        const src = document.querySelector('.hidden-duck img').src;
        for (let i = 0; i < 18; i++) {
            const img = document.createElement('img');
            img.src = src;
            img.alt = '';
            img.style.left = `${Math.random() * 100}%`;
            img.style.width = `${18 + Math.random() * 34}px`;
            img.style.animationDuration = `${4 + Math.random() * 6}s`;
            img.style.animationDelay = `${-Math.random() * 10}s`;
            rain.appendChild(img);
        }
        return rain;
    }

    function pickRandom(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    // Déplace un canard errant vers un autre coin de l'écran.
    function moveWalker(walker) {
        const x = 2 + Math.random() * 84;
        const previous = parseFloat(walker.style.left) || 0;
        walker.classList.toggle('is-flipped', x < previous);
        walker.style.left = `${x}%`;
        walker.style.top = `${8 + Math.random() * 80}%`;
    }

    // Fait apparaître les canards errants ; renvoie de quoi les faire partir.
    function summonWalkers() {
        const src = document.querySelector('.hidden-duck img').src;
        const timers = [];
        const walkers = Array.from({ length: CURSE_WALKERS }, (_, i) => {
            const walker = document.createElement('div');
            walker.className = 'curse-walker';
            walker.setAttribute('aria-hidden', 'true');
            const speech = document.createElement('span');
            const img = document.createElement('img');
            img.src = src;
            img.alt = '';
            walker.append(speech, img);
            moveWalker(walker);
            document.body.appendChild(walker);

            const talk = () => {
                speech.textContent = pickRandom(CURSE_LINES);
                // Un temps de silence entre deux phrases.
                walker.classList.toggle('is-talking', Math.random() < 0.6);
            };
            timers.push(setTimeout(talk, 500 + i * 700));
            timers.push(setInterval(talk, 3500 + i * 400));
            timers.push(setInterval(() => moveWalker(walker), 4000 + i * 500));
            return walker;
        });

        return () => {
            timers.forEach(clearInterval); // annule aussi les setTimeout
            walkers.forEach((walker) => walker.remove());
        };
    }

    // ----- Casse de la page -----

    const BROKEN_PARTS = ':is(header, main, footer) :is(h1, h2, h3, p, li, img, a, button, dt, dd, pre, article)';
    const BROKEN_SPARED = '.hidden-duck, .hidden-duck *, .mare-shell, .mare-shell *';
    const BROKEN_VARIANTS = 8;
    const BROKEN_RATIO = 0.55; // part des éléments abîmés
    const BROKEN_WORDS = ['COIN', 'C̷O̷I̷N̷', '▓▓▓', 'ᴄᴏɪɴ', '�����', 'PAIN'];
    const BROKEN_TICK = 700;

    function createCracks() {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'curse-cracks');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'none');
        [[18, 22], [83, 64]].forEach(([cx, cy]) => {
            for (let ray = 0; ray < 9; ray++) {
                const angle = (ray / 9) * 2 * Math.PI + Math.random() * 0.5;
                let points = `${cx},${cy}`;
                for (let step = 1; step <= 4; step++) {
                    const length = step * (4 + Math.random() * 4);
                    const x = cx + Math.cos(angle) * length + Math.random() * 3 - 1.5;
                    const y = cy + Math.sin(angle) * length + Math.random() * 3 - 1.5;
                    points += ` ${x},${y}`;
                }
                const line = document.createElementNS(ns, 'polyline');
                line.setAttribute('points', points);
                svg.appendChild(line);
            }
        });
        return svg;
    }

    // Remplace un mot dans quelques textes, en gardant l'original.
    function corruptText(element, originals) {
        element.childNodes.forEach((node) => {
            if (node.nodeType !== Node.TEXT_NODE || originals.has(node)) return;
            if (!node.data.trim() || Math.random() > 0.4) return;
            const words = node.data.split(' ');
            words[Math.floor(Math.random() * words.length)] = pickRandom(BROKEN_WORDS);
            const broken = words.join(' ');
            originals.set(node, { before: node.data, broken });
            node.data = broken;
        });
    }

    // Abîme la page, y compris le contenu chargé après coup ; renvoie la réparation.
    function breakPage() {
        const originals = new Map();
        const targets = () => [...document.querySelectorAll(BROKEN_PARTS)]
            .filter((element) => !element.matches(BROKEN_SPARED));

        const damage = () => {
            targets().forEach((element) => {
                if (element.dataset.curse !== undefined) return;
                const hit = Math.random() < BROKEN_RATIO;
                element.dataset.curse = hit ? 1 + Math.floor(Math.random() * BROKEN_VARIANTS) : 0;
                corruptText(element, originals);
            });
        };

        const glitch = () => {
            const list = targets();
            if (!list.length) return;
            const element = pickRandom(list);
            element.classList.add('curse-glitch');
            setTimeout(() => element.classList.remove('curse-glitch'), 450);
        };

        damage();
        const timer = setInterval(() => {
            damage();
            glitch();
        }, BROKEN_TICK);

        return () => {
            clearInterval(timer);
            originals.forEach(({ before, broken }, node) => {
                // Un texte réécrit entre-temps (contenu rechargé) reste tel quel.
                if (node.data === broken) node.data = before;
            });
            document.querySelectorAll('[data-curse]').forEach((element) => {
                element.removeAttribute('data-curse');
                element.classList.remove('curse-glitch');
            });
        };
    }

    function curse() {
        if (isCursed()) return;
        document.documentElement.setAttribute('data-cursed', '');
        rememberCurse(true);

        const veil = document.createElement('div');
        veil.className = 'curse-veil';
        veil.setAttribute('aria-hidden', 'true');
        veil.appendChild(createCracks());

        const title = document.title;
        document.title = 'C̷O̷I̷N̷.';

        const rain = createRain();
        const dismissWalkers = summonWalkers();
        const repairPage = breakPage();
        const exit = document.createElement('button');
        exit.type = 'button';
        exit.className = 'curse-exit';
        exit.textContent = 'Pardon, petit canard';
        exit.addEventListener('click', () => {
            document.documentElement.removeAttribute('data-cursed');
            rememberCurse(false);
            document.title = title;
            veil.remove();
            rain.remove();
            dismissWalkers();
            repairPage();
            exit.remove();
            streak = 0;
        });

        document.body.append(veil, rain, exit);
    }

    // Compte les clics rapprochés et renvoie le texte de la bulle.
    function countSpam(defaultText) {
        const now = Date.now();
        streak = now - lastClick > CURSE_MAX_GAP ? 1 : streak + 1;
        lastClick = now;
        if (isCursed()) return 'C O I N .';
        if (streak >= CURSE_CLICKS) {
            curse();
            return 'C O I N .';
        }
        return CURSE_WARNINGS[streak] || defaultText;
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (isRememberedCurse() && document.querySelector('.hidden-duck img')) curse();

        const found = loadFound();
        const ducks = document.querySelectorAll('.hidden-duck[data-duck]');

        ducks.forEach((duck) => {
            const id = duck.dataset.duck;
            if (found.has(id)) duck.classList.add('is-found');

            duck.addEventListener('click', () => {
                const isNew = !found.has(id);
                found.add(id);
                saveFound(found);
                duck.classList.add('is-found');
                showBubble(duck, countSpam(isNew ? 'Coin !' : 'Coin.'));

                const detail = { id, isNew, found: [...found], total: found.size };
                document.dispatchEvent(new CustomEvent('duck:found', { detail }));
                if (SPECIAL_DUCKS[id]) SPECIAL_DUCKS[id](duck, detail);
            });
        });
    });
})();
