import { getDb } from '../lib/db.js';
import { isAdmin } from '../lib/auth.js';
import { takeSlot } from '../lib/rate-limit.js';
import { buildReport, isBot, purgeOld, recordDetail, recordEvent, recordPing } from '../lib/analytics.js';

const PERIODS = [0, 7, 30, 90, 365];

async function getOrCreateSessionId(db, session_code) {
  if (!session_code) return null;

  const existing = await db.execute({
    sql: 'SELECT id FROM sessions WHERE session_code = ?',
    args: [session_code],
  });

  if (existing.rows.length > 0) {
    return existing.rows[0].id;
  }

  const result = await db.execute({
    sql: 'INSERT INTO sessions (session_code) VALUES (?)',
    args: [session_code],
  });

  return Number(result.lastInsertRowid);
}

// Refuse les paramètres répétés (tableaux) et les valeurs démesurées.
function isShortText(value, max) {
  return value === null || (typeof value === 'string' && value.length <= max);
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const page = req.query.page || 'home';
  const session_code = req.query.session || null;

  if (!isShortText(page, 200) || !isShortText(session_code, 64)) {
    return res.status(400).json({ error: 'Paramètre invalide' });
  }

  try {
    const db = getDb();

    // Compléments d'une vue déjà comptée : temps passé, actions.
    if (req.method === 'POST' && req.query.type) {
      const slot = await takeSlot(req, 'signal', 300, 10 * 60);
      if (!slot.allowed) return res.status(429).json({ error: 'Trop de requêtes' });

      const body = req.body || {};
      let saved = false;
      if (req.query.type === 'ping') saved = await recordPing(db, body, session_code);
      else if (req.query.type === 'event') saved = await recordEvent(db, body, session_code, page);
      return saved
        ? res.status(200).json({ success: true })
        : res.status(400).json({ error: 'Paramètre invalide' });
    }

    if (req.method === 'POST' && !isBot(req)) {
      // 60 vues par 10 minutes : large pour une visite, trop peu pour gonfler.
      const slot = await takeSlot(req, 'visit', 60, 10 * 60);
      if (!slot.allowed) return res.status(429).json({ error: 'Trop de requêtes' });

      const session_id = await getOrCreateSessionId(db, session_code);

      const inserted = await db.execute({
        sql: 'INSERT INTO visits (page, session_id, session_code) VALUES (?, ?, ?)',
        args: [page, session_id, session_code],
      });
      const id = Number(inserted.lastInsertRowid);

      // Un détail manquant ne doit pas faire perdre la vue.
      try {
        await recordDetail(db, req, id);
      } catch (err) {
        console.error('Erreur visits (détail):', err);
      }
      // Ménage des données de plus de 13 mois, sans faire échouer la vue.
      try {
        await purgeOld(db);
      } catch (err) {
        console.error('Erreur visits (purge):', err);
      }

      // Upsert page_views: increment view_count or create new row
      if (session_code) {
        await db.execute({
          sql: `INSERT INTO page_views (session_id, session_code, page, view_count, first_visit, last_visit)
                VALUES (?, ?, ?, 1, datetime('now'), datetime('now'))
                ON CONFLICT(session_code, page)
                DO UPDATE SET view_count = view_count + 1, last_visit = datetime('now')`,
          args: [session_id, session_code, page],
        });
      }

      const result = await db.execute({
        sql: 'SELECT COUNT(*) as count FROM visits WHERE page = ?',
        args: [page],
      });
      return res.status(200).json({ page, count: result.rows[0]?.count || 1, id });
    }

    // Un robot reçoit le compteur sans être compté.
    if (req.method === 'GET' || req.method === 'POST') {
      // Vue admin : statistiques globales (protégée par mot de passe)
      if (req.query.stats === '1') {
        if (!(await isAdmin(req))) {
          return res.status(401).json({ error: 'Non autorisé' });
        }
        const days = Number(req.query.days ?? 30);
        const report = await buildReport(db, PERIODS.includes(days) ? days : 30);
        // Par mois : c'est ce qui répond à « est-ce que des gens sont venus
        // ces derniers temps », impossible à savoir avec un simple compteur.
        const byMonth = await db.execute(
          `SELECT substr(visited_at, 1, 7) as mois, COUNT(*) as vues,
                  COUNT(DISTINCT session_code) as visiteurs
           FROM visits GROUP BY mois ORDER BY mois DESC LIMIT 24`
        );
        const totals = await db.execute(
          `SELECT (SELECT COUNT(*) FROM visits) as total_visits,
                  (SELECT COUNT(DISTINCT session_code) FROM visits) as total_visiteurs,
                  (SELECT COUNT(*) FROM sessions) as total_sessions,
                  (SELECT COUNT(*) FROM visits WHERE visited_at >= date('now', '-30 day')) as visites_30j,
                  (SELECT COUNT(DISTINCT session_code) FROM visits WHERE visited_at >= date('now', '-30 day')) as visiteurs_30j`
        );
        return res.status(200).json({
          ...report,
          months: byMonth.rows,
          total_visits: totals.rows[0]?.total_visits || 0,
          total_visiteurs: totals.rows[0]?.total_visiteurs || 0,
          total_sessions: totals.rows[0]?.total_sessions || 0,
          visites_30j: totals.rows[0]?.visites_30j || 0,
          visiteurs_30j: totals.rows[0]?.visiteurs_30j || 0,
        });
      }

      // If ?history=1&session=xxx, return pages viewed by this session
      if (req.query.history === '1' && session_code) {
        const result = await db.execute({
          sql: 'SELECT page, view_count, first_visit, last_visit FROM page_views WHERE session_code = ? ORDER BY last_visit DESC',
          args: [session_code],
        });
        return res.status(200).json({ session: session_code, pages: result.rows });
      }

      const result = await db.execute({
        sql: 'SELECT COUNT(*) as count FROM visits WHERE page = ?',
        args: [page],
      });
      return res.status(200).json({ page, count: result.rows[0]?.count || 0 });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Erreur visits:', err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
}
