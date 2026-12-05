import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import cardsHandler from '../api/cards.js';
import postsHandler from '../api/posts.js';
import pageHandler from '../api/page.js';
import sitemapHandler from '../api/sitemap.js';
import middleware from '../middleware.js';
import { ensureI18nColumn, localize, sourceHash } from '../lib/i18n.js';
import { buildEnglish } from '../scripts/build-en.js';
import { buildTranslation } from '../scripts/translate-en.js';
import CARDS from '../scripts/i18n/cards.en.js';
import POSTS from '../scripts/i18n/posts.en.js';
import { useTestDb, call, request, response } from './helpers.js';

let db;
beforeEach(async () => { db = await useTestDb(); });

const EN = { en: { title: 'Event database', description: '<p>In English</p>', category: '["Data / AI"]' } };

async function addCard() {
  const inserted = await db.execute({
    sql: `INSERT INTO cards (page, title, description, category, context, i18n)
          VALUES ('projets', 'Base d''événements', '<p>En français</p>', '["Data / IA"]', 'STAGE', ?)`,
    args: [JSON.stringify(EN)],
  });
  return String(inserted.lastInsertRowid);
}

async function render(query) {
  const res = response();
  res.send = function send(body) { this.body = body; return this; };
  await pageHandler(request({ query }), res);
  return res;
}

test('les pages anglaises sont à jour et toutes les traductions servent', () => {
  const { pages, missing } = buildEnglish();
  assert.deepEqual(missing, [], 'textes français introuvables : relancer node scripts/build-en.js');
  for (const [path, html] of Object.entries(pages)) {
    const current = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    assert.equal(current, html, `${path} n'est pas à jour : node scripts/build-en.js`);
    assert.match(html, /<html lang="en">/);
  }
});

test('une ligne traduite garde le français pour les champs sans traduction', () => {
  const row = { title: 'Titre', location: 'Gaillac', i18n: JSON.stringify({ en: { title: 'Title', location: '' } }) };
  assert.deepEqual(localize(row, 'cards', 'en'), { title: 'Title', location: 'Gaillac', lang: 'en' });
  assert.deepEqual(localize(row, 'cards', null), { title: 'Titre', location: 'Gaillac' });
  assert.deepEqual(localize({ title: 'Titre', i18n: '{cassé' }, 'cards', 'en'), { title: 'Titre' });
});

test('les fiches publiques arrivent dans la langue demandée, sans la colonne i18n', async () => {
  await addCard();
  const fr = await call(cardsHandler, { query: { page: 'projets' } });
  assert.equal(fr.body[0].title, 'Base d\'événements');
  assert.equal(fr.body[0].i18n, undefined);
  const en = await call(cardsHandler, { query: { page: 'projets', lang: 'en' } });
  assert.equal(en.body[0].title, 'Event database');
  assert.equal(en.body[0].category, '["Data / AI"]');
  assert.equal(en.body[0].context, 'STAGE');
  const unknown = await call(cardsHandler, { query: { page: 'projets', lang: 'de' } });
  assert.equal(unknown.body[0].title, 'Base d\'événements');
});

test('ajoute la colonne i18n à une base qui ne l\'a pas encore', async () => {
  await db.execute('ALTER TABLE posts DROP COLUMN i18n');
  await ensureI18nColumn(db, 'posts');
  const columns = await db.execute('PRAGMA table_info(posts)');
  assert.ok(columns.rows.some((column) => column.name === 'i18n'));
});

test('les publications sont traduites, la liste sans le contenu', async () => {
  await db.execute({
    sql: `INSERT INTO posts (slug, title, summary, content, published, i18n) VALUES ('essai', 'Titre', 'Résumé', '<p>Texte</p>', 1, ?)`,
    args: [JSON.stringify({ en: { title: 'Title', content: '<p>Text</p>' } })],
  });
  const list = await call(postsHandler, { query: { lang: 'en' } });
  assert.equal(list.body[0].title, 'Title');
  assert.equal(list.body[0].summary, 'Résumé');
  assert.equal(list.body[0].content, undefined);
  assert.equal(list.body[0].i18n, undefined);
  const one = await call(postsHandler, { query: { slug: 'essai', lang: 'en' } });
  assert.equal(one.body.content, '<p>Text</p>');
  const fr = await call(postsHandler, { query: { slug: 'essai' } });
  assert.equal(fr.body.content, '<p>Texte</p>');
});

test('l\'aperçu partagé d\'une fiche anglaise est en anglais, avec ses liens hreflang', async () => {
  const id = await addCard();
  const { body } = await render({ type: 'card', page: 'projets', id, lang: 'en' });
  assert.match(body, /<html lang="en">/);
  assert.match(body, /<title>Event database – Célia Bocage<\/title>/);
  assert.match(body, /og:locale" content="en_US"/);
  assert.match(body, new RegExp(`canonical" href="https://www\\.celiabocage\\.com/en/navigation/fiche\\?page=projets&amp;id=${id}"`));
  assert.match(body, /hreflang="fr" href="https:\/\/www\.celiabocage\.com\/navigation\/fiche/);
  assert.equal(body.match(/rel="canonical"/g).length, 1);
});

test('le middleware envoie les adresses anglaises vers la page en anglais', () => {
  const go = (path) => middleware({ url: `https://www.celiabocage.com${path}` })?.headers.get('x-middleware-rewrite');
  assert.equal(go('/en/navigation/posts'), undefined);
  assert.equal(go('/en/navigation/posts?slug=essai'), 'https://www.celiabocage.com/api/page?slug=essai&type=post&lang=en');
  assert.equal(go('/navigation/posts?slug=essai&lang=en'), 'https://www.celiabocage.com/api/page?slug=essai&type=post');
});

test('le sitemap annonce les deux langues de chaque page', async () => {
  const res = response();
  res.send = function send(body) { this.body = body; return this; };
  await sitemapHandler(request(), res);
  assert.match(res.body, /<loc>https:\/\/www\.celiabocage\.com\/en<\/loc>/);
  assert.match(res.body, /<loc>https:\/\/www\.celiabocage\.com\/en\/navigation\/cv<\/loc>/);
  assert.match(res.body, /hreflang="x-default" href="https:\/\/www\.celiabocage\.com\/navigation\/cv"/);
});

test('le glossaire traduit le contexte et les listes, l\'empreinte suit le français', () => {
  const row = { title: 'Titre', context: 'STAGE', category: '["Data / IA","Python"]', tags: '[]' };
  const en = buildTranslation(row, 'cards', { title: 'Title' });
  assert.equal(en.context, 'INTERNSHIP');
  assert.equal(en.category, '["Data / AI","Python"]');
  assert.equal(en.tags, undefined);
  assert.equal(en._source, sourceHash(row, 'cards'));
  assert.notEqual(sourceHash({ ...row, title: 'Autre' }, 'cards'), en._source);
});

test('chaque traduction de la base a l\'empreinte du français traduit', () => {
  const sources = JSON.parse(readFileSync(new URL('../scripts/i18n/sources.en.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(CARDS).sort(), Object.keys(sources.cards).sort());
  assert.deepEqual(Object.keys(POSTS).sort(), Object.keys(sources.posts).sort());
});
