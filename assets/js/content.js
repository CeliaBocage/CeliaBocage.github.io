// ===== Textes modifiables depuis l'espace admin =====
// Chaque élément marqué data-edit="clé" garde son HTML d'origine comme valeur
// par défaut. Si la base (table site_content) contient une valeur pour cette
// clé, elle remplace le contenu de l'élément. Sans réseau ou sans valeur, la
// page reste telle qu'elle est écrite dans le fichier.
//
// La dernière version reçue est gardée en localStorage et appliquée dès le
// chargement, pour éviter de voir l'ancien texte clignoter avant le nouveau.
(function () {
    var API = '/api/content';
    var CACHE_KEY = 'site_content';
    var originals = new WeakMap();

    function blocks() {
        return document.querySelectorAll('[data-edit]');
    }

    // Sur les pages anglaises, seules les clés préfixées « en. » s'appliquent :
    // un texte français modifié dans l'admin ne remplace pas sa traduction.
    var PREFIX = window.LANG === 'en' ? 'en.' : '';

    function apply(map) {
        blocks().forEach(function (el) {
            if (!originals.has(el)) originals.set(el, el.innerHTML);
            var key = PREFIX + el.dataset.edit;
            // La valeur venue de la base est du HTML : on la nettoie. Le texte
            // d'origine, lui, vient du fichier et reste tel quel.
            var value = map && Object.prototype.hasOwnProperty.call(map, key)
                && typeof map[key] === 'string'
                ? window.sanitizeHtml(map[key])
                : originals.get(el);
            if (typeof value === 'string' && el.innerHTML !== value) el.innerHTML = value;
        });
    }

    function readCache() {
        try {
            return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        } catch (e) {
            return null;
        }
    }

    // Exposé pour l'aperçu de l'admin, qui affiche la page avec ses brouillons.
    window.siteContent = {
        apply: apply,
        original: function (el) { return originals.has(el) ? originals.get(el) : el.innerHTML; },
    };

    if (!blocks().length) return;
    // L'aperçu de l'admin pilote lui-même ce qui est affiché.
    var preview = /[?&]admin_preview=1/.test(window.location.search);
    if (!preview) apply(readCache());

    fetch(API)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (map) {
            if (!map || typeof map !== 'object') return;
            try { localStorage.setItem(CACHE_KEY, JSON.stringify(map)); } catch (e) { /* stockage plein */ }
            if (!preview) apply(map);
            document.dispatchEvent(new CustomEvent('site-content', { detail: map }));
        })
        .catch(function () { /* hors ligne : la page garde son texte */ });
}());
