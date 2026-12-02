// ===== Nettoyage du HTML volontaire =====
// Certains champs contiennent du HTML exprès (articles, descriptions, titres de
// cartes avec un lien, textes des pages). Ils passent par DOMPurify
// (assets/js/vendor/purify.min.js) au lieu d'être échappés. Sans la
// bibliothèque, rien n'est interprété : le HTML ressort sous forme de texte.
(function () {
    function asText(value) {
        var div = document.createElement('div');
        div.textContent = value;
        return div.innerHTML;
    }

    function purify(html, options) {
        var value = String(html == null ? '' : html);
        return window.DOMPurify ? window.DOMPurify.sanitize(value, options) : asText(value);
    }

    // `target` est retiré par défaut, or les liens du site s'ouvrent avec.
    window.sanitizeHtml = function (html) {
        return purify(html, { ADD_ATTR: ['target'] });
    };

    // Titres : uniquement de la mise en forme en ligne et des liens.
    window.sanitizeTitle = function (html) {
        return purify(html, {
            ALLOWED_TAGS: ['a', 'strong', 'em', 'b', 'i', 'br', 'code', 'span', 'sup', 'sub'],
            ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'style'],
            ALLOW_DATA_ATTR: false,
            ALLOW_ARIA_ATTR: false,
        });
    };
}());
