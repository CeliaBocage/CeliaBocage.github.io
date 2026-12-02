// ===== Admin – tableau de bord =====
// Le mot de passe est saisi à la connexion, gardé en sessionStorage (effacé à la
// fermeture de l'onglet) et envoyé dans le header `x-admin-password` à chaque appel.
// L'onglet courant vit dans l'URL (#posts, #cards…) : rechargement et bouton
// « précédent » du navigateur gardent la position.

const API_BASE = 'https://celia-bocage-github-io.vercel.app/api';
const PW_KEY = 'admin_pw';
const TABS = ['overview', 'posts', 'cards', 'visits', 'messages'];
const CARD_PAGES = ['formations', 'experiences', 'projets', 'vie-associative', 'passions'];
const LIST_KEYS = ['category', 'languages', 'tools', 'libraries', 'tags'];

const getPw = () => sessionStorage.getItem(PW_KEY) || '';
const setPw = (pw) => sessionStorage.setItem(PW_KEY, pw);
const clearPw = () => sessionStorage.removeItem(PW_KEY);
const $ = (id) => document.getElementById(id);

// Données chargées une fois, réutilisées par la vue d'ensemble et les onglets.
const cache = { posts: null, cards: null, visits: null, messages: null };
const ui = { postsFilter: 'all', cardsFilter: 'all', dirty: false };

// ---- Helpers ----------------------------------------------------------------

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function parseListToJson(str) {
  const arr = (str || '').split(',').map(s => s.trim()).filter(Boolean);
  return JSON.stringify(arr);
}

function jsonToListStr(jsonStr) {
  try { return (JSON.parse(jsonStr || '[]')).join(', '); } catch { return ''; }
}

function normalize(str) {
  return String(str ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function matches(item, query, keys) {
  if (!query) return true;
  const q = normalize(query);
  return keys.some(k => normalize(item[k]).includes(q));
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

const loaders = {
  posts: () => fetchJson('posts', '/posts?all=1'),
  cards: () => fetchJson('cards', '/cards'),
  visits: () => fetchJson('visits', '/visits?stats=1'),
  messages: () => fetchJson('messages', '/contact'),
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
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 3000);
}

function updateCounts() {
  if (cache.posts) $('count-posts').textContent = cache.posts.length;
  if (cache.cards) $('count-cards').textContent = cache.cards.length;
  if (cache.messages) $('count-messages').textContent = cache.messages.length;
}

function postUrl(p) { return `posts.html?slug=${encodeURIComponent(p.slug)}`; }
function cardUrl(c) { return `${encodeURIComponent(c.page)}.html`; }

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
      err.textContent = `Erreur serveur (${res.status}).`;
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
  // Compteurs des onglets dès l'arrivée, sans bloquer l'affichage.
  Promise.allSettled(Object.keys(loaders).map(k => ensure(k))).then(updateCounts);
  routeFromHash();
}

// ---- Onglets (routage par hash) --------------------------------------------

function currentTab() {
  const tab = location.hash.slice(1);
  return TABS.includes(tab) ? tab : 'overview';
}

function routeFromHash() {
  const tab = currentTab();
  document.querySelectorAll('.tab-btn').forEach(b => {
    const active = b.dataset.tab === tab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active);
  });
  document.querySelectorAll('.tab-panel').forEach(p => { p.hidden = p.id !== `tab-${tab}`; });
  renderTab(tab);
}

async function renderTab(tab, force = false) {
  const renderers = {
    overview: renderOverview, posts: renderPosts, cards: renderCards,
    visits: renderVisits, messages: renderMessages,
  };
  const needs = tab === 'overview' ? Object.keys(loaders) : [tab];
  const containers = {
    overview: 'overview-content', posts: 'posts-list', cards: 'cards-list',
    visits: 'visits-content', messages: 'messages-content',
  };
  const box = $(containers[tab]);
  if (needs.some(k => !cache[k]) || force) box.innerHTML = '<p class="muted">Chargement…</p>';
  const results = await Promise.allSettled(needs.map(k => ensure(k, force)));
  updateCounts();
  if (tab !== 'overview' && results[0].status === 'rejected') {
    box.innerHTML = `<p class="error-box">Erreur de chargement (${escapeHtml(results[0].reason.message)}).
      <button class="btn-ghost" data-action="retry">Réessayer</button></p>`;
    return;
  }
  renderers[tab]();
}

function refresh() {
  Object.keys(cache).forEach(k => { cache[k] = null; });
  renderTab(currentTab(), true).then(() => toast('Données actualisées.'));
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
  const perPage = CARD_PAGES.map(pg => {
    const n = cards ? cards.filter(c => c.page === pg).length : 0;
    return `<a class="page-pill" href="#cards" data-card-page="${pg}">${pg} <b>${n}</b></a>`;
  }).join('');
  const lastMsgs = (messages || []).slice(0, 3).map(m => `
    <a class="mini-row" href="#messages"><strong>${escapeHtml(m.nom)}</strong>
      <span class="muted">${escapeHtml(m.sujet || m.message).slice(0, 80)}</span>
      <span class="msg-date">${escapeHtml(m.created_at)}</span></a>`).join('');
  const lastPosts = (posts || []).slice(0, 3).map(p => `
    <button class="mini-row" data-action="edit-post" data-id="${p.id}"><strong>${escapeHtml(p.title)}</strong>
      ${p.published ? '<span class="badge ok">publié</span>' : '<span class="badge draft">brouillon</span>'}</button>`).join('');

  $('overview-content').innerHTML = `
    <div class="stat-cards">
      ${statCard(visits?.visiteurs_30j, 'visiteurs (30 j)', '#visits')}
      ${statCard(visits?.visites_30j, 'vues (30 j)', '#visits')}
      ${statCard(published, 'posts publiés', '#posts')}
      ${statCard(drafts, 'brouillons', '#posts')}
      ${statCard(cards?.length, 'cartes', '#cards')}
      ${statCard(messages?.length, 'messages', '#messages')}
    </div>
    <div class="quick-actions">
      <button class="btn-primary" data-action="new-post">+ Nouveau post</button>
      <button class="btn-primary" data-action="new-card">+ Nouvelle carte</button>
    </div>
    <div class="overview-grid">
      <div class="panel-box"><h3>Cartes par page</h3><div class="page-pills">${perPage}</div></div>
      <div class="panel-box"><h3>Derniers messages</h3>${lastMsgs || '<p class="muted">Aucun message.</p>'}</div>
      <div class="panel-box"><h3>Dernières publications</h3>${lastPosts || '<p class="muted">Aucun post.</p>'}</div>
    </div>`;
}

// ---- Générateur de formulaire (spec -> HTML, HTML -> objet) ------------------

const POST_FIELDS = [
  { section: 'Essentiel' },
  { key: 'title', label: 'Titre', type: 'text', required: true },
  { key: 'slug', label: 'Slug (identifiant URL, ex: mon-post)', type: 'text', required: true },
  { key: 'summary', label: 'Résumé', type: 'textarea', rows: 2 },
  { key: 'content', label: 'Contenu (HTML)', type: 'textarea', rows: 14, mono: true, required: true },
  { section: 'Publication' },
  { key: 'published', label: 'Publié (visible sur le site)', type: 'checkbox' },
  { key: 'featured', label: 'Mettre en vedette (★)', type: 'checkbox' },
  { key: 'created_at', label: 'Date', type: 'date' },
  { key: 'sort_order', label: 'Ordre de tri', type: 'number' },
  { section: 'Classement' },
  { key: 'context', label: 'Contexte (ex: STAGE, ÉCOLE, PERSO)', type: 'text' },
  { key: 'category', label: 'Catégories (séparées par des virgules)', type: 'list' },
  { key: 'languages', label: 'Langages (virgules)', type: 'list' },
  { key: 'tools', label: 'Outils (virgules)', type: 'list' },
  { key: 'libraries', label: 'Bibliothèques (virgules)', type: 'list' },
  { key: 'tags', label: 'Tags (virgules)', type: 'list' },
  { key: 'image_url', label: "URL de l'image (optionnel)", type: 'text' },
];

const CARD_FIELDS = [
  { section: 'Essentiel' },
  { key: 'page', label: 'Page', type: 'select', options: CARD_PAGES },
  { key: 'title', label: 'Titre', type: 'text', required: true },
  { key: 'subtitle', label: 'Sous-titre', type: 'text' },
  { key: 'location', label: 'Lieu', type: 'text' },
  { key: 'date_range', label: 'Période affichée (ex: 2023 - Présent)', type: 'text' },
  { key: 'description', label: 'Description (HTML)', type: 'textarea', rows: 10, mono: true },
  { section: 'Dates et ordre' },
  { key: 'start_date', label: 'Date début (AAAA-MM)', type: 'month' },
  { key: 'end_date', label: 'Date fin (vide = en cours)', type: 'month' },
  { key: 'sort_order', label: 'Ordre de tri', type: 'number' },
  { key: 'featured', label: 'En vedette', type: 'checkbox' },
  { section: 'Classement et liens' },
  { key: 'context', label: 'Contexte', type: 'text' },
  { key: 'category', label: 'Catégories (virgules)', type: 'list' },
  { key: 'languages', label: 'Langages (virgules)', type: 'list' },
  { key: 'tools', label: 'Outils (virgules)', type: 'list' },
  { key: 'libraries', label: 'Bibliothèques (virgules)', type: 'list' },
  { key: 'tags', label: 'Tags (virgules)', type: 'list' },
  { key: 'image_url', label: 'URL image', type: 'text' },
  { key: 'link_url', label: 'URL lien', type: 'text' },
];

function renderField(f, data) {
  if (f.section) return `<h4 class="form-section">${escapeHtml(f.section)}</h4>`;
  let value = data[f.key];
  if (LIST_KEYS.includes(f.key)) value = jsonToListStr(value);
  const id = `f-${f.key}`;
  const req = f.required ? 'required' : '';
  if (f.type === 'checkbox') {
    return `<label class="form-check"><input type="checkbox" id="${id}" ${value ? 'checked' : ''}> ${escapeHtml(f.label)}</label>`;
  }
  if (f.type === 'textarea') {
    return `<div class="form-row"><label for="${id}">${escapeHtml(f.label)}</label>
      <textarea id="${id}" rows="${f.rows || 4}" class="${f.mono ? 'mono' : ''}" ${req}>${escapeHtml(value)}</textarea></div>`;
  }
  if (f.type === 'select') {
    const opts = f.options.map(o => `<option value="${o}" ${value === o ? 'selected' : ''}>${o}</option>`).join('');
    return `<div class="form-row"><label for="${id}">${escapeHtml(f.label)}</label>
      <select id="${id}">${opts}</select></div>`;
  }
  // Les champs date/mois tolèrent les valeurs existantes : un format inattendu
  // retombe en champ texte pour ne jamais perdre la donnée.
  let type = f.type === 'list' ? 'text' : f.type;
  const v = String(value ?? '');
  if (type === 'date' && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) type = 'text';
  if (type === 'month' && v && !/^\d{4}-\d{2}$/.test(v)) type = 'text';
  return `<div class="form-row"><label for="${id}">${escapeHtml(f.label)}</label>
    <input type="${type}" id="${id}" value="${escapeHtml(value)}" ${req}></div>`;
}

function renderForm(fields, data = {}) {
  return fields.map(f => renderField(f, data)).join('');
}

function collectForm(fields) {
  const obj = {};
  for (const f of fields) {
    if (f.section) continue;
    const el = $(`f-${f.key}`);
    if (!el) continue;
    if (f.type === 'checkbox') obj[f.key] = el.checked ? 1 : 0;
    else if (LIST_KEYS.includes(f.key)) obj[f.key] = parseListToJson(el.value);
    else if (f.type === 'number') obj[f.key] = Number(el.value) || 0;
    else obj[f.key] = el.value.trim();
  }
  return obj;
}

// ---- Posts ------------------------------------------------------------------

function renderPosts() {
  const q = $('posts-search').value;
  const f = ui.postsFilter;
  const list = (cache.posts || []).filter(p =>
    matches(p, q, ['title', 'slug', 'summary', 'tags', 'category', 'context'])
    && (f === 'all' || (f === 'published' && p.published) || (f === 'draft' && !p.published)
        || (f === 'featured' && p.featured)));
  $('posts-list').innerHTML = list.map(p => `
    <div class="item-row" data-action="edit-post" data-id="${p.id}" tabindex="0">
      <div class="item-main">
        <strong>${escapeHtml(p.title)}</strong>
        <span class="badges">
          ${p.published ? '<span class="badge ok">publié</span>' : '<span class="badge draft">brouillon</span>'}
          ${p.featured ? '<span class="badge star">★</span>' : ''}
        </span>
        <div class="item-sub">${escapeHtml(p.slug)} · ${escapeHtml(p.created_at || '')}</div>
      </div>
      <div class="item-actions">
        <button data-action="toggle-post" data-id="${p.id}" title="Publier / dépublier">${p.published ? 'Dépublier' : 'Publier'}</button>
        <a class="btn-small" href="${postUrl(p)}" target="_blank" rel="noopener" title="Voir sur le site">↗</a>
        <button data-action="edit-post" data-id="${p.id}">Modifier</button>
        <button class="danger" data-action="delete-post" data-id="${p.id}">Supprimer</button>
      </div>
    </div>`).join('') || '<p class="muted">Aucun post ne correspond.</p>';
}

function openPostForm(data) {
  openEditor('post', data.id ? 'Modifier le post' : 'Nouveau post', POST_FIELDS, data,
             data.slug ? postUrl(data) : '');
}

async function togglePost(id) {
  const p = cache.posts.find(x => x.id === id);
  if (!p) return;
  const res = await api('/posts', {
    method: 'PUT', body: JSON.stringify({ ...p, published: p.published ? 0 : 1 }),
  });
  if (!res.ok) { toast('Erreur lors de la mise à jour.', true); return; }
  toast(p.published ? 'Post dépublié.' : 'Post publié ✓');
  await ensure('posts', true);
  renderTab(currentTab());
}

async function deletePost(id) {
  const p = cache.posts.find(x => x.id === id);
  if (!confirm(`Supprimer définitivement le post « ${p?.title || id} » ?`)) return;
  const res = await api(`/posts?id=${id}`, { method: 'DELETE' });
  if (!res.ok) { toast('Erreur lors de la suppression.', true); return; }
  toast('Post supprimé.');
  await ensure('posts', true);
  renderTab(currentTab());
}

// ---- Cartes -----------------------------------------------------------------

function renderCardFilters() {
  const counts = Object.fromEntries(CARD_PAGES.map(pg =>
    [pg, (cache.cards || []).filter(c => c.page === pg).length]));
  const chip = (key, label) => `<button class="chip ${ui.cardsFilter === key ? 'active' : ''}"
    data-filter="${key}">${label}</button>`;
  $('cards-filter').innerHTML = chip('all', `Toutes (${(cache.cards || []).length})`)
    + CARD_PAGES.map(pg => chip(pg, `${pg} (${counts[pg]})`)).join('');
}

function renderCards() {
  renderCardFilters();
  const q = $('cards-search').value;
  const list = (cache.cards || []).filter(c =>
    matches(c, q, ['title', 'subtitle', 'location', 'date_range', 'tags', 'context'])
    && (ui.cardsFilter === 'all' || c.page === ui.cardsFilter));
  // Groupées par page, dans l'ordre du site, pour s'y retrouver d'un coup d'œil.
  const html = CARD_PAGES.map(pg => {
    const group = list.filter(c => c.page === pg);
    if (!group.length) return '';
    return `<h3 class="group-title">${pg} <span class="muted">(${group.length})</span>
      <a href="${pg}.html" target="_blank" rel="noopener" class="link-site">↗ page</a></h3>`
      + group.map(c => `
      <div class="item-row" data-action="edit-card" data-id="${c.id}" tabindex="0">
        <div class="item-main">
          <strong>${escapeHtml(c.title)}</strong>
          <span class="badges">${c.featured ? '<span class="badge star">★</span>' : ''}</span>
          <div class="item-sub">${escapeHtml([c.subtitle, c.location, c.date_range].filter(Boolean).join(' · '))}</div>
        </div>
        <div class="item-actions">
          <button data-action="edit-card" data-id="${c.id}">Modifier</button>
          <button class="danger" data-action="delete-card" data-id="${c.id}">Supprimer</button>
        </div>
      </div>`).join('');
  }).join('');
  $('cards-list').innerHTML = html || '<p class="muted">Aucune carte ne correspond.</p>';
}

function openCardForm(data) {
  if (!data.id && ui.cardsFilter !== 'all') data = { page: ui.cardsFilter, ...data };
  openEditor('card', data.id ? 'Modifier la carte' : 'Nouvelle carte', CARD_FIELDS, data,
             data.page ? cardUrl(data) : '');
}

async function deleteCard(id) {
  const c = cache.cards.find(x => x.id === id);
  if (!confirm(`Supprimer la carte « ${c?.title || id} » ?`)) return;
  const res = await api(`/cards?id=${id}`, { method: 'DELETE' });
  if (!res.ok) { toast('Erreur lors de la suppression.', true); return; }
  toast('Carte supprimée.');
  await ensure('cards', true);
  renderTab(currentTab());
}

// ---- Éditeur ----------------------------------------------------------------

function openEditor(kind, title, fields, data, viewUrl) {
  $('form-title').textContent = title;
  $('form-fields').innerHTML = renderForm(fields, data);
  const form = $('editor-form');
  form.dataset.kind = kind;
  form.dataset.id = data.id || '';
  const view = $('editor-view');
  view.hidden = !(data.id && viewUrl);
  if (viewUrl) view.href = viewUrl;
  $('editor').hidden = false;
  document.body.classList.add('no-scroll');
  ui.dirty = false;
  const first = form.querySelector('input:not([type=checkbox]), textarea, select');
  if (first) first.focus();
}

function closeEditor(force = false) {
  if ($('editor').hidden) return;
  if (!force && ui.dirty && !confirm('Modifications non enregistrées. Fermer quand même ?')) return;
  $('editor').hidden = true;
  document.body.classList.remove('no-scroll');
  ui.dirty = false;
}

async function saveForm(e) {
  e.preventDefault();
  const form = $('editor-form');
  if (!form.reportValidity()) return;
  const kind = form.dataset.kind;
  const id = form.dataset.id;
  const data = collectForm(kind === 'post' ? POST_FIELDS : CARD_FIELDS);
  const endpoint = kind === 'post' ? '/posts' : '/cards';
  if (id) data.id = Number(id);

  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  try {
    const res = await api(endpoint, { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast(err.error || 'Erreur lors de l\'enregistrement.', true);
      return;
    }
    toast('Enregistré ✓');
    closeEditor(true);
    await ensure(kind === 'post' ? 'posts' : 'cards', true);
    renderTab(currentTab());
  } catch {
    toast('Impossible de contacter le serveur.', true);
  } finally {
    btn.disabled = false;
  }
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
        <span class="msg-date">${escapeHtml(m.created_at)}</span>
        <a class="btn-small" href="${escapeHtml(reply)}">Répondre</a></div>
      ${m.sujet ? `<div class="msg-subject">${escapeHtml(m.sujet)}</div>` : ''}
      <div class="msg-body">${escapeHtml(m.message)}</div>
      <div class="msg-mail ${cls}">${label}${m.mail_error ? ` : ${escapeHtml(m.mail_error)}` : ''}</div>
    </div>`;
  }).join('');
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

// ---- Délégation des clics ---------------------------------------------------

function onAppClick(e) {
  const chip = e.target.closest('.chip');
  if (chip) {
    const target = chip.parentElement.id === 'posts-filter' ? 'postsFilter' : 'cardsFilter';
    ui[target] = chip.dataset.filter;
    chip.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
    target === 'postsFilter' ? renderPosts() : renderCards();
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
    'edit-post': () => openPostForm(cache.posts.find(x => x.id === id) || {}),
    'toggle-post': () => togglePost(id),
    'delete-post': () => deletePost(id),
    'edit-card': () => openCardForm(cache.cards.find(x => x.id === id) || {}),
    'delete-card': () => deleteCard(id),
    'new-post': () => openPostForm({}),
    'new-card': () => openCardForm({}),
    retry: () => renderTab(currentTab(), true),
  };
  actions[el.dataset.action]?.();
}

// ---- Raccourcis clavier -----------------------------------------------------

function onKey(e) {
  const editorOpen = !$('editor').hidden;
  if (editorOpen) {
    if (e.key === 'Escape') closeEditor();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      $('editor-form').requestSubmit();
    }
    return;
  }
  if ($('app').hidden) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if (typing) {
    if (e.key === 'Escape') document.activeElement.blur();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  // Entrée sur une ligne sélectionnée au clavier = l'ouvrir.
  if (e.key === 'Enter' && document.activeElement?.classList.contains('item-row')) {
    document.activeElement.click();
    return;
  }
  const n = Number(e.key);
  if (n >= 1 && n <= TABS.length) { location.hash = TABS[n - 1]; return; }
  if (e.key === '/') {
    const search = document.querySelector('.tab-panel:not([hidden]) .search');
    if (search) { e.preventDefault(); search.focus(); }
  }
  if (e.key.toLowerCase() === 'n') {
    const tab = currentTab();
    if (tab === 'cards') openCardForm({});
    else if (tab === 'posts' || tab === 'overview') openPostForm({});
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
  $('editor-form').addEventListener('submit', saveForm);
  $('editor-form').addEventListener('input', () => { ui.dirty = true; });
  $('editor-cancel').addEventListener('click', () => closeEditor());
  $('editor-close').addEventListener('click', () => closeEditor());
  $('editor').addEventListener('mousedown', (e) => { if (e.target.id === 'editor') closeEditor(); });
  $('new-post-btn').addEventListener('click', () => openPostForm({}));
  $('new-card-btn').addEventListener('click', () => openCardForm({}));
  $('posts-search').addEventListener('input', renderPosts);
  $('cards-search').addEventListener('input', renderCards);
  $('messages-search').addEventListener('input', renderMessages);
  $('app').addEventListener('click', onAppClick);
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', () => { if (!$('app').hidden) routeFromHash(); });
  window.addEventListener('beforeunload', (e) => {
    if (ui.dirty && !$('editor').hidden) e.preventDefault();
  });

  if (await checkAuth()) showApp();
});
