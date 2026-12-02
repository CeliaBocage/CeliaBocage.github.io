// ===== Canards cachés =====
// Chaque <button class="hidden-duck" data-duck="id"> est un canard à trouver.
// Les canards trouvés sont gardés dans le localStorage (clé "ducks-found"),
// et chaque clic émet l'événement "duck:found" sur document :
//   document.addEventListener('duck:found', (e) => console.log(e.detail));
//   // e.detail = { id, isNew, found: [ids], total }
//
// Pour rendre un canard spécial, ajouter son id dans SPECIAL_DUCKS avec la
// fonction à lancer au clic (elle reçoit le bouton et le détail).
(function () {
    const STORAGE_KEY = 'ducks-found';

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

    document.addEventListener('DOMContentLoaded', () => {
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
                showBubble(duck, isNew ? 'Coin !' : 'Coin.');

                const detail = { id, isNew, found: [...found], total: found.size };
                document.dispatchEvent(new CustomEvent('duck:found', { detail }));
                if (SPECIAL_DUCKS[id]) SPECIAL_DUCKS[id](duck, detail);
            });
        });
    });
})();
