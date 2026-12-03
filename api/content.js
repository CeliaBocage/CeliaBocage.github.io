import { getDb } from '../lib/db.js';
import { isAdmin, requireAdmin } from '../lib/auth.js';

/**
 * Textes des pages statiques modifiables depuis l'admin.
 *
 * Chaque bloc HTML marqué data-edit="clé" garde son contenu d'origine dans le
 * fichier ; une ligne de site_content le remplace sur le site
 * (assets/js/content.js). Supprimer la ligne rétablit le texte d'origine.
 *
 *   GET                 → { clé: html, … }                     (public)
 *   GET ?meta=1         → [{ key, value, updated_at }, …]      (admin)
 *   PUT { items: { clé: html | null, … } }                      (admin)
 *        une valeur null supprime la ligne, donc rétablit l'original.
 */

const KEY_RE = /^[a-z0-9][a-z0-9._-]{0,99}$/;
const MAX_VALUE = 100_000;

let tableReady = false;

async function ensureTable(db) {
  if (tableReady) return;
  await db.execute(`CREATE TABLE IF NOT EXISTS site_content (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now'))
  )`);
  tableReady = true;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const db = getDb();
    await ensureTable(db);

    if (req.method === 'GET') {
      const result = await db.execute('SELECT key, value, updated_at FROM site_content ORDER BY key');
      if (req.query.meta) {
        if (!(await isAdmin(req))) return res.status(401).json({ error: 'Non autorisé' });
        return res.status(200).json(result.rows);
      }
      const map = {};
      for (const row of result.rows) map[row.key] = row.value;
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(map);
    }

    if (req.method === 'PUT') {
      if (!(await requireAdmin(req, res))) return;
      const items = req.body && req.body.items;
      if (!items || typeof items !== 'object' || Array.isArray(items)) {
        return res.status(400).json({ error: 'Corps attendu : { items: { clé: valeur } }' });
      }
      const entries = Object.entries(items);
      if (!entries.length) return res.status(400).json({ error: 'Aucune modification.' });
      for (const [key, value] of entries) {
        if (!KEY_RE.test(key)) return res.status(400).json({ error: `Clé invalide : ${key}` });
        if (value !== null && typeof value !== 'string') {
          return res.status(400).json({ error: `Valeur invalide pour ${key}` });
        }
        if (value && value.length > MAX_VALUE) {
          return res.status(400).json({ error: `Texte trop long pour ${key}` });
        }
      }
      await db.batch(entries.map(([key, value]) => (value === null
        ? { sql: 'DELETE FROM site_content WHERE key = ?', args: [key] }
        : {
          sql: `INSERT INTO site_content (key, value, updated_at) VALUES (?, ?, datetime('now'))
                ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
          args: [key, value],
        })), 'write');
      return res.status(200).json({ success: true, count: entries.length });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Erreur content:', err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
}
