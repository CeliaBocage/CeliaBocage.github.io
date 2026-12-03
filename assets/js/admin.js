// ===== Admin – tableau de bord =====
// Le mot de passe est saisi à la connexion, gardé en sessionStorage (effacé à la
// fermeture de l'onglet) et envoyé dans le header `x-admin-password` à chaque appel.
//
// Tout ce qui s'affiche sur le site se modifie ici :
//   - Textes des pages : chaque bloc marqué data-edit="clé" dans le HTML du site.
//     Le HTML du fichier reste la valeur d'origine ; la table site_content la
//     remplace (api/content.js, appliqué par assets/js/content.js).
//   - Cartes et publications : tables cards et posts.
// L'état de navigation vit dans l'URL (#pages/cv/cv.intro, #cards/12…) :
// rechargement et bouton « précédent » gardent la position.

const API_BASE = '/api';
const PW_KEY = 'admin_pw';
const BLOCK_DRAFTS_KEY = 'admin_block_drafts';
const DRAFT_PREFIX = 'admin_draft:';
const RTE_MODE_KEY = 'admin_rte_mode';
const TABS = ['overview', 'pages', 'cards', 'posts', 'messages', 'visits'];
const LIST_KEYS = ['category', 'languages', 'tools', 'libraries', 'tags'];

// Pages du site dont les textes sont modifiables. `path` est relatif à
// /navigation/, où vit l'admin.
const SITE_PAGES = [
  { id: 'home', label: 'Accueil', path: '/' },
  { id: 'cv', label: 'CV', path: 'cv' },
  { id: 'cv-mobile', label: 'CV express', path: 'cv-mobile' },
  { id: 'formations', label: 'Formations', path: 'formations', cards: true },
  { id: 'experiences', label: 'Expériences', path: 'experiences', cards: true },
  { id: 'projets', label: 'Projets', path: 'projets', cards: true },
  { id: 'vie-associative', label: 'Vie associative', path: 'vie-associative', cards: true },
  { id: 'passions', label: 'Passions', path: 'passions', cards: true },
  { id: 'posts', label: 'Publications', path: 'posts', posts: true },
];
const CARD_PAGES = SITE_PAGES.filter(p => p.cards);
const pageById = (id) => SITE_PAGES.find(p => p.id === id);

// Noms lisibles des blocs qui n'ont pas de titre à eux.
const BLOCK_LABELS = {
  'site.subtitle': 'Sous-titre sous le logo (toutes les pages)',
  'home.kicker': 'Surtitre', 'home.name': 'Nom', 'home.role': 'Présentation',
  'home.actions': 'Boutons principaux', 'home.profile': 'Terminal « profil »',
  'home.stats': 'Chiffres clés', 'home.featured': 'Projet phare',
  'home.explore.title': 'Titre de la section', 'home.contact.title': 'Titre',
  'home.contact.text': 'Phrase d\'accroche', 'home.contact.links': 'Boutons de contact',
  'cv.name': 'Nom', 'cv.tagline': 'Accroche sous le nom', 'cv.intro': 'Paragraphe de présentation',
  'cv.badges': 'Badges sous le monogramme', 'cv.contact': 'Coordonnées',
  'cv.languages': 'Langues', 'cv.passions': 'Passions', 'cv.versions': 'Autres versions du CV',
  'cvm.name': 'Nom', 'cvm.role': 'Poste', 'cvm.sub': 'Formation', 'cvm.facts': 'Infos rapides',
  'cvm.actions': 'Boutons de contact',
};

const getPw = () => sessionStorage.getItem(PW_KEY) || '';
const setPw = (pw) => sessionStorage.setItem(PW_KEY, pw);
const clearPw = () => sessionStorage.removeItem(PW_KEY);
const $ = (id) => document.getElementById(id);

// Données chargées une fois, réutilisées par tous les onglets.
const cache = { posts: null, cards: null, visits: null, messages: null, content: null, contentMeta: null };
const ui = {
  postsFilter: 'all',
  cardsFilter: 'all',
  page: 'home',          // page affichée dans « Textes des pages »
  block: null,           // clé du bloc sélectionné
  framePage: null,       // page actuellement chargée dans l'aperçu
  blockEditor: null,     // éditeur riche du bloc sélectionné
  blockDrafts: loadJson(localStorage, BLOCK_DRAFTS_KEY, {}),
  contentApiMissing: false,
  pendingNew: null,      // données d'une copie à ouvrir dans l'éditeur
};
const blocks = { list: [], byKey: new Map(), ready: null };

// ---- Helpers ----------------------------------------------------------------

function loadJson(storage, key, fallback) {
  try { return JSON.parse(storage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function parseList(json) {
  if (Array.isArray(json)) return json;
  try { const v = JSON.parse(json || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}

function normalize(str) {
  return String(str ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function matches(item, query, keys) {
  if (!query) return true;
  const q = normalize(query);
  return keys.some(k => normalize(item[k]).includes(q));
}

function htmlToText(html) {
  // DOMParser donne un document inerte : rien n'y est chargé ni exécuté.
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  return doc.body.textContent.replace(/\s+/g, ' ').trim();
}

function truncate(str, n) {
  return str.length > n ? `${str.slice(0, n - 1)}…` : str;
}

function slugify(str) {
  return normalize(str).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

function niceCase(str) {
  const s = str.replace(/\s+/g, ' ').trim();
  if (s && s === s.toUpperCase()) return s.charAt(0) + s.slice(1).toLowerCase();
  return s;
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

function formatDateTime(value) {
  if (!value) return '';
  const d = new Date(String(value).replace(' ', 'T') + (/Z|[+-]\d\d:?\d\d$/.test(value) ? '' : 'Z'));
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function api(path, opts = {}) {
  const headers = { 'x-admin-password': getPw(), ...(opts.headers || {}) };
  if (opts.body) headers['Content-Type'] = 'application/json';
  return fetch(`${API_BASE}${path}`, { ...opts, headers });
}

async function fetchJson(key, path) {
  const res = await api(path);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  cache[key] = await res.json();
  return cache[key];
}

// La table des textes n'existe qu'une fois api/content.js déployé : sans lui,
// on travaille avec les textes d'origine et on prévient à l'enregistrement.
async function loadContent() {
  try {
    const res = await api('/content?meta=1');
    if (res.status === 404) throw new Error('missing');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    cache.contentMeta = await res.json();
    ui.contentApiMissing = false;
  } catch (e) {
    cache.contentMeta = [];
    ui.contentApiMissing = e.message === 'missing' || e instanceof TypeError;
  }
  cache.content = Object.fromEntries(cache.contentMeta.map(r => [r.key, r.value]));
  return cache.content;
}

const loaders = {
  posts: () => fetchJson('posts', '/posts?all=1'),
  cards: () => fetchJson('cards', '/cards'),
  visits: () => fetchJson('visits', '/visits?stats=1'),
  messages: () => fetchJson('messages', '/contact'),
  content: loadContent,
};

async function ensure(key, force = false) {
  if (!force && cache[key]) return cache[key];
  return loaders[key]();
}

let toastTimer;
function toast(msg, isError = false) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast show' + (isError ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast'; }, isError ? 5000 : 3000);
}

function updateCounts() {
  if (cache.posts) $('count-posts').textContent = cache.posts.length;
  if (cache.cards) $('count-cards').textContent = cache.cards.length;
  if (cache.messages) $('count-messages').textContent = cache.messages.length;
  const drafts = Object.keys(ui.blockDrafts).length;
  const pagesCount = $('count-pages');
  pagesCount.textContent = drafts ? `${drafts} non enregistré${drafts > 1 ? 's' : ''}` : '';
  pagesCount.classList.toggle('warn', drafts > 0);
}

function postUrl(p) { return `posts?slug=${encodeURIComponent(p.slug)}`; }
function cardUrl(c) { return `${encodeURIComponent(c.page)}`; }

// ---- Connexion --------------------------------------------------------------

async function checkAuth() {
  if (!getPw()) return false;
  try {
    const res = await api('/posts?authcheck=1');
    if (!res.ok) return false;
    const data = await res.json();
    return data.authenticated === true;
  } catch { return false; }
}

async function doLogin(e) {
  e.preventDefault();
  const err = $('login-error');
  err.textContent = '';
  setPw($('login-pw').value);
  try {
    const res = await api('/posts?authcheck=1');
    if (!res.ok) {
      clearPw();
      err.textContent = res.status === 429
        ? 'Trop de tentatives : réessayez dans 15 minutes.'
        : `Erreur serveur (${res.status}).`;
      return;
    }
    const data = await res.json();
    if (data.authenticated === true) {
      showApp();
    } else {
      clearPw();
      err.textContent = 'Mot de passe incorrect.';
    }
  } catch {
    clearPw();
    err.textContent = 'Impossible de contacter le serveur (réseau/CORS).';
  }
}

function logout() {
  if (hasUnsavedWork() && !confirm('Des modifications ne sont pas enregistrées. Se déconnecter quand même ?')) return;
  clearPw();
  location.hash = '';
  location.reload();
}

function showApp() {
  // Ce navigateur est celui de l'administratrice : ses propres passages sur le
  // site ne doivent pas gonfler les statistiques. Le drapeau est lu par
  // assets/js/api.js, et se retire avec ?notrack=0 sur n'importe quelle page.
  try { localStorage.setItem('no_track', '1'); } catch { /* stockage refusé */ }
  $('login-screen').hidden = true;
  $('app').hidden = false;
  blocks.ready = scanPages();
  Promise.allSettled(Object.keys(loaders).map(k => ensure(k))).then(updateCounts);
  route();
}

// ---- Découverte des blocs modifiables ------------------------------------------
// Chaque page du site est lue telle qu'elle est servie : ses éléments
// data-edit donnent la liste des blocs, leur texte d'origine et leur place.

function blockLabel(el, key) {
  if (BLOCK_LABELS[key]) return BLOCK_LABELS[key];
  if (key.endsWith('.title') && /^h1$/i.test(el.tagName)) return 'Titre de la page';
  if (key.endsWith('.intro')) return 'Introduction';
  if (key.startsWith('home.explore.')) {
    const card = el.closest('a');
    const h3 = card && card.querySelector('h3');
    return `Carte « ${h3 ? h3.textContent.trim() : key.split('.').pop()} »`;
  }
  const heading = el.querySelector('h1, h2, h3, h4');
  if (heading) return niceCase(heading.textContent);
  const own = el.textContent.replace(/\s+/g, ' ').trim();
  return own ? truncate(niceCase(own), 70) : key;
}

function blockSection(el, h2s) {
  let section = '';
  for (const h of h2s) {
    if (el === h || el.contains(h)) continue;
    // eslint-disable-next-line no-bitwise
    if (h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) section = h.textContent;
    else break;
  }
  if (el.closest('header') || !section) return 'En-tête';
  return niceCase(section);
}

async function scanPages() {
  blocks.list = [];
  blocks.byKey.clear();
  await Promise.all(SITE_PAGES.map(async (pg) => {
    try {
      const html = await fetch(pg.path, { cache: 'no-cache' }).then(r => r.text());
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const h2s = [...doc.querySelectorAll('h2')];
      pg.title = (doc.querySelector('title')?.textContent || pg.label).replace(/^Célia Bocage\s*[–-]\s*/, '');
      pg.blocks = [...doc.querySelectorAll('[data-edit]')].map((el) => ({
        key: el.dataset.edit,
        page: pg.id,
        original: el.innerHTML,
        label: blockLabel(el, el.dataset.edit),
        section: blockSection(el, h2s),
        inline: /^(H1|H2|H3|H4|P|SPAN|A)$/.test(el.tagName) && !el.querySelector('p, ul, div, section'),
      }));
    } catch {
      pg.blocks = [];
    }
  }));
  for (const pg of SITE_PAGES) {
    for (const b of pg.blocks) {
      blocks.list.push(b);
      const known = blocks.byKey.get(b.key);
      if (known) known.pages.push(pg.id);
      else blocks.byKey.set(b.key, { ...b, pages: [pg.id] });
    }
  }
}

const savedValue = (key) => {
  const b = blocks.byKey.get(key);
  return cache.content && key in cache.content ? cache.content[key] : (b ? b.original : '');
};
const blockValue = (key) => (key in ui.blockDrafts ? ui.blockDrafts[key] : savedValue(key));
const isModified = (key) => !!cache.content && key in cache.content
  && cache.content[key] !== blocks.byKey.get(key)?.original;
const hasDraft = (key) => key in ui.blockDrafts;

function persistBlockDrafts() {
  try { localStorage.setItem(BLOCK_DRAFTS_KEY, JSON.stringify(ui.blockDrafts)); } catch { /* plein */ }
}

function hasUnsavedWork() {
  return Object.keys(ui.blockDrafts).length > 0 || (!$('editor').hidden && editor.dirty);
}

// ---- Routage ----------------------------------------------------------------

function parseHash() {
  const [tab, a, b] = location.hash.slice(1).split('/').map(s => decodeURIComponent(s || ''));
  return { tab: TABS.includes(tab) ? tab : 'overview', a: a || null, b: b || null };
}

function setHash(hash, replace = false) {
  if (location.hash === hash) return;
  if (replace) history.replaceState(null, '', hash);
  else location.hash = hash;
}

async function route() {
  const r = parseHash();
  const wantsEditor = (r.tab === 'cards' || r.tab === 'posts') && r.a;
  if (!$('editor').hidden) {
    const same = wantsEditor && editor.kind === r.tab.slice(0, -1) && String(editor.data.id || 'new') === r.a;
    if (same) return;
    if (!closeEditor({ fromRoute: true })) {
      history.replaceState(null, '', editor.hash);
      return;
    }
  }
  showTab(r.tab);
  if (r.tab === 'pages') {
    if (r.a && pageById(r.a)) ui.page = r.a;
    ui.block = r.b;
  }
  await renderTab(r.tab);
  if (wantsEditor) openEditorFromRoute(r.tab.slice(0, -1), r.a);
}

function showTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => {
    const active = b.dataset.tab === tab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active);
  });
  document.querySelectorAll('.tab-panel').forEach(p => { p.hidden = p.id !== `tab-${tab}`; });
  document.body.classList.toggle('wide', tab === 'pages');
}

const NEEDS = {
  overview: ['posts', 'cards', 'visits', 'messages', 'content'],
  pages: ['content', 'cards', 'posts'],
  cards: ['cards', 'content'],
  posts: ['posts'],
  messages: ['messages'],
  visits: ['visits'],
};
const CONTAINERS = {
  overview: 'overview-content', pages: 'blocks-list', cards: 'cards-list',
  posts: 'posts-list', visits: 'visits-content', messages: 'messages-content',
};

async function renderTab(tab, force = false) {
  const renderers = {
    overview: renderOverview, pages: renderPages, cards: renderCards,
    posts: renderPosts, visits: renderVisits, messages: renderMessages,
  };
  const needs = NEEDS[tab];
  const box = $(CONTAINERS[tab]);
  if (needs.some(k => !cache[k]) || force) box.innerHTML = '<p class="muted">Chargement…</p>';
  const results = await Promise.allSettled(needs.map(k => ensure(k, force)));
  if (tab === 'pages' || tab === 'overview') await blocks.ready;
  updateCounts();
  if (tab !== 'overview' && results[0].status === 'rejected') {
    box.innerHTML = `<p class="error-box">Erreur de chargement (${escapeHtml(results[0].reason.message)}).
      <button class="btn-ghost" data-action="retry">Réessayer</button></p>`;
    return;
  }
  if (parseHash().tab === tab) renderers[tab]();
}

function refresh() {
  if (hasUnsavedWork() && !confirm('Actualiser recharge les données. Les brouillons restent gardés. Continuer ?')) return;
  Object.keys(cache).forEach(k => { cache[k] = null; });
  ui.framePage = null;
  blocks.ready = scanPages();
  renderTab(parseHash().tab, true).then(() => toast('Données actualisées.'));
}

// ---- Vue d'ensemble ---------------------------------------------------------

function statCard(num, label, href) {
  const tag = href ? 'a' : 'div';
  return `<${tag} class="stat-card" ${href ? `href="${href}"` : ''}>
    <span class="stat-num">${num ?? '–'}</span><span class="stat-label">${label}</span></${tag}>`;
}

function renderOverview() {
  const { posts, cards, visits, messages } = cache;
  const published = posts ? posts.filter(p => p.published).length : null;
  const drafts = posts ? posts.length - published : null;
  const modified = [...blocks.byKey.keys()].filter(isModified).length;
  const pageTiles = SITE_PAGES.map(pg => {
    const n = pg.blocks ? pg.blocks.length : 0;
    const m = pg.blocks ? pg.blocks.filter(b => isModified(b.key)).length : 0;
    const d = pg.blocks ? pg.blocks.filter(b => hasDraft(b.key)).length : 0;
    const c = pg.cards && cards ? cards.filter(x => x.page === pg.id).length : null;
    return `<a class="page-tile" href="#pages/${pg.id}">
      <strong>${escapeHtml(pg.label)}</strong>
      <span class="muted">${n} texte${n > 1 ? 's' : ''}${c !== null ? ` · ${c} carte${c > 1 ? 's' : ''}` : ''}</span>
      <span class="badges">${m ? `<span class="badge">${m} modifié${m > 1 ? 's' : ''}</span>` : ''}${d ? `<span class="badge warn">${d} non enregistré${d > 1 ? 's' : ''}</span>` : ''}</span>
    </a>`;
  }).join('');
  const lastMsgs = (messages || []).slice(0, 3).map(m => `
    <a class="mini-row" href="#messages"><strong>${escapeHtml(m.nom)}</strong>
      <span class="muted">${escapeHtml(truncate(m.sujet || m.message || '', 80))}</span>
      <span class="msg-date">${escapeHtml(formatDateTime(m.created_at))}</span></a>`).join('');
  const lastPosts = (posts || []).slice(0, 3).map(p => `
    <a class="mini-row row" href="#posts/${p.id}"><strong>${escapeHtml(p.title)}</strong>
      ${p.published ? '<span class="badge ok">publié</span>' : '<span class="badge draft">brouillon</span>'}</a>`).join('');
  const lastEdits = [...(cache.contentMeta || [])]
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))).slice(0, 4)
    .map(r => {
      const b = blocks.byKey.get(r.key);
      if (!b) return '';
      return `<a class="mini-row" href="#pages/${b.page}/${encodeURIComponent(r.key)}"><strong>${escapeHtml(b.label)}</strong>
        <span class="muted">${escapeHtml(pageById(b.page).label)} · ${escapeHtml(formatDateTime(r.updated_at))}</span></a>`;
    }).join('');

  $('overview-content').innerHTML = `
    <h2 class="hello">Que voulez-vous modifier ?</h2>
    <p class="muted lead">Choisissez une page pour en modifier les textes avec un aperçu en direct, ou utilisez
      <button class="link-btn" data-action="palette">la recherche <kbd>Ctrl K</kbd></button> pour aller droit au but.</p>
    <div class="page-tiles">${pageTiles}</div>
    <div class="quick-actions">
      <button class="btn-primary" data-action="new-card">+ Nouvelle carte</button>
      <button class="btn-primary" data-action="new-post">+ Nouveau post</button>
    </div>
    <div class="stat-cards">
      ${statCard(visits?.visiteurs_30j, 'visiteurs (30 j)', '#visits')}
      ${statCard(visits?.visites_30j, 'vues (30 j)', '#visits')}
      ${statCard(published, 'posts publiés', '#posts')}
      ${statCard(drafts, 'brouillons', '#posts')}
      ${statCard(cards?.length, 'cartes', '#cards')}
      ${statCard(modified, 'textes modifiés', '#pages')}
    </div>
    <div class="overview-grid">
      <div class="panel-box"><h3>Derniers messages</h3>${lastMsgs || '<p class="muted">Aucun message.</p>'}</div>
      <div class="panel-box"><h3>Dernières publications</h3>${lastPosts || '<p class="muted">Aucun post.</p>'}</div>
      <div class="panel-box"><h3>Derniers textes modifiés</h3>${lastEdits || '<p class="muted">Tous les textes sont ceux d\'origine.</p>'}</div>
    </div>`;
}

// ---- Éditeur riche (visuel / HTML) ----------------------------------------------
// Visuel : édition directe façon traitement de texte (contenteditable).
// HTML : le code brut, pour les cas fins. Les deux restent synchronisés.

const RTE_BUTTONS = [
  ['bold', '<b>G</b>', 'Gras (Ctrl B)'],
  ['italic', '<i>I</i>', 'Italique (Ctrl I)'],
  ['h3', 'Titre', 'Intertitre'],
  ['p', '¶', 'Paragraphe normal'],
  ['ul', '• Liste', 'Liste à puces'],
  ['ol', '1. Liste', 'Liste numérotée'],
  ['link', '🔗 Lien', 'Ajouter un lien (Ctrl K)'],
  ['unlink', 'Sans lien', 'Retirer le lien'],
  ['code', '{ }', 'Code'],
  ['clear', '⌫ Format', 'Effacer la mise en forme'],
];

function cleanVisualHtml(html) {
  return html
    .replace(/<b>/g, '<strong>').replace(/<\/b>/g, '</strong>')
    .replace(/<i>/g, '<em>').replace(/<\/i>/g, '</em>')
    .replace(/(<br>)+$/, '');
}

function createRichEditor({ value = '', onChange, tall = false, inline = false }) {
  const wrap = document.createElement('div');
  wrap.className = `rte${tall ? ' tall' : ''}${inline ? ' inline' : ''}`;
  wrap.innerHTML = `
    <div class="rte-bar">
      <div class="seg rte-mode">
        <button type="button" data-mode="visual">Visuel</button>
        <button type="button" data-mode="code">&lt;/&gt; HTML</button>
      </div>
      <span class="rte-tools">${RTE_BUTTONS.map(([cmd, label, title]) =>
        `<button type="button" data-cmd="${cmd}" title="${escapeHtml(title)}">${label}</button>`).join('')}</span>
    </div>
    <div class="rte-visual" contenteditable="true" spellcheck="true"></div>
    <textarea class="rte-code" spellcheck="false"></textarea>`;
  const visual = wrap.querySelector('.rte-visual');
  const code = wrap.querySelector('.rte-code');
  let current = value;
  let mode = localStorage.getItem(RTE_MODE_KEY) === 'code' ? 'code' : 'visual';

  const emit = (v) => { current = v; onChange?.(v); };

  function setMode(m) {
    mode = m;
    wrap.dataset.mode = m;
    wrap.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === m));
    if (m === 'visual') visual.innerHTML = current;
    else code.value = current;
  }

  function insertInCode(before, after, placeholder) {
    const s = code.selectionStart;
    const e = code.selectionEnd;
    const sel = code.value.slice(s, e) || placeholder;
    code.focus();
    code.setSelectionRange(s, e);
    // insertText garde l'historique d'annulation (Ctrl Z) du champ.
    if (!document.execCommand('insertText', false, before + sel + after)) {
      code.setRangeText(before + sel + after, s, e, 'end');
    }
    code.setSelectionRange(s + before.length, s + before.length + sel.length);
    emit(code.value);
  }

  function codeList(tag) {
    const s = code.selectionStart;
    const e = code.selectionEnd;
    const lines = (code.value.slice(s, e) || 'élément').split('\n').filter(l => l.trim());
    const html = `<${tag}>\n${lines.map(l => `  <li>${l.trim()}</li>`).join('\n')}\n</${tag}>`;
    code.focus();
    code.setSelectionRange(s, e);
    if (!document.execCommand('insertText', false, html)) code.setRangeText(html, s, e, 'end');
    emit(code.value);
  }

  function askUrl() {
    const url = prompt('Adresse du lien (https://…, page, mailto:…) :', 'https://');
    return url && url !== 'https://' ? url.trim() : null;
  }

  function runCommand(cmd) {
    if (mode === 'code') {
      const map = {
        bold: ['<strong>', '</strong>', 'texte'], italic: ['<em>', '</em>', 'texte'],
        h3: ['<h3>', '</h3>', 'Intertitre'], p: ['<p>', '</p>', 'Paragraphe'],
        code: ['<code>', '</code>', 'code'],
      };
      if (map[cmd]) return insertInCode(...map[cmd]);
      if (cmd === 'ul' || cmd === 'ol') return codeList(cmd);
      if (cmd === 'link') {
        const url = askUrl();
        if (url) insertInCode(`<a href="${escapeHtml(url)}" target="_blank" rel="noopener">`, '</a>', 'lien');
      }
      return undefined;
    }
    visual.focus();
    const exec = (c, arg) => document.execCommand(c, false, arg);
    switch (cmd) {
      case 'bold': exec('bold'); break;
      case 'italic': exec('italic'); break;
      case 'h3': exec('formatBlock', '<h3>'); break;
      case 'p': exec('formatBlock', '<p>'); break;
      case 'ul': exec('insertUnorderedList'); break;
      case 'ol': exec('insertOrderedList'); break;
      case 'unlink': exec('unlink'); break;
      case 'clear': exec('removeFormat'); break;
      case 'code': {
        const text = window.getSelection().toString() || 'code';
        exec('insertHTML', `<code>${escapeHtml(text)}</code>`);
        break;
      }
      case 'link': {
        const url = askUrl();
        if (!url) break;
        exec('createLink', url);
        visual.querySelectorAll('a[href^="http"]:not([target])').forEach(a => {
          a.target = '_blank';
          a.rel = 'noopener';
        });
        break;
      }
      default: break;
    }
    emit(cleanVisualHtml(visual.innerHTML));
    return undefined;
  }

  wrap.addEventListener('mousedown', (e) => {
    // Garde la sélection du texte quand on clique un bouton de la barre.
    if (e.target.closest('.rte-bar button')) e.preventDefault();
  });
  wrap.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mode]');
    if (m) {
      localStorage.setItem(RTE_MODE_KEY, m.dataset.mode);
      setMode(m.dataset.mode);
      (m.dataset.mode === 'visual' ? visual : code).focus();
      return;
    }
    const c = e.target.closest('[data-cmd]');
    if (c) runCommand(c.dataset.cmd);
  });
  visual.addEventListener('input', () => emit(cleanVisualHtml(visual.innerHTML)));
  code.addEventListener('input', () => emit(code.value));
  wrap.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 'k') { e.preventDefault(); e.stopPropagation(); runCommand('link'); }
    if (mode === 'code' && (k === 'b' || k === 'i')) { e.preventDefault(); runCommand(k === 'b' ? 'bold' : 'italic'); }
  });
  // Coller depuis Word / une page web : on garde la structure, pas les styles.
  visual.addEventListener('paste', (e) => {
    const html = e.clipboardData.getData('text/html');
    if (!html) return;
    e.preventDefault();
    const div = document.createElement('div');
    div.innerHTML = html;
    div.querySelectorAll('style, script, meta, link').forEach(n => n.remove());
    div.querySelectorAll('*').forEach(n => {
      [...n.attributes].forEach(a => { if (!['href', 'target', 'rel', 'src', 'alt'].includes(a.name)) n.removeAttribute(a.name); });
    });
    document.execCommand('insertHTML', false, div.innerHTML.replace(/<\/?span>/g, ''));
  });

  setMode(mode);
  return {
    el: wrap,
    get value() { return current; },
    set value(v) { current = v; setMode(mode); },
    focus() { (mode === 'visual' ? visual : code).focus(); },
  };
}

// ---- Champ « étiquettes » (listes : langages, outils, tags…) --------------------

let tagInputSeq = 0;

function createTagInput({ values = [], suggestions = [], onChange, placeholder = 'Ajouter…' }) {
  const id = `tag-sugg-${++tagInputSeq}`;
  const wrap = document.createElement('div');
  wrap.className = 'tag-input';
  let items = [...values];
  wrap.innerHTML = `<span class="tag-chips"></span>
    <input type="text" list="${id}" placeholder="${escapeHtml(placeholder)}">
    <datalist id="${id}">${suggestions.map(s => `<option value="${escapeHtml(s)}">`).join('')}</datalist>`;
  const chips = wrap.querySelector('.tag-chips');
  const input = wrap.querySelector('input');

  function draw() {
    chips.innerHTML = items.map((t, i) => `<span class="tag">${escapeHtml(t)}<button type="button" data-i="${i}" aria-label="Retirer ${escapeHtml(t)}">×</button></span>`).join('');
  }
  function add(raw) {
    const parts = raw.split(',').map(s => s.trim()).filter(Boolean);
    let changed = false;
    for (const p of parts) {
      if (!items.some(x => normalize(x) === normalize(p))) { items.push(p); changed = true; }
    }
    input.value = '';
    if (changed) { draw(); onChange?.(items); }
  }
  input.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ',') && input.value.trim()) { e.preventDefault(); add(input.value); }
    else if (e.key === 'Enter') e.preventDefault();
    else if (e.key === 'Backspace' && !input.value && items.length) { items.pop(); draw(); onChange?.(items); }
  });
  input.addEventListener('input', (e) => {
    // Choix dans la liste de suggestions du navigateur.
    if (!e.inputType || e.inputType === 'insertReplacementText') {
      if (suggestions.includes(input.value)) add(input.value);
    }
  });
  input.addEventListener('blur', () => { if (input.value.trim()) add(input.value); });
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    items.splice(Number(b.dataset.i), 1);
    draw();
    onChange?.(items);
  });
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target === chips) input.focus(); });
  draw();
  return { el: wrap, input };
}

// Toutes les valeurs déjà utilisées pour un champ, cartes et posts confondus :
// elles servent de suggestions, pour écrire « Python » toujours pareil.
function knownValues(key) {
  const set = new Set();
  for (const item of [...(cache.cards || []), ...(cache.posts || [])]) {
    if (LIST_KEYS.includes(key)) parseList(item[key]).forEach(v => set.add(v));
    else if (item[key]) set.add(item[key]);
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'fr'));
}

// ---- Textes des pages -------------------------------------------------------------

function renderPages() {
  const pg = pageById(ui.page) || SITE_PAGES[0];
  renderPagePicker();
  renderBlocksList();
  $('page-preview-title').textContent = `${pg.label} · aperçu en direct`;
  $('page-open').href = pg.path;
  if (ui.framePage !== pg.id) loadPageFrame(pg);
  else highlightBlockInFrame(true);
  updateSavebar();
}

function renderPagePicker() {
  $('page-picker').innerHTML = SITE_PAGES.map(pg => {
    const d = (pg.blocks || []).filter(b => hasDraft(b.key)).length;
    const m = (pg.blocks || []).filter(b => isModified(b.key)).length;
    return `<a href="#pages/${pg.id}" class="page-chip ${pg.id === ui.page ? 'active' : ''}">${escapeHtml(pg.label)}
      ${d ? `<span class="dot warn" title="${d} non enregistré(s)"></span>` : (m ? `<span class="dot" title="${m} modifié(s)"></span>` : '')}</a>`;
  }).join('');
}

function blockBadges(key) {
  return `${hasDraft(key) ? '<span class="badge warn">non enregistré</span>' : ''}
    ${isModified(key) ? '<span class="badge">modifié</span>' : ''}`;
}

function renderBlocksList() {
  const pg = pageById(ui.page);
  const q = $('blocks-search').value;
  const list = (pg.blocks || []).filter(b => !q
    || normalize(`${b.label} ${b.section} ${htmlToText(blockValue(b.key))}`).includes(normalize(q)));
  let html = ui.contentApiMissing
    ? '<p class="warn-box">L\'API des textes n\'est pas encore en ligne : redéployez le site pour pouvoir enregistrer. Vos modifications restent gardées en brouillon en attendant.</p>'
    : '';
  let section = null;
  for (const b of list) {
    if (b.section !== section) {
      section = b.section;
      html += `<h4 class="blocks-group">${escapeHtml(section)}</h4>`;
    }
    const sel = b.key === ui.block;
    html += `<div class="block-row${sel ? ' selected' : ''}" data-key="${escapeHtml(b.key)}">
      <button type="button" class="block-head" data-action="select-block" data-key="${escapeHtml(b.key)}">
        <span class="block-label">${escapeHtml(b.label)}</span>
        <span class="badges">${blockBadges(b.key)}</span>
        <span class="block-snippet">${escapeHtml(truncate(htmlToText(blockValue(b.key)), 110))}</span>
      </button>
      ${sel ? '<div class="block-editor"></div>' : ''}
    </div>`;
  }
  if (!list.length) html += `<p class="muted">${pg.blocks ? 'Aucun bloc ne correspond.' : 'Lecture de la page…'}</p>`;
  if (pg.cards || pg.posts) {
    const n = pg.cards ? (cache.cards || []).filter(c => c.page === pg.id).length : (cache.posts || []).length;
    html += `<div class="blocks-more">
      <strong>${pg.cards ? `Cartes de la page (${n})` : `Publications (${n})`}</strong>
      <p class="muted">Cliquez une ${pg.cards ? 'carte' : 'publication'} dans l'aperçu pour l'ouvrir, ou :</p>
      ${pg.cards
        ? `<a class="btn-small" href="#cards" data-card-page="${pg.id}">Gérer les cartes</a> <button class="btn-small" data-action="new-card" data-page="${pg.id}">+ Nouvelle carte ici</button>`
        : '<a class="btn-small" href="#posts">Gérer les publications</a> <button class="btn-small" data-action="new-post">+ Nouveau post</button>'}
    </div>`;
  }
  $('blocks-list').innerHTML = html;
  mountBlockEditor();
}

function mountBlockEditor() {
  ui.blockEditor = null;
  const holder = document.querySelector('.block-row.selected .block-editor');
  if (!holder) return;
  const key = ui.block;
  const b = blocks.byKey.get(key);
  const rte = createRichEditor({
    value: blockValue(key),
    inline: b.inline,
    onChange: (v) => onBlockInput(key, v),
  });
  ui.blockEditor = rte;
  holder.appendChild(rte.el);
  const shared = b.pages.length > 1
    ? `<p class="block-note">Ce texte apparaît sur ${b.pages.length} pages : il y change partout.</p>` : '';
  holder.insertAdjacentHTML('beforeend', `${shared}
    <div class="block-actions">
      <button type="button" class="btn-small" data-action="block-revert" title="Revenir à la version enregistrée">Annuler mes changements</button>
      <button type="button" class="btn-small" data-action="block-original" title="Remettre le texte écrit dans le fichier du site">Texte d'origine</button>
      <span class="spacer"></span>
      <button type="button" class="btn-primary btn-sm" data-action="block-save">Enregistrer</button>
    </div>`);
  updateBlockActions(key);
  rte.focus();
}

function updateBlockActions(key) {
  const row = document.querySelector('.block-row.selected');
  if (!row) return;
  row.querySelector('[data-action="block-revert"]').disabled = !hasDraft(key);
  row.querySelector('[data-action="block-save"]').disabled = !hasDraft(key);
  row.querySelector('[data-action="block-original"]').disabled = blockValue(key) === blocks.byKey.get(key).original;
}

function onBlockInput(key, value) {
  if (value === savedValue(key)) delete ui.blockDrafts[key];
  else ui.blockDrafts[key] = value;
  persistBlockDrafts();
  setFrameBlock(key, value);
  refreshBlockRow(key);
}

function refreshBlockRow(key) {
  const row = document.querySelector(`.block-row[data-key="${CSS.escape(key)}"]`);
  if (row) {
    row.querySelector('.badges').innerHTML = blockBadges(key);
    row.querySelector('.block-snippet').textContent = truncate(htmlToText(blockValue(key)), 110);
  }
  updateBlockActions(key);
  updateSavebar();
  updateCounts();
  renderPagePicker();
}

function selectBlock(key, { scrollList = false } = {}) {
  if (!blocks.byKey.has(key)) return;
  ui.block = key;
  setHash(`#pages/${ui.page}/${encodeURIComponent(key)}`, true);
  if ($('blocks-search').value && !document.querySelector(`.block-row[data-key="${CSS.escape(key)}"]`)) {
    $('blocks-search').value = '';
  }
  renderBlocksList();
  highlightBlockInFrame(true);
  if (scrollList) document.querySelector('.block-row.selected')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function setBlockValue(key, value) {
  onBlockInput(key, value);
  if (ui.blockEditor && ui.block === key) ui.blockEditor.value = value;
}

function updateSavebar() {
  const n = Object.keys(ui.blockDrafts).length;
  $('pages-savebar').hidden = n === 0;
  const pages = new Set(Object.keys(ui.blockDrafts).flatMap(k => blocks.byKey.get(k)?.pages || []));
  $('pages-savebar-text').textContent = n
    ? `${n} texte${n > 1 ? 's' : ''} modifié${n > 1 ? 's' : ''}, pas encore en ligne (${[...pages].map(p => pageById(p)?.label).join(', ')})`
    : '';
}

async function saveBlocks(keys) {
  const items = {};
  for (const k of keys) {
    if (!hasDraft(k)) continue;
    const original = blocks.byKey.get(k)?.original;
    // Revenir au texte d'origine = supprimer la ligne en base.
    items[k] = ui.blockDrafts[k] === original ? null : ui.blockDrafts[k];
  }
  if (!Object.keys(items).length) return;
  const btn = $('pages-save');
  btn.disabled = true;
  try {
    const res = await api('/content', { method: 'PUT', body: JSON.stringify({ items }) });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast(res.status === 404
        ? 'L\'API des textes n\'est pas encore déployée : redéployez le site, vos brouillons sont gardés.'
        : (err.error || `Erreur lors de l'enregistrement (${res.status}).`), true);
      return;
    }
    for (const [k, v] of Object.entries(items)) {
      if (v === null) delete cache.content[k];
      else cache.content[k] = v;
      delete ui.blockDrafts[k];
    }
    persistBlockDrafts();
    loadContent();
    const n = Object.keys(items).length;
    toast(`${n} texte${n > 1 ? 's' : ''} en ligne ✓`);
    renderBlocksList();
    updateSavebar();
    updateCounts();
    renderPagePicker();
  } catch {
    toast('Impossible de contacter le serveur. Vos brouillons sont gardés.', true);
  } finally {
    btn.disabled = false;
  }
}

function discardBlocks() {
  const n = Object.keys(ui.blockDrafts).length;
  if (!n || !confirm(`Annuler ${n} modification${n > 1 ? 's' : ''} non enregistrée${n > 1 ? 's' : ''} ?`)) return;
  const keys = Object.keys(ui.blockDrafts);
  ui.blockDrafts = {};
  persistBlockDrafts();
  keys.forEach(k => setFrameBlock(k, savedValue(k)));
  renderBlocksList();
  updateSavebar();
  updateCounts();
  renderPagePicker();
}

// -- Aperçu réel de la page (iframe, même origine) --

const FRAME_CSS = `
  [data-edit] { cursor: pointer; transition: outline-color .15s; outline: 2px dashed transparent; outline-offset: 4px; }
  [data-edit]:hover { outline-color: rgba(79,70,229,.6); }
  [data-edit].adm-draft { outline: 2px dashed #f59e0b; }
  [data-edit].adm-sel { outline: 3px solid #4f46e5 !important; }
  .experience-card[data-id], .post-card[data-id] { cursor: pointer; }
  .experience-card[data-id]:hover, .post-card[data-id]:hover { outline: 2px dashed #10b981; outline-offset: 4px; }`;

function loadPageFrame(pg) {
  ui.framePage = pg.id;
  const frame = $('page-frame');
  frame.onload = () => setupPageFrame(pg);
  const sep = pg.path.includes('?') ? '&' : '?';
  frame.src = `${pg.path}${sep}admin_preview=1`;
}

function frameDoc() {
  try { return $('page-frame').contentDocument; } catch { return null; }
}

function setupPageFrame(pg) {
  const doc = frameDoc();
  if (!doc || !doc.body) return;
  const win = $('page-frame').contentWindow;
  const style = doc.createElement('style');
  style.textContent = FRAME_CSS;
  doc.head.appendChild(style);
  const map = {};
  (pg.blocks || []).forEach(b => { map[b.key] = blockValue(b.key); });
  win.siteContent?.apply(map);
  doc.querySelectorAll('[data-edit]').forEach(el => el.classList.toggle('adm-draft', hasDraft(el.dataset.edit)));

  // Dans l'aperçu, un clic choisit ce qu'on modifie au lieu de naviguer.
  doc.addEventListener('click', (e) => {
    const block = e.target.closest('[data-edit]');
    const card = e.target.closest('.experience-card[data-id]');
    const post = e.target.closest('.post-card[data-id]');
    const link = e.target.closest('a');
    if (block) {
      e.preventDefault();
      e.stopPropagation();
      selectBlock(block.dataset.edit, { scrollList: true });
    } else if (card) {
      e.preventDefault();
      e.stopPropagation();
      setHash(`#cards/${card.dataset.id}`);
    } else if (post) {
      e.preventDefault();
      e.stopPropagation();
      setHash(`#posts/${post.dataset.id}`);
    } else if (link) {
      e.preventDefault();
      const target = SITE_PAGES.find(p => new URL(p.path, location.href).pathname === new URL(link.href, doc.baseURI).pathname
        || (p.id === 'home' && new URL(link.href, doc.baseURI).pathname === '/'));
      if (target && target.id !== ui.page) setHash(`#pages/${target.id}`);
    }
  }, true);
  // Le formulaire de contact de l'aperçu ne doit rien envoyer.
  doc.addEventListener('submit', (e) => { e.preventDefault(); e.stopPropagation(); toast('Formulaire désactivé dans l\'aperçu.'); }, true);
  highlightBlockInFrame(true);
}

function setFrameBlock(key, value) {
  const doc = frameDoc();
  if (!doc) return;
  doc.querySelectorAll(`[data-edit="${CSS.escape(key)}"]`).forEach(el => {
    if (el.innerHTML !== value) el.innerHTML = value;
    el.classList.toggle('adm-draft', hasDraft(key));
  });
}

function highlightBlockInFrame(scroll) {
  const doc = frameDoc();
  if (!doc || !doc.body) return;
  doc.querySelectorAll('.adm-sel').forEach(el => el.classList.remove('adm-sel'));
  if (!ui.block) return;
  const el = doc.querySelector(`[data-edit="${CSS.escape(ui.block)}"]`);
  if (!el) return;
  el.classList.add('adm-sel');
  // Un bloc replié (CV sur téléphone, cv-compact.js) est déplié pour être visible.
  if (el.classList.contains('cv-foldable')) {
    el.classList.add('is-open');
    el.setAttribute('aria-expanded', 'true');
  }
  if (scroll) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function setDevice(segId, stageId, device) {
  $(segId).querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.device === device));
  $(stageId).classList.toggle('mobile', device === 'mobile');
}

// ---- Formulaires cartes / posts ---------------------------------------------------

const POST_FIELDS = [
  { section: 'Contenu' },
  { key: 'title', label: 'Titre', type: 'text', required: true, big: true },
  { key: 'slug', label: 'Adresse de la page', type: 'slug', required: true,
    hint: 'Généré depuis le titre. Lettres minuscules, chiffres et tirets.' },
  { key: 'summary', label: 'Résumé', type: 'textarea', rows: 2, hint: 'Affiché sur la vignette dans la liste des publications.' },
  { key: 'content', label: 'Article', type: 'html', required: true, tall: true },
  { section: 'Publication' },
  { key: 'published', label: 'Publié (visible sur le site)', type: 'toggle' },
  { key: 'featured', label: 'Mis en vedette (★)', type: 'toggle' },
  { key: 'created_at', label: 'Date affichée', type: 'date' },
  { section: 'Classement (filtres de la page)' },
  { key: 'context', label: 'Contexte', type: 'suggest', hint: 'Ex. : STAGE, ÉCOLE, PERSO.' },
  { key: 'category', label: 'Catégories', type: 'tags' },
  { key: 'languages', label: 'Langages', type: 'tags' },
  { key: 'tools', label: 'Outils', type: 'tags' },
  { key: 'libraries', label: 'Bibliothèques', type: 'tags' },
  { key: 'tags', label: 'Mots-clés', type: 'tags' },
  { section: 'Image' },
  { key: 'image_url', label: 'Image de la vignette', type: 'image' },
];

const CARD_FIELDS = [
  { section: 'Contenu' },
  { key: 'page', label: 'Page', type: 'select', options: CARD_PAGES.map(p => [p.id, p.label]) },
  { key: 'title', label: 'Titre', type: 'text', required: true, big: true },
  { key: 'location', label: 'Lieu', type: 'text' },
  { key: 'date_range', label: 'Période affichée', type: 'daterange', hint: 'Ex. : « oct. 2025 - mai 2026 » ou « 2023 - Présent ».' },
  { key: 'description', label: 'Description', type: 'html', tall: true },
  { key: 'subtitle', label: 'Sous-titre', type: 'text', hint: 'Non affiché sur le site pour l\'instant : sert de repère dans l\'admin.' },
  { section: 'Dates et mise en avant' },
  { key: 'start_date', label: 'Début', type: 'month' },
  { key: 'end_date', label: 'Fin', type: 'month', hint: 'Vide = en cours.' },
  { key: 'featured', label: 'Mise en avant (★, affichée en tête)', type: 'toggle' },
  { section: 'Classement (filtres de la page)' },
  { key: 'context', label: 'Contexte', type: 'suggest', hint: 'Ex. : STAGE, ÉCOLE, PERSO.' },
  { key: 'category', label: 'Catégories', type: 'tags' },
  { key: 'languages', label: 'Langages', type: 'tags' },
  { key: 'tools', label: 'Outils', type: 'tags' },
  { key: 'libraries', label: 'Bibliothèques', type: 'tags' },
  { key: 'tags', label: 'Mots-clés', type: 'tags' },
  { section: 'Image et lien' },
  { key: 'image_url', label: 'Image', type: 'image' },
  { key: 'link_url', label: 'Lien de l\'image', type: 'url', hint: 'Cliquer l\'image ouvre ce lien.' },
];

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

function formatMonth(v) {
  const m = /^(\d{4})-(\d{2})/.exec(v || '');
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : '';
}

function dateRangeFrom(start, end) {
  if (!start) return '';
  return `${formatMonth(start)} - ${end ? formatMonth(end) : 'Présent'}`;
}

function fieldShell(f, inner) {
  const wrap = document.createElement('div');
  wrap.className = `field${f.type === 'toggle' ? ' field-toggle' : ''}`;
  wrap.dataset.key = f.key;
  wrap.innerHTML = `${f.type === 'toggle' ? '' : `<label for="f-${f.key}">${escapeHtml(f.label)}${f.required ? ' <span class="req">*</span>' : ''}</label>`}
    <div class="field-body"></div>
    ${f.hint ? `<p class="hint">${escapeHtml(f.hint)}</p>` : ''}
    <p class="field-error"></p>`;
  const body = wrap.querySelector('.field-body');
  if (typeof inner === 'string') body.innerHTML = inner;
  else body.appendChild(inner);
  return wrap;
}

function buildField(f) {
  const d = editor.data;
  const value = d[f.key] ?? '';
  const set = (v) => { d[f.key] = v; onEditorChange(f.key); };

  if (f.section) {
    const h = document.createElement('h4');
    h.className = 'form-section';
    h.textContent = f.section;
    return h;
  }
  if (f.type === 'html') {
    const rte = createRichEditor({ value, onChange: set, tall: f.tall });
    editor.widgets[f.key] = rte;
    return fieldShell(f, rte.el);
  }
  if (f.type === 'tags') {
    const ti = createTagInput({ values: parseList(value), suggestions: knownValues(f.key), onChange: (arr) => set(JSON.stringify(arr)) });
    ti.input.id = `f-${f.key}`;
    return fieldShell(f, ti.el);
  }
  if (f.type === 'toggle') {
    const el = fieldShell(f, `<label class="switch"><input type="checkbox" id="f-${f.key}" ${Number(value) ? 'checked' : ''}>
      <span class="switch-track"></span><span>${escapeHtml(f.label)}</span></label>`);
    el.querySelector('input').addEventListener('change', (e) => set(e.target.checked ? 1 : 0));
    return el;
  }
  if (f.type === 'select') {
    const el = fieldShell(f, `<select id="f-${f.key}">${f.options.map(([v, l]) =>
      `<option value="${escapeHtml(v)}" ${v === value ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>`);
    el.querySelector('select').addEventListener('change', (e) => set(e.target.value));
    return el;
  }
  if (f.type === 'textarea') {
    const el = fieldShell(f, `<textarea id="f-${f.key}" rows="${f.rows || 3}">${escapeHtml(value)}</textarea>`);
    el.querySelector('textarea').addEventListener('input', (e) => set(e.target.value));
    return el;
  }
  if (f.type === 'image') {
    const list = `img-sugg-${f.key}`;
    const el = fieldShell(f, `<div class="image-field">
        <img class="thumb" alt="" ${value ? `src="${escapeHtml(value)}"` : ''} ${value ? '' : 'hidden'}>
        <div class="image-input"><input type="text" id="f-${f.key}" value="${escapeHtml(value)}" list="${list}" placeholder="../assets/Images/photo.jpg ou https://…">
        <datalist id="${list}">${knownValues('image_url').map(v => `<option value="${escapeHtml(v)}">`).join('')}</datalist>
        <p class="hint">Image déjà utilisée ou adresse complète. Pour une nouvelle image, la déposer dans <code>assets/Images/</code> du dépôt.</p></div>
      </div>`);
    const input = el.querySelector('input');
    const img = el.querySelector('img');
    img.addEventListener('error', () => { img.hidden = true; });
    img.addEventListener('load', () => { img.hidden = false; });
    input.addEventListener('input', () => {
      set(input.value.trim());
      if (input.value.trim()) img.src = input.value.trim(); else img.hidden = true;
    });
    return el;
  }
  let type = { slug: 'text', suggest: 'text', daterange: 'text', url: 'url' }[f.type] || f.type;
  const v = String(value);
  // Les champs date/mois tolèrent les valeurs existantes : un format inattendu
  // retombe en champ texte pour ne jamais perdre la donnée.
  if (type === 'date' && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) type = 'text';
  if (type === 'month' && v && !/^\d{4}-\d{2}$/.test(v)) type = 'text';
  const listAttr = f.type === 'suggest' ? `list="sugg-${f.key}"` : '';
  const extra = f.type === 'daterange'
    ? '<button type="button" class="btn-small" data-gen-range title="Remplir depuis les dates de début et de fin">↻ Depuis les dates</button>' : '';
  const datalist = f.type === 'suggest'
    ? `<datalist id="sugg-${f.key}">${knownValues(f.key).map(s => `<option value="${escapeHtml(s)}">`).join('')}</datalist>` : '';
  const el = fieldShell(f, `<div class="input-row"><input type="${type}" id="f-${f.key}" value="${escapeHtml(v)}" ${listAttr}
    class="${f.big ? 'big' : ''}" ${type === 'month' ? 'placeholder="AAAA-MM"' : ''}>${extra}</div>${datalist}
    ${f.type === 'slug' ? '<p class="hint slug-preview"></p>' : ''}`);
  const input = el.querySelector('input');
  input.addEventListener('input', () => {
    if (f.type === 'slug') editor.slugAuto = false;
    set(f.type === 'slug' ? input.value.toLowerCase().replace(/\s+/g, '-') : input.value);
  });
  if (f.type === 'slug') input.addEventListener('blur', () => { input.value = slugify(input.value); set(input.value); });
  el.querySelector('[data-gen-range]')?.addEventListener('click', () => {
    const r = dateRangeFrom(d.start_date, d.end_date);
    if (!r) { toast('Renseignez d\'abord la date de début.', true); return; }
    input.value = r;
    set(r);
  });
  return el;
}

// ---- Éditeur plein écran -------------------------------------------------------------

const editor = {
  kind: null, data: {}, initial: '', dirty: false, widgets: {}, slugAuto: false,
  hash: '', previewReady: false,
};

const fieldsFor = (kind) => (kind === 'post' ? POST_FIELDS : CARD_FIELDS);
const dataKeys = (kind) => fieldsFor(kind).filter(f => f.key).map(f => f.key);

function snapshot() {
  const o = {};
  for (const k of dataKeys(editor.kind)) {
    let v = editor.data[k];
    if (LIST_KEYS.includes(k)) v = JSON.stringify(parseList(v));
    else if (['featured', 'published'].includes(k)) v = Number(v) ? 1 : 0;
    else v = v ?? '';
    o[k] = v;
  }
  return JSON.stringify(o);
}

function draftKey() {
  return `${DRAFT_PREFIX}${editor.kind}:${editor.data.id || 'new'}`;
}

const saveDraftSoon = debounce(() => {
  if ($('editor').hidden) return;
  if (editor.dirty) localStorage.setItem(draftKey(), JSON.stringify({ data: editor.data, at: Date.now() }));
  else localStorage.removeItem(draftKey());
}, 500);

function newDefaults(kind) {
  const base = { featured: 0, context: '', category: '[]', languages: '[]', tools: '[]', libraries: '[]', tags: '[]' };
  if (kind === 'post') {
    return { ...base, published: 0, sort_order: 0, created_at: new Date().toISOString().slice(0, 10) };
  }
  const page = ui.cardsFilter !== 'all' ? ui.cardsFilter : (pageById(ui.page)?.cards ? ui.page : 'projets');
  return { ...base, page, sort_order: 0 };
}

function openEditorFromRoute(kind, idStr) {
  let data;
  if (idStr === 'new') {
    data = ui.pendingNew && ui.pendingNew.kind === kind ? ui.pendingNew.data : newDefaults(kind);
    ui.pendingNew = null;
  } else {
    const list = cache[`${kind}s`] || [];
    data = list.find(x => String(x.id) === idStr);
    if (!data) {
      toast(`${kind === 'post' ? 'Post' : 'Carte'} introuvable.`, true);
      setHash(`#${kind}s`, true);
      return;
    }
  }
  openEditor(kind, { ...data });
}

function openEditor(kind, data) {
  editor.kind = kind;
  editor.data = data;
  editor.widgets = {};
  editor.hash = `#${kind}s/${data.id || 'new'}`;
  editor.slugAuto = kind === 'post' && !data.id && !data.slug;
  editor.initial = snapshot();
  editor.dirty = false;

  $('editor-kind').textContent = kind === 'post' ? (data.id ? 'Publication' : 'Nouvelle publication') : (data.id ? 'Carte' : 'Nouvelle carte');
  $('editor-delete').hidden = !data.id;
  const view = $('editor-view');
  view.hidden = !data.id;
  if (data.id) view.href = kind === 'post' ? postUrl(data) : cardUrl(data);
  buildEditorForm();
  showDraftBanner();
  $('editor').hidden = false;
  document.body.classList.add('no-scroll');
  setEditorPane('form');
  updateEditorState();
  sendPreview();
  const first = $('form-fields').querySelector('input.big');
  if (first && !data.id) first.focus();
}

function buildEditorForm() {
  const box = $('form-fields');
  box.innerHTML = '';
  fieldsFor(editor.kind).forEach(f => box.appendChild(buildField(f)));
  updateSlugPreview();
}

function showDraftBanner() {
  const banner = $('editor-draft');
  const draft = loadJson(localStorage, draftKey(), null);
  const differs = draft && JSON.stringify(draft.data) !== JSON.stringify(editor.data);
  banner.hidden = !differs;
  if (!differs) return;
  banner.innerHTML = `<span>📝 Une version non enregistrée du ${escapeHtml(formatDateTime(new Date(draft.at).toISOString()))} a été retrouvée sur ce navigateur.</span>
    <button type="button" class="btn-small" data-action="draft-restore">Reprendre</button>
    <button type="button" class="btn-small" data-action="draft-drop">Ignorer</button>`;
}

function restoreDraft(keep) {
  const draft = loadJson(localStorage, draftKey(), null);
  $('editor-draft').hidden = true;
  if (!keep || !draft) { localStorage.removeItem(draftKey()); return; }
  editor.data = { ...editor.data, ...draft.data };
  buildEditorForm();
  onEditorChange();
}

function onEditorChange(key) {
  if (key === 'title' && editor.slugAuto) {
    editor.data.slug = slugify(editor.data.title || '');
    const s = $('f-slug');
    if (s) s.value = editor.data.slug;
  }
  if (key === 'slug' || key === 'title') updateSlugPreview();
  if (key) document.querySelector(`.field[data-key="${key}"]`)?.classList.remove('invalid');
  editor.dirty = snapshot() !== editor.initial;
  updateEditorState();
  sendPreviewSoon();
  saveDraftSoon();
}

function updateSlugPreview() {
  const el = document.querySelector('.slug-preview');
  if (el) el.textContent = editor.data.slug ? `→ navigation/posts?slug=${editor.data.slug}` : '';
}

function updateEditorState() {
  $('editor-title').textContent = htmlToText(editor.data.title) || 'Sans titre';
  const st = $('editor-state');
  st.textContent = editor.dirty ? '● Modifications non enregistrées' : (editor.data.id ? '✓ Enregistré' : 'Pas encore enregistré');
  st.className = `save-state ${editor.dirty ? 'dirty' : 'clean'}`;
}

function setEditorPane(pane) {
  document.querySelector('.editor-split').dataset.pane = pane;
  $('editor-switch').querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.pane === pane));
}

function previewMessage() {
  const item = { ...editor.data };
  const msg = { adminPreview: true, kind: editor.kind, item };
  if (editor.kind === 'card') {
    msg.siblings = (cache.cards || []).filter(c => c.page === item.page);
    msg.pageTitle = htmlToText(cache.content?.[`${item.page}.title`]
      ?? blocks.byKey.get(`${item.page}.title`)?.original ?? pageById(item.page)?.label ?? '');
  }
  return msg;
}

function sendPreview() {
  const win = $('editor-frame').contentWindow;
  if (!editor.previewReady || !win || $('editor').hidden) return;
  win.postMessage(previewMessage(), location.origin);
}
const sendPreviewSoon = debounce(sendPreview, 120);

function closeEditor({ fromRoute = false } = {}) {
  if ($('editor').hidden) return true;
  if (editor.dirty && !confirm('Fermer sans enregistrer ?\nVos modifications restent récupérables en brouillon sur ce navigateur.')) return false;
  $('editor').hidden = true;
  document.body.classList.remove('no-scroll');
  editor.dirty = false;
  if (!fromRoute) setHash(`#${editor.kind}s`);
  return true;
}

function validateEditor() {
  const d = editor.data;
  const errors = [];
  for (const f of fieldsFor(editor.kind)) {
    if (f.required && !htmlToText(d[f.key]) && !String(d[f.key] || '').includes('<img')) {
      errors.push([f.key, 'Champ obligatoire.']);
    }
  }
  if (editor.kind === 'post' && d.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) {
    errors.push(['slug', 'Uniquement des minuscules, chiffres et tirets.']);
  }
  if (editor.kind === 'post' && d.slug) {
    const dup = (cache.posts || []).find(p => p.slug === d.slug && p.id !== d.id);
    if (dup) errors.push(['slug', `Déjà utilisé par « ${dup.title} ».`]);
  }
  if (d.start_date && d.end_date && /^\d{4}-\d{2}$/.test(d.start_date) && d.end_date < d.start_date) {
    errors.push(['end_date', 'La fin est avant le début.']);
  }
  document.querySelectorAll('.field.invalid').forEach(el => el.classList.remove('invalid'));
  for (const [key, msg] of errors) {
    const el = document.querySelector(`.field[data-key="${key}"]`);
    if (!el) continue;
    el.classList.add('invalid');
    el.querySelector('.field-error').textContent = msg;
  }
  if (errors.length) {
    setEditorPane('form');
    const first = document.querySelector(`.field[data-key="${errors[0][0]}"]`);
    first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    first?.querySelector('input, textarea, select, [contenteditable]')?.focus();
    toast(errors.length === 1 ? errors[0][1] : `${errors.length} champs à corriger.`, true);
  }
  return !errors.length;
}

function bodyFor(kind, data) {
  const body = { ...data };
  for (const k of LIST_KEYS) body[k] = JSON.stringify(parseList(data[k]));
  body.featured = Number(data.featured) ? 1 : 0;
  if (kind === 'post') body.published = Number(data.published) ? 1 : 0;
  body.sort_order = Number(data.sort_order) || 0;
  return body;
}

async function saveEditor(e) {
  e?.preventDefault();
  if (!validateEditor()) return;
  const kind = editor.kind;
  const id = editor.data.id;
  const endpoint = kind === 'post' ? '/posts' : '/cards';
  const btn = $('editor-form').querySelector('button[type=submit]');
  btn.disabled = true;
  try {
    const res = await api(endpoint, { method: id ? 'PUT' : 'POST', body: JSON.stringify(bodyFor(kind, editor.data)) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast(out.error || 'Erreur lors de l\'enregistrement.', true);
      return;
    }
    localStorage.removeItem(draftKey());
    if (!id && out.id) editor.data.id = out.id;
    await ensure(`${kind}s`, true);
    const fresh = cache[`${kind}s`].find(x => x.id === editor.data.id);
    if (fresh) editor.data = { ...fresh };
    editor.initial = snapshot();
    editor.dirty = false;
    editor.hash = `#${kind}s/${editor.data.id}`;
    history.replaceState(null, '', editor.hash);
    $('editor-kind').textContent = kind === 'post' ? 'Publication' : 'Carte';
    $('editor-delete').hidden = false;
    $('editor-view').hidden = false;
    $('editor-view').href = kind === 'post' ? postUrl(editor.data) : cardUrl(editor.data);
    updateEditorState();
    toast(kind === 'post' && !editor.data.published ? 'Enregistré (brouillon, pas visible sur le site) ✓' : 'Enregistré, en ligne ✓');
    updateCounts();
    const tab = parseHash().tab;
    if (tab === 'cards') renderCards();
    if (tab === 'posts') renderPosts();
  } catch {
    toast('Impossible de contacter le serveur. Rien n\'est perdu : le brouillon est gardé.', true);
  } finally {
    btn.disabled = false;
  }
}

async function deleteFromEditor() {
  const { kind, data } = editor;
  const ok = kind === 'post' ? await deletePost(data.id) : await deleteCard(data.id);
  if (ok) {
    editor.dirty = false;
    localStorage.removeItem(draftKey());
    closeEditor();
  }
}

// ---- Posts ------------------------------------------------------------------

function renderPosts() {
  const q = $('posts-search').value;
  const f = ui.postsFilter;
  const list = (cache.posts || []).filter(p =>
    matches(p, q, ['title', 'slug', 'summary', 'tags', 'category', 'context', 'languages', 'tools'])
    && (f === 'all' || (f === 'published' && p.published) || (f === 'draft' && !p.published)
        || (f === 'featured' && p.featured)));
  $('posts-list').innerHTML = list.map(p => `
    <div class="item-row" data-action="edit-post" data-id="${p.id}" tabindex="0">
      ${p.image_url ? `<img class="row-thumb" src="${escapeHtml(p.image_url)}" alt="" loading="lazy">` : '<span class="row-thumb empty">✎</span>'}
      <div class="item-main">
        <strong>${escapeHtml(p.title)}</strong>
        <span class="badges">
          ${p.published ? '<span class="badge ok">publié</span>' : '<span class="badge draft">brouillon</span>'}
          ${p.featured ? '<span class="badge star">★</span>' : ''}
        </span>
        <div class="item-sub">${escapeHtml(truncate(p.summary || '', 120))}</div>
        <div class="item-sub">${escapeHtml(String(p.created_at || '').slice(0, 10))} · ${escapeHtml(p.slug)}</div>
      </div>
      <div class="item-actions">
        <button data-action="toggle-post" data-id="${p.id}" title="Publier / dépublier">${p.published ? 'Dépublier' : 'Publier'}</button>
        <button data-action="dup-post" data-id="${p.id}" title="Dupliquer">⧉</button>
        <a class="btn-small" href="${postUrl(p)}" target="_blank" rel="noopener" title="Voir sur le site">↗</a>
        <button class="danger" data-action="delete-post" data-id="${p.id}" title="Supprimer">🗑</button>
      </div>
    </div>`).join('') || '<p class="muted">Aucun post ne correspond.</p>';
}

async function togglePost(id) {
  const p = cache.posts.find(x => x.id === id);
  if (!p) return;
  const res = await api('/posts', { method: 'PUT', body: JSON.stringify(bodyFor('post', { ...p, published: p.published ? 0 : 1 })) });
  if (!res.ok) { toast('Erreur lors de la mise à jour.', true); return; }
  toast(p.published ? 'Post dépublié.' : 'Post publié ✓');
  await ensure('posts', true);
  renderTab(parseHash().tab);
}

async function deletePost(id) {
  const p = cache.posts.find(x => x.id === id);
  if (!confirm(`Supprimer définitivement le post « ${p?.title || id} » ?\nCette action est irréversible.`)) return false;
  const res = await api(`/posts?id=${id}`, { method: 'DELETE' });
  if (!res.ok) { toast('Erreur lors de la suppression.', true); return false; }
  toast('Post supprimé.');
  await ensure('posts', true);
  renderTab(parseHash().tab);
  return true;
}

function duplicate(kind, id) {
  const src = cache[`${kind}s`].find(x => x.id === id);
  if (!src) return;
  const copy = { ...src, id: undefined, title: `${src.title} (copie)` };
  delete copy.created_at;
  if (kind === 'post') {
    copy.slug = `${src.slug}-copie`;
    copy.published = 0;
    copy.created_at = new Date().toISOString().slice(0, 10);
  }
  ui.pendingNew = { kind, data: copy };
  setHash(`#${kind}s/new`);
}

// ---- Cartes -----------------------------------------------------------------

// Même ordre que sur le site (assets/js/api.js, sortCards) : ★ d'abord, puis
// sort_order, puis l'ordre chronologique de l'API.
function sitePageCards(page) {
  const list = (cache.cards || []).filter(c => c.page === page);
  return list.map((c, i) => [c, i]).sort(([a, ia], [b, ib]) =>
    (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (a.sort_order ?? 0) - (b.sort_order ?? 0) || ia - ib)
    .map(([c]) => c);
}

function renderCardFilters() {
  const chip = (key, label) => `<button class="chip ${ui.cardsFilter === key ? 'active' : ''}"
    data-filter="${key}">${label}</button>`;
  $('cards-filter').innerHTML = chip('all', `Toutes (${(cache.cards || []).length})`)
    + CARD_PAGES.map(pg => chip(pg.id, `${pg.label} (${(cache.cards || []).filter(c => c.page === pg.id).length})`)).join('');
}

function renderCards() {
  renderCardFilters();
  const q = $('cards-search').value;
  const canDrag = !q;
  const html = CARD_PAGES.map(pg => {
    if (ui.cardsFilter !== 'all' && ui.cardsFilter !== pg.id) return '';
    const group = sitePageCards(pg.id).filter(c =>
      matches(c, q, ['title', 'subtitle', 'location', 'date_range', 'tags', 'context', 'languages', 'tools', 'category', 'description']));
    if (!group.length && q) return '';
    return `<h3 class="group-title">${escapeHtml(pg.label)} <span class="muted">(${group.length})</span>
      <span class="spacer"></span>
      <button class="btn-small" data-action="new-card" data-page="${pg.id}">+ Ajouter</button>
      <a href="#pages/${pg.id}" class="btn-small">Voir la page</a></h3>
      <div class="card-group" data-page="${pg.id}">`
      + group.map(c => `
      <div class="item-row" data-action="edit-card" data-id="${c.id}" tabindex="0" data-card="${c.id}">
        ${canDrag ? '<span class="drag-handle" title="Glisser pour réordonner">⠿</span>' : ''}
        ${c.image_url ? `<img class="row-thumb" src="${escapeHtml(c.image_url)}" alt="" loading="lazy">` : ''}
        <div class="item-main">
          <strong>${escapeHtml(htmlToText(c.title))}</strong>
          <div class="item-sub">${escapeHtml([c.location, c.date_range].filter(Boolean).join(' · '))}</div>
          <div class="item-sub">${escapeHtml(truncate(htmlToText(c.description), 120))}</div>
        </div>
        <div class="item-actions">
          <button class="star-btn ${c.featured ? 'on' : ''}" data-action="star-card" data-id="${c.id}" title="${c.featured ? 'Retirer la mise en avant' : 'Mettre en avant'}">★</button>
          <button data-action="dup-card" data-id="${c.id}" title="Dupliquer">⧉</button>
          <button class="danger" data-action="delete-card" data-id="${c.id}" title="Supprimer">🗑</button>
        </div>
      </div>`).join('') + (group.length ? '' : '<p class="muted small">Aucune carte sur cette page.</p>') + '</div>';
  }).join('');
  $('cards-list').innerHTML = html || '<p class="muted">Aucune carte ne correspond.</p>';
}

async function putCard(card) {
  const res = await api('/cards', { method: 'PUT', body: JSON.stringify(bodyFor('card', card)) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

async function starCard(id) {
  const c = cache.cards.find(x => x.id === id);
  if (!c) return;
  try {
    await putCard({ ...c, featured: c.featured ? 0 : 1 });
    toast(c.featured ? 'Mise en avant retirée.' : 'Carte mise en avant ★');
    await ensure('cards', true);
    renderCards();
  } catch { toast('Erreur lors de la mise à jour.', true); }
}

async function deleteCard(id) {
  const c = cache.cards.find(x => x.id === id);
  if (!confirm(`Supprimer la carte « ${htmlToText(c?.title) || id} » ?\nCette action est irréversible.`)) return false;
  const res = await api(`/cards?id=${id}`, { method: 'DELETE' });
  if (!res.ok) { toast('Erreur lors de la suppression.', true); return false; }
  toast('Carte supprimée.');
  await ensure('cards', true);
  renderTab(parseHash().tab);
  return true;
}

// -- Glisser-déposer pour l'ordre d'affichage --

let dragRow = null;

function onDragStart(e) {
  const row = e.target.closest('.item-row[data-card]');
  if (!row || !row.dataset.dragArmed) { e.preventDefault(); return; }
  dragRow = row;
  row.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', row.dataset.card);
}

function onDragOver(e) {
  if (!dragRow) return;
  const group = e.target.closest('.card-group');
  if (!group || group !== dragRow.parentElement) return;
  e.preventDefault();
  const rows = [...group.querySelectorAll('.item-row:not(.dragging)')];
  const after = rows.find(r => e.clientY < r.getBoundingClientRect().top + r.offsetHeight / 2);
  if (after) group.insertBefore(dragRow, after);
  else group.appendChild(dragRow);
}

async function onDragEnd() {
  if (!dragRow) return;
  const group = dragRow.parentElement;
  dragRow.classList.remove('dragging');
  delete dragRow.dataset.dragArmed;
  dragRow.draggable = false;
  dragRow = null;
  const ids = [...group.querySelectorAll('.item-row[data-card]')].map(r => Number(r.dataset.card));
  const before = sitePageCards(group.dataset.page).map(c => c.id);
  if (ids.join() === before.join()) return;
  const changed = [];
  ids.forEach((id, i) => {
    const c = cache.cards.find(x => x.id === id);
    const order = (i + 1) * 10;
    if (c && Number(c.sort_order) !== order) changed.push({ ...c, sort_order: order });
  });
  try {
    await Promise.all(changed.map(putCard));
    toast('Nouvel ordre en ligne ✓');
  } catch {
    toast('L\'ordre n\'a pas pu être enregistré entièrement.', true);
  }
  await ensure('cards', true);
  renderCards();
}

// ---- Visites ----------------------------------------------------------------

function renderVisits() {
  const d = cache.visits;
  const maxViews = Math.max(1, ...d.months.map(m => m.vues));
  const bar = (n) => `<span class="bar" style="width:${Math.round((n / maxViews) * 100)}%"></span>`;
  $('visits-content').innerHTML = `
    <div class="stat-cards">
      ${statCard(d.visiteurs_30j, 'visiteurs (30 jours)')}
      ${statCard(d.visites_30j, 'vues (30 jours)')}
      ${statCard(d.total_visiteurs, 'visiteurs au total')}
      ${statCard(d.total_visits, 'vues au total')}
    </div>
    <h3>Par mois</h3>
    ${d.months.length ? `<table class="data-table"><thead><tr><th>Mois</th><th>Visiteurs</th><th>Vues</th><th class="bar-col"></th></tr></thead><tbody>
      ${d.months.map(m => `<tr><td>${escapeHtml(m.mois)}</td><td>${m.visiteurs}</td><td>${m.vues}</td><td class="bar-col">${bar(m.vues)}</td></tr>`).join('')}
    </tbody></table>` : '<p class="muted">Aucune visite enregistrée pour le moment.</p>'}
    <h3>Vues par page</h3>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Page</th><th>Visiteurs</th><th>Vues</th><th>Dernière</th></tr></thead><tbody>
      ${d.pages.map(p => `<tr><td>${escapeHtml(p.page)}</td><td>${p.visiteurs}</td><td>${p.count}</td><td>${escapeHtml(p.derniere || '')}</td></tr>`).join('')}
    </tbody></table></div>
    <details class="details">
      <summary>50 dernières visites</summary>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Page</th><th>Session</th></tr></thead><tbody>
        ${d.recent.map(r => `<tr><td>${escapeHtml(r.visited_at)}</td><td>${escapeHtml(r.page)}</td><td>${escapeHtml(r.session_code || '')}</td></tr>`).join('')}
      </tbody></table></div>
    </details>
    <p class="stat-note">Vos propres visites ne sont plus comptées depuis ce navigateur.
    ${d.legacy_visits ? `Avant le passage au journal daté, l'ancien compteur totalisait ${d.legacy_visits} vues, sans dates ni visiteurs distincts.` : ''}
    ${d.total_sessions ? `${d.total_sessions} sessions ont été enregistrées au total, dont beaucoup avant cette correction : ce chiffre n'est pas comparable aux visiteurs ci-dessus.` : ''}</p>`;
}

// ---- Messages ---------------------------------------------------------------

// Ce que devient l'email d'alerte, message par message. « disabled » n'est pas
// une erreur : c'est un message reçu alors que Resend n'était pas configuré.
const MAIL_LABELS = {
  sent: ['Email envoyé', 'ok'],
  failed: ["Échec de l'envoi", 'ko'],
  pending: ['Envoi en cours', 'wait'],
  disabled: ['Sans alerte email', 'off'],
};

function renderMessages() {
  const q = $('messages-search').value;
  const msgs = (cache.messages || []).filter(m => matches(m, q, ['nom', 'email', 'sujet', 'message']));
  if (!msgs.length) { $('messages-content').innerHTML = '<p class="muted">Aucun message.</p>'; return; }
  $('messages-content').innerHTML = msgs.map(m => {
    const [label, cls] = MAIL_LABELS[m.mail_status] || ['Sans alerte email', 'off'];
    const reply = `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Re: ' + (m.sujet || 'votre message'))}`;
    return `
    <div class="msg-card">
      <div class="msg-head"><strong>${escapeHtml(m.nom)}</strong> · <a href="mailto:${escapeHtml(m.email)}">${escapeHtml(m.email)}</a>
        <span class="msg-date">${escapeHtml(formatDateTime(m.created_at))}</span>
        <span class="spacer"></span>
        <a class="btn-small" href="${escapeHtml(reply)}">Répondre</a>
        <button class="btn-small danger" data-action="delete-message" data-id="${m.id}" title="Supprimer">🗑</button></div>
      ${m.sujet ? `<div class="msg-subject">${escapeHtml(m.sujet)}</div>` : ''}
      <div class="msg-body">${escapeHtml(m.message)}</div>
      <div class="msg-mail ${cls}">${label}${m.mail_error ? ` : ${escapeHtml(m.mail_error)}` : ''}</div>
    </div>`;
  }).join('');
}

async function deleteMessage(id) {
  const m = cache.messages.find(x => x.id === id);
  if (!confirm(`Supprimer définitivement le message de ${m?.nom || 'cet expéditeur'} ?\nCette action est irréversible.`)) return;
  const res = await api(`/contact?id=${id}`, { method: 'DELETE' });
  if (!res.ok) {
    toast(res.status === 405 ? 'Suppression pas encore disponible : redéployez le site.' : 'Erreur lors de la suppression.', true);
    return;
  }
  toast('Message supprimé.');
  await ensure('messages', true);
  renderMessages();
  updateCounts();
}

async function testEmail() {
  const btn = $('test-email-btn');
  btn.disabled = true;
  btn.textContent = 'Envoi…';
  try {
    const res = await api('/contact?test_email=1');
    const d = await res.json().catch(() => ({}));
    toast(d.message || d.error || 'Réponse inattendue.', !res.ok || d.status !== 'sent');
  } catch {
    toast('Impossible de contacter le serveur.', true);
  }
  btn.disabled = false;
  btn.textContent = "Tester l'envoi d'email";
}

// ---- Recherche globale (Ctrl K) -------------------------------------------------

const palette = { items: [], results: [], index: 0 };

function paletteItems() {
  const items = [];
  const go = (hash) => () => setHash(hash);
  items.push({ icon: '＋', title: 'Nouvelle carte', sub: 'Action', run: () => openNew('card') });
  items.push({ icon: '＋', title: 'Nouveau post', sub: 'Action', run: () => openNew('post') });
  SITE_PAGES.forEach(pg => items.push({ icon: '📄', title: pg.label, sub: 'Page · modifier les textes', run: go(`#pages/${pg.id}`) }));
  for (const b of blocks.byKey.values()) {
    const pg = pageById(b.page);
    items.push({
      icon: '✎', title: b.label, sub: `${pg.label} · ${b.section}`,
      text: htmlToText(blockValue(b.key)), run: go(`#pages/${b.page}/${encodeURIComponent(b.key)}`),
    });
  }
  (cache.cards || []).forEach(c => items.push({
    icon: '▦', title: htmlToText(c.title), sub: `Carte · ${pageById(c.page)?.label || c.page}`,
    text: `${c.location || ''} ${c.date_range || ''} ${htmlToText(c.description)} ${c.tools || ''} ${c.languages || ''}`,
    run: go(`#cards/${c.id}`),
  }));
  (cache.posts || []).forEach(p => items.push({
    icon: '✍', title: p.title, sub: `Publication · ${p.published ? 'publiée' : 'brouillon'}`,
    text: `${p.summary || ''} ${p.tags || ''}`, run: go(`#posts/${p.id}`),
  }));
  TABS.forEach((t, i) => items.push({
    icon: '→', title: document.querySelector(`.tab-btn[data-tab="${t}"]`).firstChild.textContent.trim(),
    sub: `Onglet · touche ${i + 1}`, run: go(`#${t}`),
  }));
  return items;
}

function openPalette() {
  palette.items = paletteItems();
  $('palette').hidden = false;
  $('palette-input').value = '';
  filterPalette();
  $('palette-input').focus();
}

function closePalette() { $('palette').hidden = true; }

function filterPalette() {
  const q = normalize($('palette-input').value.trim());
  const scored = [];
  for (const it of palette.items) {
    if (!q) { if (!it.text) scored.push([0, it]); continue; }
    const title = normalize(it.title);
    const all = `${title} ${normalize(it.sub)} ${normalize(it.text)}`;
    const words = q.split(/\s+/);
    if (!words.every(w => all.includes(w))) continue;
    scored.push([title.startsWith(q) ? 3 : title.includes(q) ? 2 : 1, it]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  palette.results = scored.slice(0, 40).map(([, it]) => it);
  palette.index = 0;
  drawPalette();
}

function drawPalette() {
  const q = normalize($('palette-input').value.trim());
  $('palette-results').innerHTML = palette.results.map((it, i) => {
    let extra = '';
    if (q && it.text && !normalize(`${it.title} ${it.sub}`).includes(q.split(/\s+/)[0])) {
      const n = normalize(it.text).indexOf(q.split(/\s+/)[0]);
      if (n >= 0) extra = `<span class="pal-text">…${escapeHtml(it.text.slice(Math.max(0, n - 30), n + 60))}…</span>`;
    }
    return `<button type="button" class="pal-item ${i === palette.index ? 'active' : ''}" data-i="${i}">
      <span class="pal-icon">${it.icon}</span><span class="pal-main"><strong>${escapeHtml(it.title)}</strong>
      <span class="pal-sub">${escapeHtml(it.sub)}</span>${extra}</span></button>`;
  }).join('') || '<p class="muted pal-empty">Rien trouvé.</p>';
  $('palette-results').querySelector('.active')?.scrollIntoView({ block: 'nearest' });
}

function runPalette(i) {
  const it = palette.results[i];
  if (!it) return;
  closePalette();
  it.run();
}

function openNew(kind, page) {
  if (kind === 'card' && page) ui.pendingNew = { kind, data: { ...newDefaults('card'), page } };
  setHash(`#${kind}s/new`);
  if (parseHash().a === 'new' && $('editor').hidden) route();
}

// ---- Délégation des clics ---------------------------------------------------

function onAppClick(e) {
  const chip = e.target.closest('.chip');
  if (chip && chip.parentElement.matches('#posts-filter, #cards-filter')) {
    const target = chip.parentElement.id === 'posts-filter' ? 'postsFilter' : 'cardsFilter';
    ui[target] = chip.dataset.filter;
    if (target === 'postsFilter') {
      chip.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
      renderPosts();
    } else renderCards();
    return;
  }
  const pagePill = e.target.closest('[data-card-page]');
  if (pagePill) ui.cardsFilter = pagePill.dataset.cardPage;

  // Un lien ou un bouton à l'intérieur d'une ligne cliquable garde sa propre action.
  const el = e.target.closest('[data-action], a');
  if (!el || el.tagName === 'A') return;
  e.stopPropagation();
  const id = Number(el.dataset.id);
  const actions = {
    'edit-post': () => setHash(`#posts/${id}`),
    'toggle-post': () => togglePost(id),
    'delete-post': () => deletePost(id),
    'dup-post': () => duplicate('post', id),
    'edit-card': () => setHash(`#cards/${id}`),
    'star-card': () => starCard(id),
    'dup-card': () => duplicate('card', id),
    'delete-card': () => deleteCard(id),
    'new-post': () => openNew('post'),
    'new-card': () => openNew('card', el.dataset.page),
    'delete-message': () => deleteMessage(id),
    'select-block': () => (ui.block === el.dataset.key ? null : selectBlock(el.dataset.key)),
    'block-save': () => saveBlocks([ui.block]),
    'block-revert': () => setBlockValue(ui.block, savedValue(ui.block)),
    'block-original': () => setBlockValue(ui.block, blocks.byKey.get(ui.block).original),
    palette: openPalette,
    retry: () => renderTab(parseHash().tab, true),
  };
  actions[el.dataset.action]?.();
}

// ---- Raccourcis clavier -----------------------------------------------------

function onKey(e) {
  const mod = e.ctrlKey || e.metaKey;
  if (!$('palette').hidden) {
    if (e.key === 'Escape') closePalette();
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = palette.results.length;
      palette.index = (palette.index + (e.key === 'ArrowDown' ? 1 : -1) + n) % Math.max(n, 1);
      drawPalette();
    } else if (e.key === 'Enter') { e.preventDefault(); runPalette(palette.index); }
    return;
  }
  if ($('app').hidden) return;
  if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
  if (mod && e.key.toLowerCase() === 's') {
    e.preventDefault();
    if (!$('editor').hidden) saveEditor();
    else if (Object.keys(ui.blockDrafts).length) saveBlocks(Object.keys(ui.blockDrafts));
    return;
  }
  if (!$('editor').hidden) {
    if (e.key === 'Escape' && !e.target.closest('.rte, .tag-input')) closeEditor();
    return;
  }
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)
    || document.activeElement?.isContentEditable;
  if (typing) {
    if (e.key === 'Escape') document.activeElement.blur();
    return;
  }
  if (mod || e.altKey) return;
  // Entrée sur une ligne sélectionnée au clavier = l'ouvrir.
  if (e.key === 'Enter' && document.activeElement?.classList.contains('item-row')) {
    document.activeElement.click();
    return;
  }
  const n = Number(e.key);
  if (n >= 1 && n <= TABS.length) { setHash(`#${TABS[n - 1]}`); return; }
  if (e.key === '/') {
    const search = document.querySelector('.tab-panel:not([hidden]) .search');
    if (search) { e.preventDefault(); search.focus(); }
  }
  if (e.key.toLowerCase() === 'n') {
    const tab = parseHash().tab;
    if (tab === 'cards') openNew('card');
    else if (tab === 'posts' || tab === 'overview') openNew('post');
  }
  if (e.key.toLowerCase() === 'r') refresh();
}

// ---- Init -------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', async () => {
  // Empêche le remplissage automatique du navigateur : champ en lecture seule
  // tant que l'utilisatrice ne clique pas dedans, et vidé au chargement.
  const pwInput = $('login-pw');
  pwInput.value = '';
  const unlock = () => pwInput.removeAttribute('readonly');
  pwInput.addEventListener('focus', unlock);
  pwInput.addEventListener('mousedown', unlock);
  $('pw-toggle').addEventListener('click', () => {
    pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
    pwInput.focus();
  });

  $('login-form').addEventListener('submit', doLogin);
  $('test-email-btn').addEventListener('click', testEmail);
  $('logout-btn').addEventListener('click', logout);
  $('refresh-btn').addEventListener('click', refresh);
  $('palette-btn').addEventListener('click', openPalette);

  // Éditeur plein écran
  $('editor-form').addEventListener('submit', saveEditor);
  $('editor-close').addEventListener('click', () => closeEditor());
  $('editor-delete').addEventListener('click', deleteFromEditor);
  $('editor-switch').addEventListener('click', (e) => { const b = e.target.closest('[data-pane]'); if (b) setEditorPane(b.dataset.pane); });
  $('editor-device').addEventListener('click', (e) => { const b = e.target.closest('[data-device]'); if (b) setDevice('editor-device', 'editor-stage', b.dataset.device); });
  $('editor-draft').addEventListener('click', (e) => {
    const b = e.target.closest('[data-action]');
    if (b) restoreDraft(b.dataset.action === 'draft-restore');
  });
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data?.adminPreviewReady) return;
    editor.previewReady = true;
    sendPreview();
  });

  // Textes des pages
  $('blocks-search').addEventListener('input', renderBlocksList);
  $('page-device').addEventListener('click', (e) => { const b = e.target.closest('[data-device]'); if (b) setDevice('page-device', 'page-stage', b.dataset.device); });
  $('pages-save').addEventListener('click', () => saveBlocks(Object.keys(ui.blockDrafts)));
  $('pages-discard').addEventListener('click', discardBlocks);

  // Listes
  $('new-post-btn').addEventListener('click', () => openNew('post'));
  $('new-card-btn').addEventListener('click', () => openNew('card'));
  $('posts-search').addEventListener('input', renderPosts);
  $('cards-search').addEventListener('input', renderCards);
  $('messages-search').addEventListener('input', renderMessages);
  const cardsList = $('cards-list');
  cardsList.addEventListener('mousedown', (e) => {
    const handle = e.target.closest('.drag-handle');
    const row = e.target.closest('.item-row[data-card]');
    if (handle && row) { row.dataset.dragArmed = '1'; row.draggable = true; }
  });
  cardsList.addEventListener('mouseup', (e) => {
    const row = e.target.closest('.item-row[data-card]');
    if (row && !dragRow) { delete row.dataset.dragArmed; row.draggable = false; }
  });
  cardsList.addEventListener('dragstart', onDragStart);
  cardsList.addEventListener('dragover', onDragOver);
  cardsList.addEventListener('dragend', onDragEnd);
  cardsList.addEventListener('click', (e) => { if (e.target.closest('.drag-handle')) e.stopPropagation(); }, true);

  // Recherche globale
  $('palette-input').addEventListener('input', filterPalette);
  $('palette').addEventListener('mousedown', (e) => { if (e.target.id === 'palette') closePalette(); });
  $('palette-results').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) runPalette(Number(b.dataset.i)); });

  $('app').addEventListener('click', onAppClick);
  // Vignette introuvable : on la retire. `error` ne remonte pas, d'où la capture.
  $('app').addEventListener('error', (e) => { if (e.target.matches('img.row-thumb')) e.target.remove(); }, true);
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', () => { if (!$('app').hidden) route(); });
  window.addEventListener('beforeunload', (e) => {
    if (!$('editor').hidden && editor.dirty) e.preventDefault();
  });

  if (await checkAuth()) showApp();
});
