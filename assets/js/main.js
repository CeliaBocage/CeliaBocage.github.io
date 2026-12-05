document.getElementById('year').textContent = new Date().getFullYear();

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
}

document.addEventListener('DOMContentLoaded', function() {

    addLegalLink();

    // Surligne la page courante dans le menu
    // Sur une fiche, c'est la rubrique d'origine qui est surlignée.
    const onSheet = /\/fiche(\.html)?$/.test(window.location.pathname);
    const section = new URLSearchParams(window.location.search).get('page');
    document.querySelectorAll('#menuList a').forEach(function(link) {
        const isSection = onSheet && link.getAttribute('href') === section;
        if (isSection || link.pathname === window.location.pathname) {
            link.setAttribute('aria-current', 'page');
        }
    });

    const toggleButton = document.querySelector('.menu-toggle');
    const navList = document.querySelector('nav ul');

    if (toggleButton && navList) {
        const setMenu = function(open) {
            navList.classList.toggle('open', open);
            toggleButton.closest('header').classList.toggle('menu-open', open);
            toggleButton.setAttribute('aria-expanded', String(open));
            toggleButton.setAttribute('aria-label', (window.t || String)(open ? 'Fermer le menu' : 'Menu'));
            toggleButton.textContent = (window.t || String)(open ? '✕ Fermer' : '☰ Menu');
        };

        setMenu(false);
        toggleButton.addEventListener('click', function() {
            setMenu(!navList.classList.contains('open'));
        });
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && navList.classList.contains('open')) {
                setMenu(false);
                toggleButton.focus();
            }
        });
    }

    // L'aperçu de l'admin n'a pas besoin des aides à la navigation.
    const main = document.querySelector('.content-area > main');
    if (!main || document.body.hasAttribute('data-admin-preview')) return;

    addSkipLink(main);
    addPageToc(main);
    // Une fiche a sa propre pagination, de carte en carte.
    if (!onSheet) addPager(main);
    addBackToTop();
});

// Lien vers les mentions légales, ajouté au pied de chaque page.
function addLegalLink() {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const link = createElement('a', '', (window.t || String)('Mentions légales et confidentialité'));
    link.href = window.localPath ? window.localPath('/navigation/mentions-legales') : '/navigation/mentions-legales';
    const line = createElement('p', 'legal-link');
    line.appendChild(link);
    footer.appendChild(line);
}

function createElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function addSkipLink(main) {
    main.id = main.id || 'contenu';
    main.tabIndex = -1;
    const link = createElement('a', 'skip-link', (window.t || String)('Aller au contenu'));
    link.href = '#' + main.id;
    document.body.prepend(link);
}

// Sommaire collant, seulement pour les pages à plusieurs sections (le CV).
function addPageToc(main) {
    const layout = main.querySelector('.cv-layout');
    if (!layout) return;

    const headings = [...main.querySelectorAll('.cv-main-content h2, .contact-section h2')];
    const toc = createElement('nav', 'page-toc');
    toc.setAttribute('aria-label', (window.t || String)('Sur cette page'));

    const entries = headings.map(function(heading, index) {
        // La section contact a déjà son ancre (#contact).
        const target = heading.closest('.contact-section') || heading;
        target.id = target.id || 'section-' + (index + 1);
        target.classList.add('toc-target');
        const locale = window.LANG || 'fr';
        const text = heading.textContent.trim().toLocaleLowerCase(locale);
        const link = createElement('a', '', text.charAt(0).toLocaleUpperCase(locale) + text.slice(1));
        link.href = '#' + target.id;
        toc.appendChild(link);
        return { target: target, link: link };
    });
    layout.before(toc);

    const highlight = function() {
        const limit = window.innerHeight * 0.35;
        const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
        const passed = entries.filter(function(e) { return e.target.getBoundingClientRect().top < limit; });
        const current = atBottom ? entries[entries.length - 1] : passed[passed.length - 1];
        // Sur petit écran, le sommaire défile pour montrer la section active.
        if (current) toc.scrollLeft = current.link.offsetLeft - 40;
        entries.forEach(function(entry) {
            if (entry === current) entry.link.setAttribute('aria-current', 'true');
            else entry.link.removeAttribute('aria-current');
        });
    };
    window.addEventListener('scroll', highlight, { passive: true });
    highlight();

    // La page est arrivée avec une ancre avant que celle-ci n'existe.
    const wanted = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (wanted) wanted.scrollIntoView();
}

// Page précédente / suivante, dans l'ordre du menu.
function addPager(main) {
    const links = [...document.querySelectorAll('#menuList a')];
    const index = links.findIndex(function(link) { return link.getAttribute('aria-current') === 'page'; });
    if (index < 0) return;

    const pager = createElement('nav', 'page-pager');
    pager.setAttribute('aria-label', (window.t || String)('Pages voisines'));
    const add = function(source, className, label) {
        if (!source) return;
        const link = createElement('a', className);
        link.href = source.getAttribute('href');
        link.append(createElement('small', '', label), source.textContent);
        pager.appendChild(link);
    };
    add(links[index - 1], 'pager-prev', (window.t || String)('← Précédent'));
    add(links[index + 1], 'pager-next', (window.t || String)('Suivant →'));
    main.appendChild(pager);
}

function addBackToTop() {
    const button = createElement('button', 'back-to-top', '↑');
    button.type = 'button';
    button.setAttribute('aria-label', (window.t || String)('Revenir en haut de la page'));
    const update = function() { button.hidden = window.scrollY < 600; };
    button.addEventListener('click', function() { window.scrollTo({ top: 0 }); });
    window.addEventListener('scroll', update, { passive: true });
    update();
    document.body.appendChild(button);
}
