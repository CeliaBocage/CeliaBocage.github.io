/**
 * Écrit les traductions anglaises des fiches et des publications dans la
 * colonne i18n (lib/i18n.js), à partir de scripts/i18n/{cards,posts}.en.js
 * et du glossaire scripts/i18n/terms.en.js.
 *
 * Sans option, le script n'écrit rien : il affiche ce qu'il ferait.
 *
 *   node --env-file=.env.local scripts/translate-en.js            aperçu
 *   node --env-file=.env.local scripts/translate-en.js --write    écriture
 *
 * Une traduction a été faite à partir d'un texte français précis, dont
 * l'empreinte est gardée dans scripts/i18n/sources.en.json. Si ce texte a
 * changé depuis (modification dans l'admin), la ligne est signalée et
 * laissée de côté : sa traduction est à revoir. --force l'écrit quand même.
 *
 * Le script liste aussi les fiches et publications sans traduction, et
 * celles dont le français a changé depuis l'écriture de leur traduction.
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';
import { ensureI18nColumn, FIELDS, sourceHash } from '../lib/i18n.js';
import CARDS from './i18n/cards.en.js';
import POSTS from './i18n/posts.en.js';
import TERMS from './i18n/terms.en.js';

const SOURCES = JSON.parse(readFileSync(new URL('./i18n/sources.en.json', import.meta.url), 'utf8'));
const LIST_FIELDS = ['category', 'tags'];

// Traduit une liste JSON terme à terme ; un terme absent du glossaire reste tel quel.
function translateList(value) {
  let list;
  try { list = JSON.parse(value || '[]'); } catch { return null; }
  if (!Array.isArray(list) || !list.length) return null;
  const translated = list.map((term) => TERMS[term] ?? term);
  return translated.some((term, i) => term !== list[i]) ? JSON.stringify(translated) : null;
}

// Traduction complète d'une ligne : glossaire pour le contexte et les
// listes, puis les champs traduits à la main.
export function buildTranslation(row, table, entry) {
  const en = {};
  if (row.context && TERMS[row.context]) en.context = TERMS[row.context];
  for (const field of LIST_FIELDS) {
    const list = translateList(row[field]);
    if (list) en[field] = list;
  }
  for (const field of FIELDS[table]) {
    if (typeof entry[field] === 'string') en[field] = entry[field];
  }
  en._source = sourceHash(row, table);
  return en;
}

function parse(value) {
  try { return JSON.parse(value || '{}') || {}; } catch { return {}; }
}

async function plan(db, table, key, entries) {
  // L'aperçu ne modifie rien, pas même le schéma : sans la colonne, les
  // lignes sont simplement lues sans traduction.
  if (process.argv.includes('--write')) await ensureI18nColumn(db, table);
  const result = await db.execute(`SELECT * FROM ${table} ORDER BY id`);
  const report = { write: [], same: [], changed: [], missing: [], stale: [] };
  for (const row of result.rows) {
    const id = String(row[key]);
    const current = parse(row.i18n);
    const entry = entries[id];
    if (!entry) {
      if (!current.en) report.missing.push(id);
      else if (current.en._source !== sourceHash(row, table)) report.stale.push(id);
      continue;
    }
    if (SOURCES[table][id] !== sourceHash(row, table) && !process.argv.includes('--force')) {
      report.changed.push(id);
      continue;
    }
    const next = { ...current, en: buildTranslation(row, table, entry) };
    if (JSON.stringify(next) === JSON.stringify(current)) report.same.push(id);
    else report.write.push({ id: row.id, label: id, i18n: JSON.stringify(next) });
  }
  const unknown = Object.keys(entries).filter((id) => !result.rows.some((row) => String(row[key]) === id));
  return { ...report, unknown };
}

function print(table, report) {
  console.log(`\n${table} :`);
  console.log(`  à écrire   : ${report.write.length} ${report.write.map((r) => r.label).join(', ')}`);
  console.log(`  inchangées : ${report.same.length}`);
  if (report.changed.length) console.log(`  français modifié depuis la traduction (ignorées, --force pour écrire) : ${report.changed.join(', ')}`);
  if (report.stale.length) console.log(`  traduction en base devenue obsolète : ${report.stale.join(', ')}`);
  if (report.missing.length) console.log(`  sans traduction : ${report.missing.join(', ')}`);
  if (report.unknown.length) console.log(`  traductions sans ligne en base : ${report.unknown.join(', ')}`);
}

async function main() {
  if (!process.env.TURSO_DB_URL) {
    console.error('TURSO_DB_URL manquant (node --env-file=.env.local scripts/translate-en.js).');
    process.exit(1);
  }
  const db = createClient({ url: process.env.TURSO_DB_URL, authToken: process.env.TURSO_DB_TOKEN });
  const cards = await plan(db, 'cards', 'id', CARDS);
  const posts = await plan(db, 'posts', 'slug', POSTS);
  print('Fiches', cards);
  print('Publications', posts);

  if (!process.argv.includes('--write')) {
    console.log('\nAperçu seulement. Relancer avec --write pour écrire.');
    return;
  }
  const statements = [
    ...cards.write.map((r) => ({ sql: 'UPDATE cards SET i18n = ? WHERE id = ?', args: [r.i18n, r.id] })),
    ...posts.write.map((r) => ({ sql: 'UPDATE posts SET i18n = ? WHERE id = ?', args: [r.i18n, r.id] })),
  ];
  if (statements.length) await db.batch(statements, 'write');
  console.log(`\n${statements.length} lignes écrites.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
