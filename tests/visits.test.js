import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/visits.js';
import { useTestDb, call } from './helpers.js';

process.env.ADMIN_PASSWORD = 'secret';
let db;
beforeEach(async () => { db = await useTestDb(); });

const CHROME = 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/140 Safari/537.36';

function view(body = {}, { page = 'home', session = 'abc', agent = CHROME } = {}) {
  return call(handler, {
    method: 'POST',
    query: { page, session },
    headers: { 'user-agent': agent, host: 'www.celiabocage.com', 'x-vercel-ip-country': 'FR', 'x-vercel-ip-city': 'Le%20Kremlin' },
    body: { visit: 'v1', path: '/', ...body },
  });
}

const signal = (type, body, session = 'abc') => call(handler, {
  method: 'POST', query: { type, page: 'home', session }, body,
});

const report = async (days = '30') => (await call(handler, {
  query: { stats: '1', days }, headers: { 'x-admin-password': 'secret' },
})).body;

test('résume une visite : provenance, appareil, durée et actions', async () => {
  const first = await view({ referrer: 'www.linkedin.com' });
  await view({ referrer: 'www.celiabocage.com', path: '/navigation/fiche?page=projets&id=3' }, { page: 'projets' });
  await signal('ping', { id: first.body.id, seconds: 42, scroll: 80 });
  await signal('event', { type: 'cv', target: 'CV.pdf', visit: 'v1' });

  const data = await report();
  assert.equal(data.summary.vues, 2);
  assert.equal(data.summary.visites, 1);
  assert.equal(data.summary.rebonds, 0);
  assert.equal(data.summary.duree, 42);
  assert.deepEqual({ ...data.sources[0] }, { label: 'LinkedIn', n: 1 });
  assert.equal(data.cities[0].label, 'Le Kremlin (FR)');
  assert.equal(data.devices[0].label, 'Ordinateur');
  assert.equal(data.contents[0].path, '/navigation/fiche?page=projets&id=3');
  assert.equal(data.exits[0].label, 'projets');
  assert.equal(data.events[0].type, 'cv');
  assert.equal(data.journeys[0].steps.length, 2);
  assert.equal(data.journeys[0].rang, 1);
});

test('la durée d\'une vue ne se modifie qu\'avec son code de session', async () => {
  const first = await view();
  await signal('ping', { id: first.body.id, seconds: 999, scroll: 100 }, 'autre');
  assert.equal((await report()).summary.duree, null);
});

test('refuse une action inconnue ou une mesure illisible', async () => {
  await view();
  assert.equal((await signal('event', { type: 'n_importe' })).statusCode, 400);
  assert.equal((await signal('ping', { id: 'x', seconds: -1 })).statusCode, 400);
});

test('ne compte pas les robots', async () => {
  const res = await view({}, { agent: 'Googlebot/2.1' });
  assert.equal(res.statusCode, 200);
  assert.equal((await db.execute('SELECT COUNT(*) AS n FROM visits')).rows[0].n, 0);
});

test('garde les vues d\'avant le suivi détaillé, et ignore une période inconnue', async () => {
  await db.execute("INSERT INTO visits (page, session_code, visited_at) VALUES ('cv', 'z', datetime('now', '-40 days'))");
  await view();
  const month = await report('abc');
  assert.equal(month.days, 30);
  assert.equal(month.summary.vues, 1);
  assert.equal(month.previous.vues, 1);
  const all = await report('0');
  assert.equal(all.summary.vues, 2);
  assert.equal(all.previous, null);
});

test('le rapport exige le mot de passe', async () => {
  assert.equal((await call(handler, { query: { stats: '1' } })).statusCode, 401);
});

test('mesure le parcours vers le contact, les sections lues et les 404', async () => {
  const first = await view({ referrer: 'www.linkedin.com', theme: 'Sombre' });
  await view({ referrer: 'www.celiabocage.com', path: '/navigation/cv' }, { page: 'cv' });
  await view({ visit: 'v2', path: '/vieille-page', referrer: 'www.google.com' }, { page: '404', session: 'zz' });
  await signal('ping', { id: first.body.id, seconds: 5, scroll: 40, load: 850 });
  await signal('event', { type: 'section', target: 'Expériences', visit: 'v1' });
  await signal('event', { type: 'section', target: 'Expériences', visit: 'v1' });
  await signal('event', { type: 'form', target: 'cv', visit: 'v1' });
  await signal('event', { type: 'terminal', target: 'ls', visit: 'v1' });

  const data = await report();
  assert.deepEqual({ ...data.funnel }, { visites: 2, plusieurs: 1, cv_vu: 1, cv_pdf: 0, contact_tente: 1, contact: 0 });
  assert.deepEqual({ ...data.sections[0] }, { page: 'home', section: 'Expériences', n: 1 });
  assert.equal(data.notFound[0].path, '/vieille-page');
  assert.equal(data.themes[0].label, 'Sombre');
  assert.equal(data.pages.find(p => p.page === 'home').chargement, 850);
  const linkedin = data.conversion.find(r => r.source === 'LinkedIn');
  assert.equal(linkedin.conversions, 0);
  assert.equal(linkedin.pages, 2);
  assert.ok(!data.events.some(e => e.type === 'section'));
  assert.equal(data.depths[0].label, '1 page');
  assert.equal(data.loyalty[0].label, '1 visite');
});

test('ajoute les nouvelles colonnes à une table de détails déjà créée', async () => {
  await db.execute('DROP TABLE IF EXISTS visit_details');
  await db.execute('CREATE TABLE visit_details (visit_id INTEGER PRIMARY KEY, visit_key TEXT, path TEXT, source TEXT, referrer TEXT, medium TEXT, campaign TEXT, device TEXT, browser TEXT, os TEXT, screen TEXT, lang TEXT, country TEXT, city TEXT, duration INTEGER, scroll INTEGER)');
  await view({ theme: 'Clair' });
  const cols = (await db.execute("SELECT name FROM pragma_table_info('visit_details')")).rows.map(r => r.name);
  assert.ok(['theme', 'connection', 'load_ms'].every(c => cols.includes(c)));
});

test('efface les statistiques de plus de 13 mois, pas les messages', async () => {
  const { purgeOld } = await import('../lib/analytics.js');
  await view();
  await db.execute("INSERT INTO sessions (session_code, created_at) VALUES ('vieux', datetime('now', '-14 months'))");
  await db.execute("INSERT INTO sessions (session_code, created_at) VALUES ('ecrit', datetime('now', '-14 months'))");
  const old = await db.execute("INSERT INTO visits (page, session_code, visited_at) VALUES ('cv', 'vieux', datetime('now', '-14 months'))");
  await db.execute({ sql: "INSERT INTO visit_details (visit_id, visit_key) VALUES (?, 'old')", args: [old.lastInsertRowid] });
  await db.execute("INSERT INTO visit_events (visit_key, type, created_at) VALUES ('old', 'cv', datetime('now', '-14 months'))");
  await db.execute("INSERT INTO page_views (session_code, page, last_visit) VALUES ('vieux', 'cv', datetime('now', '-14 months'))");
  await db.execute("INSERT INTO messages (nom, email, message, session_code, created_at) VALUES ('A', 'a@b.fr', 'x', 'ecrit', datetime('now', '-2 years'))");

  await db.execute('CREATE TABLE visits_legacy (page TEXT PRIMARY KEY, count INTEGER)');
  await purgeOld(db, true);
  const count = async (sql) => Number((await db.execute(sql)).rows[0].n);
  assert.equal(await count('SELECT COUNT(*) AS n FROM visits'), 1);
  assert.equal(await count('SELECT COUNT(*) AS n FROM visit_details'), 1);
  assert.equal(await count("SELECT COUNT(*) AS n FROM visit_events WHERE visit_key = 'old'"), 0);
  assert.equal(await count('SELECT COUNT(*) AS n FROM page_views'), 1);
  assert.equal(await count("SELECT COUNT(*) AS n FROM sessions WHERE session_code = 'vieux'"), 0);
  assert.equal(await count("SELECT COUNT(*) AS n FROM sessions WHERE session_code = 'ecrit'"), 1);
  assert.equal(await count('SELECT COUNT(*) AS n FROM messages'), 1);
  assert.equal(await count("SELECT COUNT(*) AS n FROM sqlite_master WHERE name = 'visits_legacy'"), 0);
});
