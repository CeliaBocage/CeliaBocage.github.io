// Page type d'une carte : fiche?page=<rubrique>&id=<numéro>, remplie par l'API.
(function () {
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page');
    const id = params.get('id');
    const root = document.getElementById('fiche');
    const back = document.getElementById('fiche-back');
    const pager = document.getElementById('fiche-pager');

    function showMessage(text) {
        root.innerHTML = '<p class="empty-state">' + escapeHtml(text) + '</p>';
    }

    function addNeighbour(card, className, label) {
        if (!card) return;
        const link = document.createElement('a');
        link.className = className;
        link.href = cardUrl(card);
        const small = document.createElement('small');
        small.textContent = label;
        link.append(small, plainText(card.title));
        pager.appendChild(link);
    }

    async function load() {
        if (!Object.prototype.hasOwnProperty.call(CARD_PAGES, page)) {
            showMessage(tr('Fiche introuvable.'));
            return;
        }
        back.href = page;
        back.textContent = '← ' + tr(CARD_PAGES[page]);

        try {
            const res = await fetch(withLang(`${API_BASE}/cards?page=${encodeURIComponent(page)}`));
            if (!res.ok) throw new Error(res.status);
            const cards = sortCards(await res.json());
            const index = cards.findIndex((card) => String(card.id) === id);
            if (index < 0) {
                showMessage(tr('Fiche introuvable.'));
                return;
            }
            root.innerHTML = renderCardDetailHtml(cards[index]);
            setPageMeta(cards[index].title, cards[index].description,
                `fiche?page=${encodeURIComponent(page)}&id=${encodeURIComponent(id)}`);
            addNeighbour(cards[index - 1], 'pager-prev', tr('← Précédent'));
            addNeighbour(cards[index + 1], 'pager-next', tr('Suivant →'));
        } catch {
            showMessage(tr('Impossible de charger le contenu.'));
        }
    }

    load();
}());
