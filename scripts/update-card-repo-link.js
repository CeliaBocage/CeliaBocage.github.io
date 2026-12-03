/**
 * Remplace l'ancienne adresse du dépôt du portfolio par la nouvelle dans les
 * cartes. Rien d'autre n'est modifié.
 *
 * Utilisation :
 *   node --env-file=.env.local scripts/update-card-repo-link.js
 */

import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

const OLD_LINK = 'https://github.com/CeliaBocage/CeliaBocage.github.io';
const NEW_LINK = 'https://github.com/CeliaBocage/portfolio';

async function main() {
  const result = await db.execute({
    sql: 'UPDATE cards SET link_url = ?2 WHERE link_url = ?1',
    args: [OLD_LINK, NEW_LINK],
  });

  console.log(`Carte(s) mise(s) à jour : ${result.rowsAffected}`);
}

main();
