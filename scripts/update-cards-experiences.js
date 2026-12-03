/**
 * Remplace le texte des fiches de la page expériences par la version en
 * articles (scripts/experiences-content.js). L'image principale n'est
 * ajoutée que si la fiche n'en a pas. Les anciens textes sont d'abord
 * sauvegardés dans experiences-backup-v2.json.
 *
 * Utilisation (après le déploiement des nouvelles images) :
 *   TURSO_DB_URL=libsql://... TURSO_DB_TOKEN=... node scripts/update-cards-experiences.js
 */

import { writeFileSync } from 'node:fs';
import { createClient } from '@libsql/client';
import { experiences } from './experiences-content.js';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function main() {
  const before = await db.execute(
    `SELECT id, start_date, image_url, description FROM cards WHERE page = 'experiences'`
  );
  // "wx" : ne jamais écraser une sauvegarde précédente.
  writeFileSync('experiences-backup-v2.json', JSON.stringify(before.rows, null, 2), { flag: 'wx' });

  for (const card of experiences) {
    const result = await db.execute({
      sql: `UPDATE cards SET description = ?, image_url = COALESCE(image_url, ?)
            WHERE page = 'experiences' AND start_date = ?`,
      args: [card.description, card.image_url || null, card.start_date],
    });
    console.log(`${card.start_date} : ${result.rowsAffected} fiche(s) mise(s) à jour`);
  }
}

main();
