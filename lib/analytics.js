/**
 * Mesure d'audience détaillée. La table `visits` reste le journal des vues ;
 * `visit_details` la complète (provenance, appareil, pays, temps passé) et
 * `visit_events` note les actions (CV téléchargé, lien externe, contact…).
 * Aucune adresse IP ni chaîne user-agent n'est enregistrée.
 */

const ready = new WeakSet();

export async function ensureTables(db) {
  if (ready.has(db)) return;
  await db.execute(`CREATE TABLE IF NOT EXISTS visit_details (
    visit_id INTEGER PRIMARY KEY,
    visit_key TEXT,
    path TEXT,
    source TEXT,
    referrer TEXT,
    medium TEXT,
    campaign TEXT,
    device TEXT,
    browser TEXT,
    os TEXT,
    screen TEXT,
    lang TEXT,
    country TEXT,
    city TEXT,
    duration INTEGER,
    scroll INTEGER,
    theme TEXT,
    connection TEXT,
    load_ms INTEGER
  )`);
  // Colonnes ajoutées après coup : une table déjà créée les reçoit ici.
  const known = (await db.execute("SELECT name FROM pragma_table_info('visit_details')")).rows.map((r) => r.name);
  for (const [name, type] of [['theme', 'TEXT'], ['connection', 'TEXT'], ['load_ms', 'INTEGER']]) {
    if (!known.includes(name)) await db.execute(`ALTER TABLE visit_details ADD COLUMN ${name} ${type}`);
  }
  await db.execute('CREATE INDEX IF NOT EXISTS idx_visit_details_key ON visit_details(visit_key)');
  await db.execute(`CREATE TABLE IF NOT EXISTS visit_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visit_key TEXT,
    session_code TEXT,
    page TEXT,
    type TEXT NOT NULL,
    target TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )`);
  await db.execute('CREATE INDEX IF NOT EXISTS idx_visit_events_date ON visit_events(created_at)');
  ready.add(db);
}

// ---- Conservation ------------------------------------------------------------

// Durée de conservation annoncée dans les mentions légales.
export const RETENTION = '-13 months';
const PURGE_EVERY = 6 * 60 * 60 * 1000;
let lastPurge = 0;

/**
 * Efface les statistiques de plus de 13 mois. Appelée au passage des visites,
 * au plus une fois toutes les 6 heures par instance : aucune tâche planifiée
 * à configurer. Les messages de contact ne sont pas concernés.
 */
export async function purgeOld(db, force = false) {
  if (!force && Date.now() - lastPurge < PURGE_EVERY) return false;
  lastPurge = Date.now();
  await ensureTables(db);
  const statements = [
    `DELETE FROM visit_details WHERE visit_id IN
       (SELECT id FROM visits WHERE visited_at < datetime('now', ?1))`,
    "DELETE FROM visit_events WHERE created_at < datetime('now', ?1)",
    "DELETE FROM visits WHERE visited_at < datetime('now', ?1)",
    "DELETE FROM page_views WHERE last_visit < datetime('now', ?1)",
    // Un identifiant qui n'a plus de visite ni de message n'a plus de raison d'être.
    `DELETE FROM sessions WHERE created_at < datetime('now', ?1)
       AND session_code NOT IN (SELECT session_code FROM visits WHERE session_code IS NOT NULL)
       AND session_code NOT IN (SELECT session_code FROM page_views)
       AND session_code NOT IN (SELECT session_code FROM messages WHERE session_code IS NOT NULL)
       AND id NOT IN (SELECT session_id FROM messages WHERE session_id IS NOT NULL)`,
  ];
  for (const sql of statements) await db.execute({ sql, args: [RETENTION] });
  // L'ancien compteur, sans dates, ne peut pas être purgé à 13 mois : il est
  // supprimé en entier (décision du 5 décembre 2026).
  await db.execute('DROP TABLE IF EXISTS visits_legacy');
  return true;
}

// ---- Collecte ---------------------------------------------------------------

const BOTS = /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|facebookexternalhit|preview|curl|wget|python-|monitor/i;

export function isBot(req) {
  return BOTS.test(String(req.headers['user-agent'] || ''));
}

// Premier motif reconnu : l'ordre compte (Edge se déclare aussi Chrome).
function firstMatch(text, rules) {
  const rule = rules.find(([pattern]) => pattern.test(text));
  return rule ? rule[1] : 'Autre';
}

function describeClient(ua) {
  const tablet = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua);
  return {
    device: tablet ? 'Tablette' : /Mobi|iPhone|Android/i.test(ua) ? 'Téléphone' : 'Ordinateur',
    browser: firstMatch(ua, [
      [/LinkedInApp/i, 'LinkedIn (intégré)'], [/Instagram|FBAN|FBAV/, 'Réseau social (intégré)'],
      [/Edg/, 'Edge'], [/OPR|Opera/, 'Opera'], [/SamsungBrowser/, 'Samsung'],
      [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari'],
    ]),
    os: firstMatch(ua, [
      [/Android/, 'Android'], [/iPhone|iPad|iPod/, 'iOS'], [/Windows/, 'Windows'],
      [/Mac OS X/, 'macOS'], [/CrOS/, 'ChromeOS'], [/Linux/, 'Linux'],
    ]),
  };
}

const SOURCES = [
  [/(^|\.)google\./, 'Google'], [/(^|\.)bing\.com$/, 'Bing'], [/duckduckgo/, 'DuckDuckGo'],
  [/qwant/, 'Qwant'], [/ecosia/, 'Ecosia'], [/yahoo/, 'Yahoo'],
  [/linkedin|lnkd\.in/, 'LinkedIn'], [/github/, 'GitHub'], [/instagram/, 'Instagram'],
  [/facebook/, 'Facebook'], [/^t\.co$|twitter|^x\.com$/, 'X / Twitter'],
  [/teams\.|outlook|mail\./, 'Messagerie'],
];

// null : navigation d'une page du site à l'autre, ce n'est pas une provenance.
function sourceOf(referrer, utm, host) {
  if (utm) return utm;
  if (!referrer) return 'Direct';
  if (referrer === host || /(^|\.)celiabocage\.com$/.test(referrer)) return null;
  const known = SOURCES.find(([pattern]) => pattern.test(referrer));
  return known ? known[1] : referrer;
}

function text(value, max = 100) {
  return typeof value === 'string' && value ? value.slice(0, max) : null;
}

function integer(value, max) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : null;
}

// Pays et ville sont déduits par Vercel ; l'adresse IP n'est pas lue ici.
function location(headers) {
  let city = text(headers['x-vercel-ip-city']);
  try { city = city && decodeURIComponent(city); } catch { /* laissée telle quelle */ }
  return { country: text(headers['x-vercel-ip-country'], 2), city };
}

export async function recordDetail(db, req, visitId) {
  await ensureTables(db);
  const body = req.body || {};
  const { device, browser, os } = describeClient(String(req.headers['user-agent'] || ''));
  const { country, city } = location(req.headers);
  const referrer = text(body.referrer);
  const host = String(req.headers.host || '').split(':')[0];
  const source = sourceOf(referrer, text(body.source), host);

  await db.execute({
    sql: `INSERT INTO visit_details (visit_id, visit_key, path, source, referrer, medium, campaign,
            device, browser, os, screen, lang, country, city, theme, connection)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      visitId, text(body.visit, 32), text(body.path, 200), source,
      source === null ? null : referrer, text(body.medium), text(body.campaign),
      device, browser, os, text(body.screen, 20), text(body.lang, 12), country, city,
      text(body.theme, 10), text(body.connection, 10),
    ],
  });
}

// Temps passé et profondeur de lecture. Le code de session doit correspondre :
// on ne modifie pas la visite de quelqu'un d'autre en devinant son numéro.
export async function recordPing(db, body, session) {
  await ensureTables(db);
  const duration = integer(body.seconds, 30 * 60);
  const scroll = integer(body.scroll, 100);
  const load = integer(body.load, 120000);
  const id = integer(body.id, Number.MAX_SAFE_INTEGER);
  if (!session || id === null || duration === null || scroll === null) return false;
  await db.execute({
    sql: `UPDATE visit_details
          SET duration = MAX(COALESCE(duration, 0), ?), scroll = MAX(COALESCE(scroll, 0), ?),
              load_ms = COALESCE(load_ms, ?)
          WHERE visit_id = (SELECT id FROM visits WHERE id = ? AND session_code = ?)`,
    args: [duration, scroll, load, id, session],
  });
  return true;
}

// Actions qui comptent comme une prise de contact (ou presque).
const CONVERSIONS = "'cv', 'email', 'phone', 'contact'";

export const EVENT_TYPES = [
  'cv', 'file', 'outbound', 'email', 'phone', 'contact', 'print', 'form', 'copy',
  'section', 'theme', 'filter', 'terminal', 'duck', 'game', 'ctf',
];

export async function recordEvent(db, body, session, page) {
  await ensureTables(db);
  if (!session || !EVENT_TYPES.includes(body.type)) return false;
  await db.execute({
    sql: 'INSERT INTO visit_events (visit_key, session_code, page, type, target) VALUES (?, ?, ?, ?, ?)',
    args: [text(body.visit, 32), session, page, body.type, text(body.target, 200)],
  });
  return true;
}

// ---- Rapport ----------------------------------------------------------------

// Vues de la période (?1 = décalage SQLite, par exemple '-30 days'), avec leurs
// détails quand ils existent : les vues antérieures n'en ont pas.
const PERIOD = `WITH p AS (
  SELECT v.id, v.page, v.session_code, v.visited_at, d.visit_key, d.path, d.source,
         d.referrer, d.medium, d.campaign, d.device, d.browser, d.os, d.screen, d.lang,
         d.country, d.city, d.duration, d.scroll, d.theme, d.connection, d.load_ms
  FROM visits v LEFT JOIN visit_details d ON d.visit_id = v.id
  WHERE v.visited_at >= datetime('now', ?1)
), e AS (
  SELECT visit_key, session_code, page, type, target FROM visit_events
  WHERE created_at >= datetime('now', ?1)
), s AS (
  SELECT visit_key, COUNT(*) AS n, SUM(duration) AS duration,
         MIN(id) AS first_id, MAX(id) AS last_id
  FROM p WHERE visit_key IS NOT NULL GROUP BY visit_key
)`;

// Répartition des visites (et non des vues) selon une colonne de leur 1re page.
function bySession(column) {
  return `${PERIOD}
    SELECT ${column} AS label, COUNT(*) AS n FROM s JOIN p ON p.id = s.first_id
    WHERE ${column} IS NOT NULL GROUP BY label ORDER BY n DESC LIMIT 15`;
}

const QUERIES = {
  daily: `${PERIOD}
    SELECT date(visited_at) AS jour, COUNT(*) AS vues, COUNT(DISTINCT session_code) AS visiteurs
    FROM p GROUP BY jour ORDER BY jour`,
  // Par heure UTC : le navigateur de l'admin convertit en heure locale.
  hours: `${PERIOD}
    SELECT substr(visited_at, 1, 13) AS heure, COUNT(*) AS vues FROM p GROUP BY heure`,
  pages: `${PERIOD}
    SELECT page, COUNT(*) AS vues, COUNT(DISTINCT session_code) AS visiteurs,
           COUNT(DISTINCT visit_key) AS visites, ROUND(AVG(duration)) AS duree,
           ROUND(AVG(scroll)) AS lecture, ROUND(AVG(load_ms)) AS chargement, MAX(visited_at) AS derniere
    FROM p GROUP BY page ORDER BY vues DESC`,
  contents: `${PERIOD}
    SELECT path, COUNT(*) AS vues, COUNT(DISTINCT session_code) AS visiteurs,
           ROUND(AVG(duration)) AS duree, ROUND(AVG(scroll)) AS lecture
    FROM p WHERE path LIKE '%?%' GROUP BY path ORDER BY vues DESC LIMIT 20`,
  entries: bySession('p.page'),
  exits: `${PERIOD}
    SELECT p.page AS label, COUNT(*) AS n FROM s JOIN p ON p.id = s.last_id
    GROUP BY label ORDER BY n DESC LIMIT 15`,
  sources: bySession('p.source'),
  referrers: bySession('p.referrer'),
  campaigns: bySession("p.campaign || COALESCE(' (' || p.medium || ')', '')"),
  countries: bySession('p.country'),
  cities: bySession("p.city || COALESCE(' (' || p.country || ')', '')"),
  devices: bySession('p.device'),
  browsers: bySession('p.browser'),
  systems: bySession('p.os'),
  languages: bySession('p.lang'),
  screens: bySession('p.screen'),
  themes: bySession('p.theme'),
  connections: bySession('p.connection'),
  // Adresses mortes : à rediriger, ou un lien cassé quelque part.
  notFound: `${PERIOD}
    SELECT path, COUNT(*) AS n, MAX(visited_at) AS derniere,
           GROUP_CONCAT(DISTINCT referrer) AS referents
    FROM p WHERE page = '404' GROUP BY path ORDER BY n DESC LIMIT 20`,
  // Quelle provenance amène des visites qui aboutissent ?
  conversion: `${PERIOD}
    SELECT p.source, COUNT(*) AS visites, SUM(s.n = 1) AS rebonds, ROUND(AVG(s.n), 1) AS pages,
           ROUND(AVG(s.duration)) AS duree,
           SUM(s.visit_key IN (SELECT visit_key FROM e WHERE type IN (${CONVERSIONS}))) AS conversions
    FROM s JOIN p ON p.id = s.first_id WHERE p.source IS NOT NULL
    GROUP BY p.source ORDER BY visites DESC LIMIT 15`,
  durations: `${PERIOD}
    SELECT CASE WHEN duration IS NULL THEN 'Inconnue' WHEN duration < 10 THEN 'Moins de 10 s'
                WHEN duration < 30 THEN '10 à 30 s' WHEN duration < 60 THEN '30 s à 1 min'
                WHEN duration < 180 THEN '1 à 3 min' WHEN duration < 600 THEN '3 à 10 min'
                ELSE '10 min et plus' END AS label,
           MIN(COALESCE(duration, 1e9)) AS ord, COUNT(*) AS n
    FROM s GROUP BY label ORDER BY ord`,
  depths: `${PERIOD}
    SELECT CASE WHEN n = 1 THEN '1 page' WHEN n = 2 THEN '2 pages' WHEN n <= 4 THEN '3 à 4 pages'
                WHEN n <= 9 THEN '5 à 9 pages' ELSE '10 pages et plus' END AS label,
           MIN(n) AS ord, COUNT(*) AS n
    FROM s GROUP BY label ORDER BY ord`,
  // Nombre de visites de chaque visiteur, depuis le début du suivi détaillé.
  loyalty: `${PERIOD}, v AS (
      SELECT v.session_code, COUNT(DISTINCT d.visit_key) AS k FROM visits v
      JOIN visit_details d ON d.visit_id = v.id
      WHERE v.session_code IN (SELECT session_code FROM p) GROUP BY v.session_code)
    SELECT CASE WHEN k = 1 THEN '1 visite' WHEN k = 2 THEN '2 visites' WHEN k <= 5 THEN '3 à 5 visites'
                ELSE '6 visites et plus' END AS label, MIN(k) AS ord, COUNT(*) AS n
    FROM v GROUP BY label ORDER BY ord`,
  // Sections vues, rapportées aux visites de la page : où décroche-t-on ?
  sections: `${PERIOD}
    SELECT page, target AS section, COUNT(DISTINCT visit_key) AS n FROM e
    WHERE type = 'section' GROUP BY page, target ORDER BY page, n DESC`,
  // Clics, jeux, curiosités : tout sauf les sections.
  events: `${PERIOD}
    SELECT type, target, COUNT(*) AS n, COUNT(DISTINCT session_code) AS visiteurs
    FROM e WHERE type <> 'section' GROUP BY type, target ORDER BY n DESC LIMIT 150`,
  funnel: `${PERIOD}
    SELECT (SELECT COUNT(*) FROM s) AS visites,
           (SELECT COUNT(*) FROM s WHERE n > 1) AS plusieurs,
           (SELECT COUNT(DISTINCT visit_key) FROM p WHERE page IN ('cv', 'cv-mobile')) AS cv_vu,
           (SELECT COUNT(DISTINCT visit_key) FROM e WHERE type = 'cv') AS cv_pdf,
           (SELECT COUNT(DISTINCT visit_key) FROM e WHERE type IN ('form', 'email', 'phone')) AS contact_tente,
           (SELECT COUNT(DISTINCT visit_key) FROM e WHERE type = 'contact') AS contact`,
};

const SUMMARY = `${PERIOD}
  SELECT (SELECT COUNT(*) FROM p) AS vues,
         (SELECT COUNT(DISTINCT session_code) FROM p) AS visiteurs,
         (SELECT COUNT(DISTINCT session_code) FROM p WHERE session_code IN
            (SELECT session_code FROM visits WHERE visited_at < datetime('now', ?1))) AS fideles,
         (SELECT COUNT(*) FROM s) AS visites,
         (SELECT COUNT(*) FROM s WHERE n = 1) AS rebonds,
         (SELECT SUM(n) FROM s) AS vues_suivies,
         (SELECT ROUND(AVG(duration)) FROM s) AS duree,
         (SELECT ROUND(AVG(scroll)) FROM p) AS lecture,
         (SELECT COUNT(*) FROM messages WHERE created_at >= datetime('now', ?1)) AS messages`;

async function rows(db, sql, args) {
  return (await db.execute({ sql, args })).rows;
}

// Les 40 dernières visites, page par page, avec leurs actions.
async function journeys(db, since) {
  const sessions = await rows(db, `${PERIOD}
    SELECT s.visit_key, p.session_code, p.visited_at AS debut, p.source, p.country, p.city,
           p.device, p.browser, p.os, s.duration,
           (SELECT nom FROM messages m WHERE m.session_code = p.session_code
             ORDER BY m.id DESC LIMIT 1) AS nom,
           (SELECT COUNT(DISTINCT d2.visit_key) FROM visits v2
              JOIN visit_details d2 ON d2.visit_id = v2.id
             WHERE v2.session_code = p.session_code AND v2.id <= p.id) AS rang
    FROM s JOIN p ON p.id = s.first_id ORDER BY s.last_id DESC LIMIT 40`, [since]);
  if (!sessions.length) return [];

  const keys = sessions.map((row) => row.visit_key);
  const marks = keys.map(() => '?').join(',');
  const steps = await rows(db, `SELECT d.visit_key, v.page, d.path, v.visited_at AS at, d.duration
    FROM visit_details d JOIN visits v ON v.id = d.visit_id
    WHERE d.visit_key IN (${marks}) ORDER BY v.id`, keys);
  const events = await rows(db, `SELECT visit_key, type, target, created_at AS at
    FROM visit_events WHERE visit_key IN (${marks}) AND type <> 'section' ORDER BY id`, keys);

  return sessions.map((session) => ({
    ...session,
    steps: steps.filter((step) => step.visit_key === session.visit_key),
    events: events.filter((event) => event.visit_key === session.visit_key),
  }));
}

/** Rapport détaillé sur les `days` derniers jours (0 : tout l'historique). */
export async function buildReport(db, days) {
  await ensureTables(db);
  const since = days ? `-${days} days` : '-100 years';
  const report = { days };
  await Promise.all(Object.entries(QUERIES).map(async ([name, sql]) => {
    report[name] = await rows(db, sql, [since]);
  }));
  report.summary = (await rows(db, SUMMARY, [since]))[0];
  [report.funnel] = report.funnel;
  report.previous = days
    ? (await rows(db, `SELECT COUNT(*) AS vues, COUNT(DISTINCT session_code) AS visiteurs FROM visits
        WHERE visited_at >= datetime('now', ?) AND visited_at < datetime('now', ?)`,
      [`-${days * 2} days`, since]))[0]
    : null;
  report.journeys = await journeys(db, since);
  return report;
}
