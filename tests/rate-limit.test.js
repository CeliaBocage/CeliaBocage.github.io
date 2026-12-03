import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { takeSlot } from '../lib/rate-limit.js';
import { useTestDb, request } from './helpers.js';

let db;
beforeEach(async () => { db = await useTestDb(); });

test('refuse au-delà de la limite et sépare les compteurs', async () => {
  const req = request();
  assert.equal((await takeSlot(req, 'a', 2, 60)).allowed, true);
  assert.equal((await takeSlot(req, 'a', 2, 60)).allowed, true);
  assert.equal((await takeSlot(req, 'a', 2, 60)).allowed, false);
  assert.equal((await takeSlot(req, 'b', 2, 60)).allowed, true);
});

test('ne laisse pas passer des requêtes simultanées', async () => {
  const req = request();
  await takeSlot(req, 'init', 1, 60);
  const slots = await Promise.all(Array.from({ length: 8 }, () => takeSlot(req, 'a', 3, 60)));
  assert.equal(slots.filter((slot) => slot.allowed).length, 3);
});

test('n\'enregistre jamais l\'adresse IP en clair', async () => {
  await takeSlot(request({ ip: '198.51.100.7' }), 'a', 2, 60);
  const { rows } = await db.execute('SELECT client FROM rate_limits');
  assert.match(rows[0].client, /^[0-9a-f]{32}$/);
});
