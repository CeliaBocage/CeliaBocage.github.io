/**
 * Remplace le texte des fiches de la page projets par la nouvelle structure
 * (scripts/projets-content.js). La couverture ne remplace jamais une image
 * choisie à la main. Les anciens textes sont d'abord sauvegardés dans
 * projets-backup.json (renommer ce fichier avant de relancer le script).
 *
 * Utilisation (après le déploiement des nouvelles images) :
 *   TURSO_DB_URL=libsql://... TURSO_DB_TOKEN=... node scripts/update-cards-projets.js
 */

import { writeFileSync } from 'node:fs';
import { createClient } from '@libsql/client';
import { projects } from './projets-content.js';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function main() {
  const before = await db.execute(
    `SELECT id, title, image_url, description, languages FROM cards WHERE page = 'projets'`
  );
  // "wx" : ne jamais écraser une sauvegarde précédente.
  writeFileSync('projets-backup.json', JSON.stringify(before.rows, null, 2), { flag: 'wx' });

  for (const card of projects) {
    const result = await db.execute({
      sql: `UPDATE cards SET description = ?, image_url = COALESCE(image_url, ?)
            WHERE page = 'projets' AND id = ?`,
      args: [card.description, card.image_url, card.id],
    });
    console.log(`${card.id} : ${result.rowsAffected} fiche(s) mise(s) à jour`);
    if (card.languages) {
      await db.execute({
        sql: `UPDATE cards SET languages = ? WHERE page = 'projets' AND id = ?`,
        args: [JSON.stringify(card.languages), card.id],
      });
    }
  }
}

main();
