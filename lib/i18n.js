// Traductions des contenus en base (fiches et publications).
//
// Chaque ligne de `cards` et de `posts` peut porter une colonne `i18n` :
//   { "en": { "title": "…", "description": "…", "_source": "<empreinte>" } }
// Un champ absent ou vide garde le texte français. `_source` est l'empreinte
// des champs français traduits : elle permet de repérer une traduction devenue
// obsolète après une modification dans l'admin (scripts/translate-en.js).

import { createHash } from 'node:crypto';

export const LANGS = ['en'];

// Champs traduisibles. Les listes (category, tags…) sont des chaînes JSON,
// comme dans la table.
export const FIELDS = {
  cards: ['title', 'subtitle', 'location', 'date_label', 'date_range', 'description',
    'context', 'category', 'tags'],
  posts: ['title', 'summary', 'content', 'context', 'category', 'tags'],
};

// Langue demandée par ?lang=…, ou null pour le français.
export function requestedLang(value) {
  return LANGS.includes(value) ? value : null;
}

// Empreinte des champs français d'une ligne, pour détecter les traductions
// à refaire.
export function sourceHash(row, table) {
  const source = FIELDS[table].map((field) => row[field] ?? '').join('\u0000');
  return createHash('sha256').update(source).digest('hex').slice(0, 16);
}

function parse(value) {
  try {
    const data = JSON.parse(value || '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

// Copie publique d'une ligne : sans la colonne i18n, avec les champs traduits
// dans la langue demandée quand ils existent.
export function localize(row, table, lang) {
  const out = {};
  for (const key of Object.keys(row)) {
    if (key !== 'i18n') out[key] = row[key];
  }
  if (!lang) return out;
  const translated = parse(row.i18n)[lang];
  if (!translated || typeof translated !== 'object') return out;
  for (const field of FIELDS[table]) {
    const value = translated[field];
    if (typeof value === 'string' && value.trim()) out[field] = value;
  }
  out.lang = lang;
  return out;
}

const ready = new WeakMap();

// Ajoute la colonne i18n si la base ne l'a pas encore (une fois par processus).
export async function ensureI18nColumn(db, table) {
  if (!Object.hasOwn(FIELDS, table)) throw new Error(`Table inconnue : ${table}`);
  let done = ready.get(db);
  if (!done) ready.set(db, (done = new Set()));
  if (done.has(table)) return;
  const info = await db.execute(`PRAGMA table_info(${table})`);
  if (!info.rows.some((column) => column.name === 'i18n')) {
    await db.execute(`ALTER TABLE ${table} ADD COLUMN i18n TEXT`);
  }
  done.add(table);
}
