// ===== Admin – analyse du trafic =====
// Onglet « Visites ». Chargé avant admin.js, dont il utilise les fonctions
// ($, escapeHtml, cache, ensure, statCard, toast…) au moment de l'affichage.

const VISIT_PERIODS = [[7, '7 jours'], [30, '30 jours'], [90, '90 jours'], [365, '12 mois'], [0, 'Tout']];
const PAGE_NAMES = {
  home: 'Accueil', cv: 'CV', 'cv-mobile': 'CV express', formations: 'Formations',
  experiences: 'Expériences', projets: 'Projets', 'vie-associative': 'Vie associative',
  passions: 'Passions', posts: 'Publications', 'mentions-legales': 'Mentions légales', 404: 'Page introuvable',
  ctf: 'CTF caché (/admin)', iqwack: 'Jeu IQWACK', sbom: 'SBOM (/sbom)',
};
const EVENT_NAMES = {
  cv: '📄 CV téléchargé', file: '📎 Fichier ouvert', outbound: '↗ Lien externe', email: '✉️ Clic sur l\'email',
  phone: '📞 Clic sur le téléphone', contact: '💬 Message envoyé', print: '🖨 Impression',
  form: '✍️ Formulaire commencé', copy: '📋 Texte copié', theme: '🌗 Thème changé', filter: '🔎 Filtre',
  terminal: '⌨️ Terminal', duck: '🦆 Canard trouvé', game: '🎮 Partie lancée', ctf: '🔓 CTF',
};
// Actions « utiles » ; le reste (jeux, terminal…) va dans les curiosités.
const ACTION_TYPES = ['cv', 'file', 'outbound', 'email', 'phone', 'form', 'contact', 'print', 'copy'];
const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

let visitDays = 30;

const pageName = (id) => PAGE_NAMES[id] || id;
const percent = (part, total) => (total ? `${Math.round((part / total) * 100)} %` : '–');

function formatDuration(seconds) {
  if (seconds === null || seconds === undefined) return '–';
  const s = Math.round(seconds);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`;
}

function countryName(code) {
  if (!code) return '';
  try { return new Intl.DisplayNames(['fr'], { type: 'region' }).of(code); } catch { return code; }
}

// Évolution par rapport à la période précédente de même durée.
function delta(now, before) {
  if (!before) return '';
  const change = Math.round(((now - before) / before) * 100);
  return `<span class="delta ${change < 0 ? 'down' : 'up'}">${change > 0 ? '+' : ''}${change} % vs avant</span>`;
}

function kpi(value, label, extra = '') {
  return `<div class="stat-card"><span class="stat-num">${value ?? '–'}</span>
    <span class="stat-label">${label}</span>${extra}</div>`;
}

function visitKpis(d) {
  const s = d.summary;
  const perVisit = s.visites ? (s.vues_suivies / s.visites).toFixed(1).replace('.', ',') : '–';
  const cvDownloads = d.events.filter(e => e.type === 'cv').reduce((sum, e) => sum + e.n, 0);
  return `<div class="stat-cards">
    ${kpi(s.visiteurs, 'visiteurs', delta(s.visiteurs, d.previous?.visiteurs))}
    ${kpi(s.vues, 'pages vues', delta(s.vues, d.previous?.vues))}
    ${kpi(s.visites, 'visites')}
    ${kpi(perVisit, 'pages par visite')}
    ${kpi(formatDuration(s.duree), 'durée moyenne d\'une visite')}
    ${kpi(percent(s.rebonds, s.visites), 'repartis après 1 page')}
    ${kpi(s.lecture === null ? '–' : `${s.lecture} %`, 'profondeur de lecture')}
    ${kpi(d.days ? percent(s.fideles, s.visiteurs) : '–', 'visiteurs venus avant la période')}
    ${kpi(cvDownloads, 'CV téléchargés')}
    ${kpi(s.messages, 'messages reçus')}
  </div>`;
}

// Une barre par jour (par mois au-delà de 4 mois), jours vides compris.
function timeSeries(d) {
  const byDay = new Map(d.daily.map(r => [r.jour, r]));
  const end = new Date();
  const start = new Date(d.days ? end.getTime() - d.days * 86400000 : `${d.daily[0]?.jour}T00:00:00Z`);
  const monthly = (end - start) / 86400000 > 120;
  const points = new Map();
  for (const t = new Date(start); t <= end; t.setUTCDate(t.getUTCDate() + 1)) {
    const day = t.toISOString().slice(0, 10);
    const key = monthly ? day.slice(0, 7) : day;
    const point = points.get(key) || { key, vues: 0, visiteurs: 0 };
    point.vues += byDay.get(day)?.vues || 0;
    // Par mois : cumul des visiteurs quotidiens.
    point.visiteurs += byDay.get(day)?.visiteurs || 0;
    points.set(key, point);
  }
  return { points: [...points.values()], monthly };
}

function trendChart(d) {
  if (!d.daily.length) return '';
  const { points, monthly } = timeSeries(d);
  const max = Math.max(1, ...points.map(p => p.vues));
  const label = (key) => new Date(`${key}${monthly ? '-01' : ''}T12:00:00Z`)
    .toLocaleDateString('fr-FR', monthly ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' });
  const bars = points.map(p => {
    const tip = `${label(p.key)} : ${p.vues} vues, ${p.visiteurs} visiteurs${monthly ? ' (cumul par jour)' : ''}`;
    return `<span class="col" title="${escapeHtml(tip)}"><i style="height:${(p.vues / max) * 100}%"></i></span>`;
  }).join('');
  return `<section class="panel-box">
    <h3>Pages vues par ${monthly ? 'mois' : 'jour'} <span class="muted">(maximum : ${max})</span></h3>
    <div class="columns">${bars}</div>
    <div class="axis"><span>${label(points[0].key)}</span><span>${label(points[points.length - 1].key)}</span></div>
  </section>`;
}

// Jour de la semaine × heure, dans le fuseau du navigateur de l'admin.
function heatmap(d) {
  const grid = WEEKDAYS.map(() => new Array(24).fill(0));
  for (const row of d.hours) {
    const t = new Date(`${row.heure.replace(' ', 'T')}:00:00Z`);
    grid[(t.getDay() + 6) % 7][t.getHours()] += row.vues;
  }
  const max = Math.max(1, ...grid.flat());
  const lines = grid.map((hours, i) => `<span class="heat-day">${WEEKDAYS[i]}</span>${hours.map((n, h) =>
    `<span class="heat-cell" style="--heat:${n ? 0.15 + 0.85 * (n / max) : 0}" title="${WEEKDAYS[i]} ${h} h : ${n} vue${n > 1 ? 's' : ''}"></span>`,
  ).join('')}`).join('');
  const hours = Array.from({ length: 24 }, (_, h) => `<span class="heat-hour">${h % 6 ? '' : `${h}h`}</span>`).join('');
  return `<section class="panel-box"><h3>Quand vient-on ? <span class="muted">(votre heure locale)</span></h3>
    <div class="table-wrap"><div class="heatmap">${lines}<span></span>${hours}</div></div></section>`;
}

// Classement en barres : [libellé, valeur].
function ranking(title, entries) {
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  const max = Math.max(1, ...entries.map(([, n]) => n));
  const rows = entries.map(([label, n]) => `<li title="${escapeHtml(label)} : ${n} (${percent(n, total)})">
    <span class="rank-label">${escapeHtml(label)}</span><span class="rank-value">${n}</span>
    <span class="bar" style="width:${(n / max) * 100}%"></span></li>`).join('');
  return `<section class="panel-box"><h3>${title}</h3>
    ${rows ? `<ol class="ranking">${rows}</ol>` : '<p class="muted small">Pas encore de données.</p>'}</section>`;
}

const labelled = (list, name = (label) => label) => list.map(r => [name(r.label), r.n]);

function pageTable(title, first, list, name) {
  if (!list.length) return '';
  return `<h3>${title}</h3>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>${first}</th><th>Visiteurs</th><th>Vues</th>
      <th>Temps moyen</th><th>Lecture</th>${'chargement' in list[0] ? '<th>Chargement</th>' : ''}</tr></thead><tbody>
    ${list.map(r => `<tr><td>${name(r)}</td><td>${r.visiteurs}</td><td>${r.vues}</td>
      <td>${formatDuration(r.duree)}</td><td>${r.lecture === null ? '–' : `${r.lecture} %`}</td>
      ${'chargement' in r ? `<td>${r.chargement === null ? '–' : `${(r.chargement / 1000).toFixed(1).replace('.', ',')} s`}</td>` : ''}</tr>`).join('')}
    </tbody></table></div>`;
}

function contentName(path) {
  const query = new URLSearchParams(path.split('?')[1]);
  const slug = query.get('slug');
  if (slug) return cache.posts?.find(p => p.slug === slug)?.title || slug;
  const card = cache.cards?.find(c => String(c.id) === query.get('id'));
  return card?.title || path;
}

// Du simple passage jusqu'au message : à quelle étape perd-on les visiteurs ?
function funnel(d) {
  const f = d.funnel;
  if (!f?.visites) return '';
  const steps = [
    ['Visites', f.visites], ['Plus d\'une page vue', f.plusieurs], ['CV consulté', f.cv_vu],
    ['CV téléchargé', f.cv_pdf], ['Contact commencé (formulaire, email, tél.)', f.contact_tente], ['Message envoyé', f.contact],
  ];
  return `<section class="panel-box"><h3>Parcours vers le contact <span class="muted">(part des visites)</span></h3>
    <ol class="ranking funnel">${steps.map(([label, n]) => `<li><span class="rank-label">${label}</span>
      <span class="rank-value">${n} <span class="muted">· ${percent(n, f.visites)}</span></span>
      <span class="bar" style="width:${(n / f.visites) * 100}%"></span></li>`).join('')}</ol></section>`;
}

function conversionTable(d) {
  if (!d.conversion.length) return '';
  return `<h3>Qualité des visites par source</h3>
    <p class="panel-note">Une visite « aboutie » a téléchargé le CV, cliqué l'email ou le téléphone, ou envoyé un message.</p>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Source</th><th>Visites</th><th>Pages / visite</th>
      <th>Durée</th><th>Repartis après 1 page</th><th>Abouties</th></tr></thead><tbody>
    ${d.conversion.map(r => `<tr><td>${escapeHtml(r.source)}</td><td>${r.visites}</td>
      <td>${String(r.pages ?? '–').replace('.', ',')}</td><td>${formatDuration(r.duree)}</td>
      <td>${percent(r.rebonds, r.visites)}</td><td><strong>${r.conversions}</strong> <span class="muted">(${percent(r.conversions, r.visites)})</span></td></tr>`).join('')}
    </tbody></table></div>`;
}

// Sections de chaque page, dans l'ordre de leur audience.
function sectionsTable(d) {
  if (!d.sections.length) return '';
  const visits = Object.fromEntries(d.pages.map(p => [p.page, p.visites]));
  const groups = [...new Set(d.sections.map(r => r.page))];
  return `<h3>Jusqu'où lit-on ? <span class="muted">(sections affichées à l'écran, part des visites de la page)</span></h3>
    <div class="stat-grid">${groups.map(page => {
      const rows = d.sections.filter(r => r.page === page);
      return `<section class="panel-box"><h3>${escapeHtml(pageName(page))}</h3><ol class="ranking">
        ${rows.map(r => `<li title="${escapeHtml(r.section)}"><span class="rank-label">${escapeHtml(r.section)}</span>
          <span class="rank-value">${percent(r.n, visits[page])}</span>
          <span class="bar" style="width:${Math.min(100, (r.n / (visits[page] || r.n)) * 100)}%"></span></li>`).join('')}
      </ol></section>`;
    }).join('')}</div>`;
}

function notFoundTable(d) {
  if (!d.notFound.length) return '';
  return `<h3>Adresses introuvables (404)</h3>
    <p class="panel-note">Un lien cassé quelque part, ou une ancienne adresse à rediriger dans vercel.json.</p>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Adresse</th><th>Fois</th><th>Venus de</th><th>Dernière</th></tr></thead><tbody>
    ${d.notFound.map(r => `<tr><td><code>${escapeHtml(r.path)}</code></td><td>${r.n}</td>
      <td>${escapeHtml(r.referents || '–')}</td><td>${escapeHtml(formatDateTime(r.derniere))}</td></tr>`).join('')}
    </tbody></table></div>`;
}

// Jeux, terminal, canards, filtres : ce que les curieux font du site.
function curiosities(d) {
  const of = (type) => d.events.filter(e => e.type === type).map(e => [e.target || '?', e.n]);
  return `<h3>Curiosités et usages</h3>
    <div class="stat-grid">
      ${ranking('Commandes du terminal', of('terminal'))}
      ${ranking('Canards trouvés', of('duck'))}
      ${ranking('Parties lancées', of('game'))}
      ${ranking('CTF : verrous ouverts', of('ctf').sort((a, b) => a[0].localeCompare(b[0])))}
      ${ranking('Filtres utilisés', of('filter'))}
      ${ranking('Passages au thème…', of('theme'))}
      ${ranking('Thème à l\'arrivée', labelled(d.themes))}
      ${ranking('Connexion (Chrome)', labelled(d.connections))}
      ${ranking('Sujets copiés', of('copy'))}
    </div>`;
}

function eventsTable(d) {
  const events = d.events.filter(e => ACTION_TYPES.includes(e.type));
  if (!events.length) return '';
  return `<h3>Actions des visiteurs</h3>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Action</th><th>Cible</th><th>Fois</th><th>Visiteurs</th></tr></thead><tbody>
    ${events.map(e => `<tr><td>${EVENT_NAMES[e.type] || escapeHtml(e.type)}</td><td>${escapeHtml(e.target || '')}</td>
      <td>${e.n}</td><td>${e.visiteurs}</td></tr>`).join('')}
    </tbody></table></div>`;
}

function journey(j) {
  const who = j.nom ? escapeHtml(j.nom) : `Visiteur ${escapeHtml(j.session_code || 'inconnu')}`;
  const place = [j.city, countryName(j.country)].filter(Boolean).join(', ');
  const facts = [j.source, place, j.device, j.browser, j.os].filter(Boolean).map(escapeHtml).join(' · ');
  const steps = j.steps.map(s => {
    const name = s.path?.includes('?') ? contentName(s.path) : pageName(s.page);
    return `<li><span>${escapeHtml(name)}</span> <span class="muted">${formatDuration(s.duration)}</span></li>`;
  }).join('');
  const byType = new Map();
  j.events.forEach(e => byType.set(e.type, [...(byType.get(e.type) || []), e.target || '']));
  const actions = [...byType].map(([type, targets]) => `<span class="badge ${ACTION_TYPES.includes(type) ? 'ok' : ''}" title="${escapeHtml(targets.join(', '))}">${EVENT_NAMES[type] || escapeHtml(type)}${targets.length > 1 ? ` ×${targets.length}` : ''}</span>`).join(' ');
  return `<details class="journey">
    <summary><strong>${who}</strong> <span class="badge">${j.rang > 1 ? `${j.rang}e visite` : '1re visite'}</span>
      <span class="muted">${j.steps.length} page${j.steps.length > 1 ? 's' : ''} · ${formatDuration(j.duration)}</span> ${actions}
      <span class="msg-date">${escapeHtml(formatDateTime(j.debut))}</span></summary>
    <div class="muted small">${facts}</div>
    <ol class="steps">${steps}</ol>
  </details>`;
}

// Toutes les répartitions de la période, une ligne par valeur.
function exportCsv(d) {
  const lines = [['rubrique', 'libellé', 'valeur', 'visiteurs']];
  d.daily.forEach(r => lines.push(['jour', r.jour, r.vues, r.visiteurs]));
  d.pages.forEach(r => lines.push(['page', r.page, r.vues, r.visiteurs]));
  d.contents.forEach(r => lines.push(['contenu', r.path, r.vues, r.visiteurs]));
  d.events.forEach(r => lines.push([`action ${r.type}`, r.target, r.n, r.visiteurs]));
  d.conversion.forEach(r => lines.push(['source (abouties)', r.source, r.conversions, r.visites]));
  d.sections.forEach(r => lines.push([`section ${r.page}`, r.section, r.n, '']));
  d.notFound.forEach(r => lines.push(['404', r.path, r.n, '']));
  ['sources', 'referrers', 'campaigns', 'countries', 'cities', 'devices', 'browsers', 'systems', 'languages', 'screens', 'entries', 'exits', 'durations', 'depths', 'loyalty', 'themes', 'connections']
    .forEach(key => d[key].forEach(r => lines.push([key, r.label, r.n, ''])));
  // L'apostrophe empêche un tableur d'exécuter une valeur commençant par = + - @.
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, '\'$&').replace(/"/g, '""')}"`;
  const blob = new Blob([`﻿${lines.map(l => l.map(cell).join(';')).join('\n')}`], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `trafic-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function changePeriod(days) {
  visitDays = days;
  try {
    await ensure('visits', true);
    renderVisits();
  } catch {
    toast('Impossible de charger cette période.', true);
  }
}

function renderVisits() {
  const d = cache.visits;
  const periods = VISIT_PERIODS.map(([days, label]) =>
    `<button type="button" class="chip ${days === d.days ? 'active' : ''}" data-days="${days}">${label}</button>`).join('');

  $('visits-content').innerHTML = `
    <div class="toolbar"><div class="chips">${periods}</div><span class="spacer"></span>
      <button type="button" class="btn-ghost" id="visits-export">⬇ Exporter (CSV)</button></div>
    ${visitKpis(d)}
    ${trendChart(d)}
    <div class="stat-grid">
      ${funnel(d)}
      ${ranking('Durée des visites', labelled(d.durations))}
      ${ranking('Pages par visite', labelled(d.depths))}
      ${ranking('Visites par visiteur', labelled(d.loyalty))}
    </div>
    ${heatmap(d)}
    <h3>D'où viennent-ils ?</h3>
    <div class="stat-grid">
      ${ranking('Sources', labelled(d.sources))}
      ${ranking('Sites référents', labelled(d.referrers))}
      ${ranking('Campagnes (utm)', labelled(d.campaigns))}
      ${ranking('Pays', labelled(d.countries, countryName))}
      ${ranking('Villes', labelled(d.cities))}
      ${ranking('Langues', labelled(d.languages))}
    </div>
    <h3>Avec quoi ?</h3>
    <div class="stat-grid">
      ${ranking('Appareils', labelled(d.devices))}
      ${ranking('Navigateurs', labelled(d.browsers))}
      ${ranking('Systèmes', labelled(d.systems))}
      ${ranking('Tailles d\'écran', labelled(d.screens))}
      ${ranking('Pages d\'entrée', labelled(d.entries, pageName))}
      ${ranking('Pages de sortie', labelled(d.exits, pageName))}
    </div>
    ${conversionTable(d)}
    ${pageTable('Pages', 'Page', d.pages, r => escapeHtml(pageName(r.page)))}
    ${pageTable('Fiches et publications lues', 'Contenu', d.contents, r => escapeHtml(contentName(r.path)))}
    ${sectionsTable(d)}
    ${eventsTable(d)}
    ${curiosities(d)}
    ${notFoundTable(d)}
    <h3>Dernières visites, page par page</h3>
    ${d.journeys.length ? d.journeys.map(journey).join('') : '<p class="muted">Aucune visite détaillée sur cette période.</p>'}
    <details class="details"><summary>Historique par mois</summary>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Mois</th><th>Visiteurs</th><th>Vues</th></tr></thead><tbody>
      ${d.months.map(m => `<tr><td>${escapeHtml(m.mois)}</td><td>${m.visiteurs}</td><td>${m.vues}</td></tr>`).join('')}
      </tbody></table></div></details>
    <p class="stat-note">Au total : ${d.total_visiteurs} visiteurs et ${d.total_visits} vues. Les statistiques de plus de 13 mois sont supprimées automatiquement.
      Vos propres visites ne sont pas comptées depuis ce navigateur, les robots déclarés non plus.
      Provenance, appareil, pays, durée et actions ne sont connus que pour les visites enregistrées depuis la mise en place du suivi détaillé.</p>`;

  $('visits-content').querySelectorAll('[data-days]').forEach(button => {
    button.addEventListener('click', () => changePeriod(Number(button.dataset.days)));
  });
  $('visits-export').addEventListener('click', () => exportCsv(d));
}
