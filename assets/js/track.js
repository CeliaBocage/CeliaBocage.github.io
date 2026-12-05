// ===== Mesure d'audience =====
// Chargé par toutes les pages publiques, avant api.js (qui reprend
// getSessionCode pour le formulaire de contact). Les données envoyées sont
// décrites dans navigation/mentions-legales.html.
(() => {
  const URL_VISITS = '/api/visits';
  // Code anonyme du navigateur. En localStorage et non en sessionStorage, sinon
  // chaque onglet compterait pour un visiteur différent.
  const SESSION_KEY = 'session_code';
  const VISIT_KEY = 'visit_key';
  // Posé à la connexion à l'admin, ou à la main avec ?notrack=1 / ?notrack=0.
  const NO_TRACK_KEY = 'no_track';
  // Au-delà de cette inactivité, un retour compte comme une nouvelle visite.
  const VISIT_GAP = 30 * 60 * 1000;
  const SECTIONS = ['cv', 'formations', 'experiences', 'projets', 'vie-associative', 'passions', 'posts'];

  const randomCode = () => Math.random().toString(36).substring(2, 10);

  // L'identifiant est renouvelé au bout de 13 mois, comme les statistiques
  // sont effacées : on ne suit pas un navigateur au-delà.
  const BORN_KEY = 'session_born';
  const SESSION_LIFE = 395 * 24 * 60 * 60 * 1000;

  function getSessionCode() {
    let code = localStorage.getItem(SESSION_KEY);
    const born = Number(localStorage.getItem(BORN_KEY));
    if (!born) localStorage.setItem(BORN_KEY, String(Date.now()));
    else if (Date.now() - born > SESSION_LIFE) {
      code = null;
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.setItem(BORN_KEY, String(Date.now()));
    }
    if (!code) {
      code = sessionStorage.getItem(SESSION_KEY) || randomCode();
      localStorage.setItem(SESSION_KEY, code);
    }
    return code;
  }

  // Identifiant de la visite en cours, partagé entre les onglets.
  function getVisitKey() {
    let visit = null;
    try { visit = JSON.parse(localStorage.getItem(VISIT_KEY)); } catch { /* illisible */ }
    if (!visit || Date.now() - visit.seen > VISIT_GAP) visit = { key: randomCode() + randomCode() };
    visit.seen = Date.now();
    localStorage.setItem(VISIT_KEY, JSON.stringify(visit));
    return visit.key;
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('notrack') === '1') localStorage.setItem(NO_TRACK_KEY, '1');
  else if (params.get('notrack') === '0') localStorage.removeItem(NO_TRACK_KEY);

  function isNoTrack() {
    try { return localStorage.getItem(NO_TRACK_KEY) === '1'; } catch { return false; }
  }

  function currentPage() {
    if (document.body.classList.contains('lost')) return '404';
    const path = window.location.pathname;
    // Une fiche compte pour la rubrique dont elle vient.
    if (path.includes('/fiche')) {
      const from = params.get('page');
      return SECTIONS.includes(from) ? from : 'home';
    }
    // Pages cachées : le CTF (/admin, à ne pas confondre avec l'espace admin
    // de /navigation/admin, qui ne charge pas ce script) et le jeu.
    if (/^\/admin(\.html)?$/.test(path)) return 'ctf';
    if (/^\/iqwack(\.html)?$/.test(path)) return 'iqwack';
    if (/^\/sbom(\.html)?$/.test(path)) return 'sbom';
    if (path.includes('mentions-legales')) return 'mentions-legales';
    if (path.includes('cv-mobile')) return 'cv-mobile';
    return SECTIONS.find((name) => path.includes(`/${name}`)) || 'home';
  }

  // Adresse consultée, réduite aux seuls paramètres qui désignent un contenu.
  function currentPath() {
    const kept = new URLSearchParams();
    for (const key of ['page', 'id', 'slug']) {
      if (params.has(key)) kept.set(key, params.get(key));
    }
    const query = kept.toString();
    return window.location.pathname.replace(/\.html$/, '') + (query ? `?${query}` : '');
  }

  const page = currentPage();

  function send(query, body) {
    return fetch(`${URL_VISITS}?${query}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    });
  }

  const signalQuery = (type) => `type=${type}&page=${page}&session=${getSessionCode()}`;

  function trackEvent(type, target) {
    if (isNoTrack()) return;
    send(signalQuery('event'), { type, target, visit: getVisitKey() }).catch(() => {});
  }

  // Une seule fois par page vue (sections lues, formulaire commencé…).
  const already = new Set();
  function trackOnce(type, target) {
    const key = `${type}|${target}`;
    if (already.has(key)) return;
    already.add(key);
    trackEvent(type, target);
  }

  // ---- Temps passé (onglet visible seulement) et profondeur de lecture ------

  let viewId = null;
  let lastSent = '';
  let seconds = 0;
  let visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
  let deepest = 0;

  function measureScroll() {
    const height = document.documentElement.scrollHeight;
    if (!height) return;
    const seen = (window.scrollY + window.innerHeight) / height;
    deepest = Math.max(deepest, Math.min(100, Math.round(seen * 100)));
  }

  // Temps de chargement complet de la page, en millisecondes.
  function loadTime() {
    const [nav] = performance.getEntriesByType ? performance.getEntriesByType('navigation') : [];
    return nav && nav.loadEventEnd > 0 ? Math.round(nav.loadEventEnd) : null;
  }

  function flush() {
    if (visibleSince) seconds += (Date.now() - visibleSince) / 1000;
    visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
    if (!viewId) return;
    measureScroll();
    const measure = { id: viewId, seconds: Math.round(seconds), scroll: deepest, load: loadTime() };
    // Rien de neuf depuis le dernier envoi : inutile d'appeler le serveur.
    if (JSON.stringify(measure) === lastSent) return;
    lastSent = JSON.stringify(measure);
    send(signalQuery('ping'), measure).catch(() => {});
  }

  function trackView() {
    const showCount = (data) => {
      const el = document.getElementById('visit-count');
      if (el && typeof data.count === 'number') el.textContent = data.count;
    };

    // Visite exclue : rien n'est enregistré, le compteur est seulement lu.
    if (isNoTrack()) {
      fetch(`${URL_VISITS}?page=${page}`).then((r) => r.json()).then(showCount).catch(() => {});
      return;
    }

    let referrer = '';
    try { referrer = new URL(document.referrer).hostname; } catch { /* accès direct */ }

    send(`page=${page}&session=${getSessionCode()}`, {
      visit: getVisitKey(),
      path: currentPath(),
      referrer,
      source: params.get('utm_source'),
      medium: params.get('utm_medium'),
      campaign: params.get('utm_campaign'),
      screen: `${window.screen.width}×${window.screen.height}`,
      lang: navigator.language,
      theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'Sombre' : 'Clair',
      connection: navigator.connection?.effectiveType || null,
    })
      .then((r) => r.json())
      .then((data) => {
        viewId = data.id || null;
        showCount(data);
      })
      .catch(() => {});

    window.addEventListener('scroll', measureScroll, { passive: true });
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    // Premier envoi dès la page chargée : la durée de chargement est connue.
    window.addEventListener('load', () => setTimeout(flush, 0));
    watchSections();
  }

  // Titres de section (h2) affichés à l'écran : jusqu'où lit-on vraiment ?
  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
        const title = entry.target.textContent.replace(/\s+/g, ' ').trim().slice(0, 80);
        if (title) trackOnce('section', title);
        observer.unobserve(entry.target);
      });
    });
    // Les cartes et posts arrivent après coup : on relit les titres plus tard.
    const observe = () => document.querySelectorAll('main h2, .cv-section h2').forEach((h) => {
      if (!h.dataset.watched) { h.dataset.watched = '1'; observer.observe(h); }
    });
    observe();
    setTimeout(observe, 2000);
  }

  // ---- Actions --------------------------------------------------------------

  function describeLink(link) {
    const url = new URL(link.href, window.location.href);
    if (url.protocol === 'mailto:') return ['email', url.pathname];
    if (url.protocol === 'tel:') return ['phone', url.pathname];
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    const file = decodeURIComponent(url.pathname.split('/').pop());
    if (/\.pdf$/i.test(file)) return [/\bcv\b/i.test(file) ? 'cv' : 'file', file];
    if (url.hostname !== window.location.hostname) return ['outbound', url.hostname + url.pathname];
    return null;
  }

  function onClick(event) {
    const link = event.target.closest && event.target.closest('a[href]');
    const found = link && describeLink(link);
    if (found) trackEvent(...found);
    const target = event.target.closest && event.target;
    if (!target) return;
    // Bascule de thème : le nouveau thème est appliqué après ce clic.
    if (target.closest('.theme-toggle')) {
      setTimeout(() => trackEvent('theme', document.documentElement.getAttribute('data-theme') === 'dark' ? 'Sombre' : 'Clair'), 0);
    }
    // Filtre activé (pas désactivé) sur une page de cartes.
    const chip = target.closest('.filter-chip');
    if (chip && !chip.classList.contains('active')) trackEvent('filter', `${chip.dataset.cat} : ${chip.dataset.tag}`);
  }

  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
  window.addEventListener('beforeprint', () => trackEvent('print', page));
  // Copier un texte (adresse, nom d'entreprise…) : on note le sujet, pas le texte.
  document.addEventListener('copy', () => {
    const node = window.getSelection()?.anchorNode;
    const block = node && (node.nodeType === 1 ? node : node.parentElement)?.closest('section, article, header, li');
    const heading = block?.querySelector('h1, h2, h3');
    trackOnce('copy', (heading ? heading.textContent : page).replace(/\s+/g, ' ').trim().slice(0, 80));
  });
  // Formulaire de contact commencé : comparé aux envois, il mesure l'abandon.
  document.addEventListener('focusin', (event) => {
    if (event.target.closest && event.target.closest('#contact-form')) trackOnce('form', page);
  });

  window.getSessionCode = getSessionCode;
  window.trackEvent = trackEvent;

  trackView();
})();
