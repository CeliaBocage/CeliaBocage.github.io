import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/page.js';
import middleware from '../middleware.js';
import { useTestDb, request, response } from './helpers.js';

let db;
beforeEach(async () => { db = await useTestDb(); });

async function render(query) {
  const res = response();
  res.send = function send(body) { this.body = body; return this; };
  await handler(request({ query }), res);
  return res;
}

function addPost(slug, published) {
  return db.execute({
    sql: 'INSERT INTO posts (slug, title, summary, content, image_url, published) VALUES (?, ?, ?, ?, ?, ?)',
    args: [slug, 'Un "titre" à $& risque', 'Résumé <script>', 'x', '../assets/Images/a b.png', published],
  });
}

test('écrit les balises de partage d\'un article, échappées', async () => {
  await addPost('essai', 1);
  const { body } = await render({ type: 'post', slug: 'essai' });
  assert.match(body, /og:title" content="Un &quot;titre&quot; à \$&amp; risque – Célia Bocage"/);
  assert.match(body, /og:image" content="https:\/\/www\.celiabocage\.com\/assets\/Images\/a%20b\.png"/);
  assert.doesNotMatch(body, /<script>"/);
  assert.equal(body.match(/<title>/g).length, 1);
  assert.equal(body.match(/property="og:title"/g).length, 1);
});

test('ne dévoile pas un brouillon', async () => {
  await addPost('brouillon', 0);
  const res = await render({ type: 'post', slug: 'brouillon' });
  assert.doesNotMatch(res.body, /risque/);
  assert.equal(res.headers['Cache-Control'], 'no-store');
});

test('décrit une fiche, avec l\'image du site à la place d\'un SVG', async () => {
  const inserted = await db.execute(
    "INSERT INTO cards (page, title, description, image_url) VALUES ('projets', 'OCR', '<p>En <b>C</b></p>', '../assets/Images/x.svg')"
  );
  const { body } = await render({ type: 'card', page: 'projets', id: String(inserted.lastInsertRowid) });
  assert.match(body, /<title>OCR – Célia Bocage<\/title>/);
  assert.match(body, /name="description" content="En C"/);
  assert.match(body, /og-cover\.png/);
});

test('ne redirige que les adresses qui désignent un contenu', () => {
  const go = (path) => middleware({ url: `https://www.celiabocage.com${path}` });
  assert.equal(go('/navigation/posts'), undefined);
  assert.equal(
    go('/navigation/fiche?page=projets&id=3').headers.get('x-middleware-rewrite'),
    'https://www.celiabocage.com/api/page?page=projets&id=3&type=card',
  );
});
