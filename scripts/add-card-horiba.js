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
  date_range: `Depuis sept. 2026`,
  image_url: null,
  link_url: `https://www.horiba.com`,
  context: `ALTERNANCE`,
  category: `["Cybersécurité"]`,
  languages: `[]`,
  tools: `[]`,
  libraries: `[]`,
  tags: `["Cybersécurité","Alternance","Dispositifs médicaux"]`,
  featured: 1,
  sort_order: 0,
  start_date: `2026-09`,
  end_date: null,
  description: `<ul class="card-description">
    <li>Alternance du <strong>cycle ingénieur EPITA</strong>, majeure <strong>Cybersécurité &amp; Système</strong>, de septembre 2026 à juillet 2029.</li>
    <li>Cybersécurité au sein d'un fabricant de <strong>dispositifs de diagnostic in vitro</strong> (automates d'hématologie et de chimie clinique).</li>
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
