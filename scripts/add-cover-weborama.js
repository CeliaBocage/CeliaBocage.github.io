/**
 * Donne une couverture à la fiche d'expérience Weborama, seulement si elle n'a
 * pas déjà une image.
 *
 * Utilisation (après le déploiement de l'image) :
 *   TURSO_DB_URL=libsql://... TURSO_DB_TOKEN=... node scripts/add-cover-weborama.js
 */

import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function main() {
  const result = await db.execute({
    sql: `UPDATE cards SET image_url = ?
          WHERE page = 'experiences' AND id = ? AND image_url IS NULL`,
    args: ['../assets/Images/exp_weborama_cover.svg', 224],
  });
  console.log(`${result.rowsAffected} fiche(s) mise(s) à jour`);
}

main();
