/**
 * Authentification admin : protège les endpoints d'écriture.
 *
 * Deux façons de configurer le mot de passe (variables d'environnement Vercel,
 * jamais dans le code) :
 *
 *   ADMIN_PASSWORD_HASH  (recommandé) : empreinte scrypt produite par
 *                        `node scripts/hash-password.js`, au format
 *                        scrypt$<sel hex>$<hash hex>. Le mot de passe lui-même
 *                        n'est alors stocké nulle part.
 *   ADMIN_PASSWORD       (ancien) : mot de passe en clair. Ignoré dès que
 *                        ADMIN_PASSWORD_HASH est défini.
 *
 * Le front envoie le mot de passe dans le header `x-admin-password`.
 * Comparaisons à temps constant.
 *
 * Sécurité par défaut : si aucune des deux variables n'est définie, l'admin est
 * désactivé (toute écriture est refusée).
 */

import { scryptSync, timingSafeEqual } from 'node:crypto';
import { takeSlot } from './rate-limit.js';

const KEY_LEN = 64;

function safeEqual(a, b) {
  // Comparaison à temps constant : ne court-circuite pas au premier caractère.
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function hashPassword(password, saltHex) {
  const hash = scryptSync(password, Buffer.from(saltHex, 'hex'), KEY_LEN);
  return `scrypt$${saltHex}$${hash.toString('hex')}`;
}

function verifyHash(provided, stored) {
  const [algo, saltHex, hashHex] = stored.split('$');
  if (algo !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(provided, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(actual, expected);
}

function passwordMatches(provided) {
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  if (storedHash) return verifyHash(provided, storedHash.trim());
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false; // rien de configuré → admin désactivé
  return safeEqual(provided, expected);
}

// Au-delà de 10 échecs en 15 minutes, une adresse IP est bloquée, même avec le
// bon mot de passe : sinon la recherche exhaustive continuerait de répondre.
const MAX_FAILURES = 10;
const FAILURE_WINDOW = 15 * 60;

/** Renvoie 'ok', 'denied' ou 'blocked'. */
export async function adminStatus(req) {
  const provided = req.headers['x-admin-password'] || '';
  if (!provided) return 'denied';

  const slot = await takeSlot(req, 'auth', MAX_FAILURES, FAILURE_WINDOW);
  if (!slot.allowed) return 'blocked';
  if (!passwordMatches(provided)) return 'denied';

  await slot.release(); // seuls les échecs restent comptés
  return 'ok';
}

// Asynchrone : toujours l'appeler avec await, une promesse vaudrait « vrai ».
export async function isAdmin(req) {
  return (await adminStatus(req)) === 'ok';
}

export const BLOCKED_MESSAGE = 'Trop de tentatives : réessayez dans 15 minutes.';

/**
 * À appeler (avec await) en début de handler pour les actions protégées.
 * Renvoie true si autorisé ; sinon répond 401 ou 429 et renvoie false.
 */
export async function requireAdmin(req, res) {
  const status = await adminStatus(req);
  if (status === 'ok') return true;
  if (status === 'blocked') {
    res.status(429).json({ error: BLOCKED_MESSAGE });
  } else {
    res.status(401).json({ error: 'Non autorisé : mot de passe admin requis ou invalide.' });
  }
  return false;
}
