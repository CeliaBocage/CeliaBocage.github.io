/**
 * Remplace le texte des fiches des pages vie associative et passions par la
 * nouvelle structure (scripts/engagements-content.js). La couverture ne
 * remplace jamais une image choisie à la main. Les anciens textes sont d'abord
 * sauvegardés dans engagements-backup.json (renommer ce fichier avant de
 * relancer le script).
 *
 * Utilisation (après le déploiement des nouvelles images) :
 *   TURSO_DB_URL=libsql://... TURSO_DB_TOKEN=... node scripts/update-cards-engagements.js
 */

import { writeFileSync } from 'node:fs';
import { createClient } from '@libsql/client';
import { engagements } from './engagements-content.js';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

const PAGES = `page IN ('vie-associative', 'passions')`;

async function main() {
  const before = await db.execute(
    `SELECT id, title, image_url, description, date_range, end_date FROM cards WHERE ${PAGES}`
  );
  // "wx" : ne jamais écraser une sauvegarde précédente.
  writeFileSync('engagements-backup.json', JSON.stringify(before.rows, null, 2), { flag: 'wx' });

  for (const card of engagements) {
    const result = await db.execute({
      sql: `UPDATE cards SET description = ?, image_url = COALESCE(image_url, ?)
            WHERE ${PAGES} AND id = ?`,
      args: [card.description, card.image_url, card.id],
    });
    console.log(`${card.id} : ${result.rowsAffected} fiche(s) mise(s) à jour`);
    if (card.dates) {
      await db.execute({
        sql: `UPDATE cards SET date_range = ?, end_date = ? WHERE ${PAGES} AND id = ?`,
        args: [...card.dates, card.id],
      });
    }
  }
}

main();
