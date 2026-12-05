const CACHE_NAME = 'portfolio-v41';
const CACHE_DURATION = 60 * 60 * 1000; // 1 heure en ms

// Sur l'ancien hote, redirige vers celiabocage.com, ce service worker ne sert
// qu'a se retirer : sans cela, les visiteurs deja venus restent sur les pages
// en cache et ne voient jamais la redirection.
const RETIRED = self.location.hostname === 'celia-bocage-github-io.vercel.app';

async function retire() {
    await self.clients.claim();
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
    await self.registration.unregister();
    const windows = await self.clients.matchAll({ type: 'window' });
    // Sans await : la navigation attend la fin de l'activation.
    windows.forEach((client) => client.navigate(client.url));
}

const PRECACHE_URLS = [
    '/',
    '/navigation/cv',
    '/navigation/cv-mobile',
    '/assets/css/cv-mobile.css',
    '/assets/js/cv-compact.js',
    '/assets/css/home.css',
    '/navigation/formations',
    '/navigation/experiences',
    '/navigation/projets',
    '/navigation/vie-associative',
    '/navigation/passions',
    '/navigation/posts',
    '/navigation/fiche',
    '/assets/js/fiche.js',
    '/assets/css/style.css',
    '/assets/css/page-nav.css',
    '/assets/css/base.css',
    '/assets/css/navigation.css',
    '/assets/css/sidebar.css',
    '/assets/css/cv-content.css',
    '/assets/css/contact.css',
    '/assets/css/filters.css',
    '/assets/css/footer.css',
    '/assets/css/responsive.css',
    '/assets/css/cards.css',
    '/assets/css/posts.css',
    '/assets/js/main.js',
    '/assets/js/track.js',
    '/assets/js/api.js',
    '/assets/js/vendor/purify.min.js',
    '/assets/js/sanitize.js',
    '/assets/js/content.js',
    '/assets/js/i18n.js',
    '/assets/js/posts-page.js',
    '/assets/js/cv-mobile.js',
    '/assets/Images/duck.svg',
    '/assets/js/ducks.js',
    '/assets/js/happenings.js',
    '/assets/css/ducks.css',
    '/assets/css/theme.css',
    '/assets/js/theme.js',
    '/assets/css/shell.css',
    '/assets/js/shell/files.js',
    '/assets/js/shell/vfs.js',
    '/assets/js/shell/commands.js',
    '/assets/js/shell/terminal.js',
    '/assets/css/vim.css',
    '/assets/js/vim.js'
];

// Installation : pre-cache des ressources principales
self.addEventListener('install', (event) => {
    if (RETIRED) {
        self.skipWaiting();
        return;
    }
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
    );
    self.skipWaiting();
});

// Activation : nettoyage des anciens caches
self.addEventListener('activate', (event) => {
    if (RETIRED) {
        event.waitUntil(retire());
        return;
    }
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

// Fetch : le réseau d'abord pour l'API, les pages, les scripts et les styles
// (une mise à jour est visible tout de suite), le cache d'abord pour le reste.
self.addEventListener('fetch', (event) => {
    // Ignorer les requetes non-GET
    if (RETIRED || event.request.method !== 'GET') return;

    // Ne pas cacher les appels API, toujours aller au reseau
    const url = new URL(event.request.url);
    if (url.hostname !== location.hostname) return;

    // Meme domaine : les appels /api/ ne doivent jamais etre caches (donnees fraiches)
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(fetch(event.request));
        return;
    }

    event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
            const cached = await cache.match(event.request);
            // Pages et code : le cache ne sert que hors ligne.
            const isCode = ['document', 'script', 'style'].includes(event.request.destination);

            if (cached && !isCode) {
                const cachedTime = cached.headers.get('sw-cache-time');
                // Sans horodatage (entree du pre-cache), l'age est inconnu : expiree.
                const isExpired = !cachedTime || (Date.now() - Number(cachedTime)) > CACHE_DURATION;

                if (!isExpired) {
                    return cached;
                }
            }

            // Cache absent ou expire : fetch reseau
            try {
                const response = await fetch(event.request);

                if (response.ok) {
                    // Cloner la reponse et ajouter un timestamp
                    const headers = new Headers(response.headers);
                    headers.set('sw-cache-time', String(Date.now()));

                    const timedResponse = new Response(await response.clone().blob(), {
                        status: response.status,
                        statusText: response.statusText,
                        headers: headers
                    });

                    cache.put(event.request, timedResponse);
                }

                return response;
            } catch (err) {
                // Hors-ligne : retourner le cache meme expire
                if (cached) return cached;
                throw err;
            }
        })
    );
});
