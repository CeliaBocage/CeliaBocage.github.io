/**
 * Limitation de débit par adresse IP, stockée dans la base : la mémoire d'une
 * fonction serverless ne survit pas d'un appel à l'autre.
 * L'adresse n'est jamais enregistrée en clair, seulement son empreinte.
 */

import { createHash } from 'node:crypto';
import { getDb } from './db.js';

const KEEP_SECONDS = 24 * 60 * 60;

let tableReady = false;

async function ensureTable(db) {
  if (tableReady) return;
  await db.execute(`CREATE TABLE IF NOT EXISTS rate_limits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bucket TEXT NOT NULL,
    client TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`);
  await db.execute('CREATE INDEX IF NOT EXISTS idx_rate_limits ON rate_limits(bucket, client, created_at)');
  tableReady = true;
}

// Sur Vercel, ces en-têtes sont posés par la plateforme : un visiteur ne peut
// pas les falsifier.
function clientKey(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = req.headers['x-real-ip'] || forwarded || 'inconnue';
  const salt = process.env.TURSO_DB_TOKEN || '';
  return createHash('sha256').update(`${salt}|${ip}`).digest('hex').slice(0, 32);
}

/**
 * Enregistre un passage puis compte ceux de la fenêtre. Écrire avant de compter
 * empêche des requêtes simultanées de passer toutes sous la limite.
 *
 * Renvoie { allowed, release } ; release() annule le passage enregistré.
 */
export async function takeSlot(req, bucket, max, windowSeconds) {
  const db = getDb();
  await ensureTable(db);
  const client = clientKey(req);
  const now = Math.floor(Date.now() / 1000);

  await db.execute({ sql: 'DELETE FROM rate_limits WHERE created_at < ?', args: [now - KEEP_SECONDS] });
  const inserted = await db.execute({
    sql: 'INSERT INTO rate_limits (bucket, client, created_at) VALUES (?, ?, ?)',
    args: [bucket, client, now],
  });
  const id = Number(inserted.lastInsertRowid);
  const result = await db.execute({
    sql: 'SELECT COUNT(*) AS count FROM rate_limits WHERE bucket = ? AND client = ? AND created_at > ? AND id <= ?',
    args: [bucket, client, now - windowSeconds, id],
  });
  const allowed = Number(result.rows[0].count) <= max;
  const release = () => db.execute({ sql: 'DELETE FROM rate_limits WHERE id = ?', args: [id] });

  // Un passage refusé n'est pas compté : le blocage prend fin tout seul.
  if (!allowed) await release();

  return { allowed, release };
}
