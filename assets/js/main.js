document.getElementById('year').textContent = new Date().getFullYear();

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
}

document.addEventListener('DOMContentLoaded', function() {

    // Surligne la page courante dans le menu
    document.querySelectorAll('#menuList a').forEach(function(link) {
        if (link.pathname === window.location.pathname) {
            link.setAttribute('aria-current', 'page');
        }
    });

    const toggleButton = document.querySelector('.menu-toggle');
    const navList = document.querySelector('nav ul');

    if (toggleButton && navList) {

        toggleButton.addEventListener('click', function() {

            navList.classList.toggle('open');

            if (navList.classList.contains('open')) {
                toggleButton.textContent = "\u2715 Fermer";
            } else {
                toggleButton.textContent = "\u2630 Menu";
            }
        });
    }
});
