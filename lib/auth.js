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

export function isAdmin(req) {
  const provided = req.headers['x-admin-password'] || '';
  if (!provided) return false;
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  if (storedHash) return verifyHash(provided, storedHash.trim());
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false; // rien de configuré → admin désactivé
  return safeEqual(provided, expected);
}

/**
 * À appeler en début de handler pour les actions protégées.
 * Renvoie true si autorisé ; sinon répond 401 et renvoie false.
 */
export function requireAdmin(req, res) {
  if (!isAdmin(req)) {
    res.status(401).json({ error: 'Non autorisé : mot de passe admin requis ou invalide.' });
    return false;
  }
  return true;
}
