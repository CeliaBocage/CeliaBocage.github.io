// Mode sombre : chargé dans le <head> pour appliquer le thème avant l'affichage
(function () {
    var KEY = 'theme';
    var root = document.documentElement;
    var media = window.matchMedia('(prefers-color-scheme: dark)');

    function stored() {
        try {
            return localStorage.getItem(KEY);
        } catch (e) {
            return null;
        }
    }

    function current() {
        return stored() || (media.matches ? 'dark' : 'light');
    }

    function apply(theme) {
        root.setAttribute('data-theme', theme);
        document.querySelectorAll('.theme-toggle').forEach(function (btn) {
            var dark = theme === 'dark';
            btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
            var label = dark ? 'Passer en mode clair' : 'Passer en mode sombre';
            btn.setAttribute('aria-label', window.t ? window.t(label) : label);
            btn.title = btn.getAttribute('aria-label');
        });
    }

    apply(current());

    // Suit le réglage du système tant que l'utilisateur n'a rien choisi
    media.addEventListener('change', function () {
        if (!stored()) {
            apply(current());
        }
    });

    var ICONS =
        '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>' +
        '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

    document.addEventListener('DOMContentLoaded', function () {
        // Pages internes : bouton ajouté en haut de la barre latérale
        var sidebar = document.querySelector('.site-wrapper > header');
        if (sidebar && !sidebar.querySelector('.theme-toggle')) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'theme-toggle theme-toggle-sidebar';
            sidebar.appendChild(b);
        }

        document.querySelectorAll('.theme-toggle').forEach(function (btn) {
            btn.innerHTML = ICONS;
            btn.addEventListener('click', function () {
                var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                try {
                    localStorage.setItem(KEY, next);
                } catch (e) {
                    // stockage indisponible : le choix vaut pour la page
                }
                apply(next);
            });
        });
        apply(current());
    });
})();
