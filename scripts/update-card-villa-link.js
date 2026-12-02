/**
 * Remplace l'ancienne adresse de la Villa d'Audenge par la nouvelle dans les
 * cartes de la page projets (titre, link_url et description). Rien d'autre
 * n'est modifié.
 *
 * Utilisation :
 *   TURSO_DB_URL=libsql://... TURSO_DB_TOKEN=... node scripts/update-card-villa-link.js
 */

import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

const OLD_LINK = 'https://villa-d-audenge.vercel.app/';
const NEW_LINK = 'https://villa-audenge.celiabocage.com/';

async function main() {
  const result = await db.execute({
    sql: `UPDATE cards
          SET title = replace(title, ?1, ?2),
              link_url = replace(link_url, ?1, ?2),
              description = replace(description, ?1, ?2)
          WHERE page = 'projets' AND link_url = ?1`,
    args: [OLD_LINK, NEW_LINK],
  });

  console.log(`Carte(s) mise(s) à jour : ${result.rowsAffected}`);
}

main();
