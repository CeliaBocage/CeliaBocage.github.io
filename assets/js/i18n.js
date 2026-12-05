// ===== Langue de la page =====
// Le site existe en français (/…) et en anglais (/en/…). Les pages anglaises
// sont générées par scripts/build-en.js ; ce script fournit aux autres la
// langue courante, la traduction des textes écrits en JavaScript et le lien
// vers l'autre version. Chargé dans le <head>, avant tous les autres.
(function () {
    var path = window.location.pathname;
    var english = /^\/en(\/|$)/.test(path);
    var lang = english ? 'en' : 'fr';

    // Textes de l'interface, indexés par leur version française.
    var EN = {
        // Navigation et pied de page
        'Mentions légales et confidentialité': 'Legal notice and privacy',
        'Aller au contenu': 'Skip to content',
        'Sur cette page': 'On this page',
        'Pages voisines': 'Neighbouring pages',
        '← Précédent': '← Previous',
        'Suivant →': 'Next →',
        'Revenir en haut de la page': 'Back to top',
        'Fermer le menu': 'Close menu',
        'Menu': 'Menu',
        '✕ Fermer': '✕ Close',
        '☰ Menu': '☰ Menu',
        'Passer en mode clair': 'Switch to light mode',
        'Passer en mode sombre': 'Switch to dark mode',
        // Contact
        'Envoi...': 'Sending...',
        'Envoyer': 'Send',
        'Message envoyé avec succès !': 'Message sent!',
        'Erreur lors de l\'envoi.': 'Sending failed.',
        'Impossible de contacter le serveur.': 'Could not reach the server.',
        // Cartes, fiches et publications
        'Formations': 'Education',
        'Expériences': 'Experience',
        'Projets': 'Projects',
        'Vie associative': 'Volunteering',
        'Passions': 'Interests',
        'Repères': 'Overview',
        'Langages': 'Languages',
        'Outils': 'Tools',
        'Thèmes': 'Topics',
        'Contexte': 'Context',
        'Catégorie': 'Category',
        'Bibliothèques': 'Libraries',
        'Tags': 'Tags',
        'Réinitialiser': 'Reset',
        'Charger plus': 'Load more',
        'Voir le site ↗': 'Visit the site ↗',
        'Aucune publication pour le moment.': 'No posts yet.',
        'Impossible de charger les publications.': 'Could not load the posts.',
        'Publication introuvable.': 'Post not found.',
        'Aucun contenu pour le moment.': 'Nothing here yet.',
        'Impossible de charger le contenu.': 'Could not load the content.',
        'Fiche introuvable.': 'Page not found.',
        // Sélecteur de langue
        'Read in English': 'Lire en français',
    };

    function t(text) {
        return english && Object.prototype.hasOwnProperty.call(EN, text) ? EN[text] : text;
    }

    // Adresse de la même page dans l'autre langue, requête et ancre comprises.
    function alternateUrl() {
        var target;
        if (english) {
            target = path.replace(/^\/en(?=\/|$)/, '') || '/';
        } else {
            target = path === '/' || path === '/index.html' ? '/en' : '/en' + path;
        }
        return target + window.location.search + window.location.hash;
    }

    // Lien interne absolu dans la langue de la page : '/navigation/cv' devient
    // '/en/navigation/cv' sur une page anglaise.
    function localPath(target) {
        if (!english || !/^\/(?!\/)/.test(target) || /^\/en(\/|$)/.test(target)) return target;
        return target === '/' ? '/en' : '/en' + target;
    }

    window.LANG = lang;
    window.LOCALE = english ? 'en-GB' : 'fr-FR';
    window.t = t;
    window.localPath = localPath;

    function addSwitch() {
        var spot = document.querySelector('.home-nav ul, .cvm-bar, .site-wrapper > header');
        if (!spot || spot.querySelector('.lang-switch')) return;
        var link = document.createElement('a');
        link.className = 'lang-switch';
        link.href = alternateUrl();
        link.hreflang = english ? 'fr' : 'en';
        link.lang = english ? 'fr' : 'en';
        link.textContent = english ? 'FR' : 'EN';
        link.setAttribute('aria-label', t('Read in English'));
        link.title = link.getAttribute('aria-label');
        // L'ancre peut changer après le chargement (sommaire du CV).
        link.addEventListener('click', function () { link.href = alternateUrl(); });
        if (spot.tagName === 'UL') {
            // Accueil : juste avant le bouton Contact.
            var item = document.createElement('li');
            item.appendChild(link);
            spot.insertBefore(item, spot.lastElementChild);
        } else if (spot.classList.contains('cvm-bar')) {
            // CV express : à gauche du bouton de thème.
            spot.insertBefore(link, spot.querySelector('.theme-toggle'));
        } else {
            // Barre latérale : placé en absolu, à côté du bouton de thème.
            link.classList.add('lang-switch-sidebar');
            spot.appendChild(link);
        }
    }

    document.addEventListener('DOMContentLoaded', addSwitch);
}());
