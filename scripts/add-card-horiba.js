/**
 * Ajoute la carte "Apprentie cybersécurité - HORIBA ABX" à la page
 * expériences, sans toucher aux cartes existantes (idempotent : ne réinsère
 * pas si déjà présente). Sans date de fin, elle s'affiche en tête de liste.
 *
 * Utilisation :
 *   TURSO_DB_URL=libsql://... TURSO_DB_TOKEN=... node scripts/add-card-horiba.js
 */

import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

const card = {
  page: 'experiences',
  title: `Apprentie cybersécurité - <a href="https://www.horiba.com" target="_blank" style="color: inherit; text-decoration: underline;">HORIBA ABX</a>`,
  location: `Montpellier`,
  date_range: `Depuis oct. 2026`,
  image_url: null,
  link_url: `https://www.horiba.com`,
  context: `ALTERNANCE`,
  category: `["Cybersécurité"]`,
  languages: `[]`,
  tools: `["FIPS 140-2","SBOM"]`,
  libraries: `[]`,
  tags: `["Cybersécurité","Alternance","Dispositifs médicaux","Audit","Conformité"]`,
  featured: 1,
  sort_order: 0,
  start_date: `2026-10`,
  end_date: null,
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
    sql: `SELECT id FROM cards WHERE page = ? AND title = ?`,
    args: [card.page, card.title],
  });

  if (existing.rows.length > 0) {
    console.log('Carte déjà présente, rien à faire.');
    return;
  }

  await db.execute({
    sql: `INSERT INTO cards (page, title, subtitle, location, date_range, description, tags, image_url, link_url, featured, sort_order, start_date, end_date, context, category, languages, tools, libraries)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      card.page, card.title, card.subtitle || null, card.location || null,
      card.date_range || null, card.description, card.tags || '[]',
      card.image_url || null, card.link_url || null, card.featured || 0, card.sort_order,
      card.start_date || null, card.end_date || null, card.context || null,
      card.category || '[]', card.languages || '[]', card.tools || '[]', card.libraries || '[]',
    ],
  });

  console.log('Carte "HORIBA ABX" insérée.');
}

main();
