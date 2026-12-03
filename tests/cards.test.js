import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/cards.js';
import { useTestDb, call } from './helpers.js';

beforeEach(async () => { await useTestDb(); });

test('met en cache les pages publiques, pas la liste lue par l\'admin', async () => {
  const page = await call(handler, { query: { page: 'projets' } });
  assert.match(page.headers['Cache-Control'], /s-maxage=60/);
  const all = await call(handler, {});
  assert.equal(all.headers['Cache-Control'], 'no-store');
});

test('refuse une écriture sans mot de passe', async () => {
  const res = await call(handler, { method: 'DELETE', query: { id: '1' } });
  assert.equal(res.statusCode, 401);
});
