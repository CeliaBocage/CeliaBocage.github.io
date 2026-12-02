/**
 * Met à jour la carte "HORIBA ABX" (page expériences) avec les missions
 * de l'alternance et la date de début (oct. 2026). Ne touche qu'à cette
 * carte : date_range, start_date, tags, tools et description.
 *
 * Utilisation :
 *   TURSO_DB_URL=libsql://... TURSO_DB_TOKEN=... node scripts/update-card-horiba.js
 */

import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

const update = {
  date_range: `Depuis oct. 2026`,
  start_date: `2026-10`,
  tags: `["Cybersécurité","Alternance","Dispositifs médicaux","Audit","Conformité"]`,
  tools: `["FIPS 140-2","SBOM"]`,
  description: `<ul class="card-description">
    <li>Évaluation de la cybersécurité du <strong>logiciel embarqué d'automates d'analyse sanguine</strong>, pour vérifier sa conformité aux exigences cyber du marché des <strong>dispositifs médicaux</strong>.</li>
    <li><strong>Revue d'exigences de sécurité</strong> : définition des critères de vérification, collecte et analyse des preuves, verdict de conformité.</li>
    <li><strong>Conformité cryptographique</strong> : algorithmes approuvés, <strong>FIPS 140-2</strong>, chiffrement, hachage et protection des identifiants.</li>
    <li><strong>Audits de sécurité</strong> : durcissement du système, gestion des privilèges, exposition réseau, minimisation de l'image de production.</li>
    <li>Analyse de bases contenant des <strong>données personnelles et de santé (PII/PHI)</strong> ; inventaire des composants logiciels (<strong>SBOM</strong>) et suivi des vulnérabilités.</li>
    <li>Rédaction de <strong>rapports d'audit</strong> pour les responsables sécurité et les équipes de développement.</li>
    <li>Alternance du <strong>cycle ingénieur EPITA</strong>, majeure <strong>Cybersécurité &amp; Système</strong> (sept. 2026 - juil. 2029).</li>
</ul>`,
};

async function main() {
  const existing = await db.execute({
    sql: `SELECT id FROM cards WHERE page = 'experiences' AND link_url = ?`,
    args: ['https://www.horiba.com'],
  });

  if (existing.rows.length === 0) {
    console.log('Carte HORIBA introuvable : lancer d\'abord add-card-horiba.js.');
    return;
  }

  await db.execute({
    sql: `UPDATE cards SET date_range = ?, start_date = ?, tags = ?, tools = ?, description = ?
          WHERE page = 'experiences' AND link_url = ?`,
    args: [
      update.date_range, update.start_date, update.tags, update.tools,
      update.description, 'https://www.horiba.com',
    ],
  });

  console.log(`Carte(s) HORIBA mise(s) à jour : ${existing.rows.length}`);
}

main();
