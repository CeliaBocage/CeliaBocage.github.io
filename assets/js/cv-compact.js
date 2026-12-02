// CV sur téléphone : les détails sont repliés, un toucher les déplie
(function () {
    var media = window.matchMedia('(max-width: 700px)');

    function setup() {
        var blocks = document.querySelectorAll('.cv-main-content .cv-item, .intro-block');
        blocks.forEach(function (block) {
            var hasDetails = block.classList.contains('intro-block')
                || block.querySelector('ul');
            if (!hasDetails || block.dataset.compact) {
                return;
            }
            block.dataset.compact = '1';
            block.classList.add('cv-foldable');
            block.setAttribute('aria-expanded', 'false');
            block.addEventListener('click', function (event) {
                if (!media.matches || event.target.closest('a')) {
                    return;
                }
                var open = block.classList.toggle('is-open');
                block.setAttribute('aria-expanded', open ? 'true' : 'false');
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
})();
