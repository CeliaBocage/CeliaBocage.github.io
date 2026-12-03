import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/contact.js';
import { useTestDb, call } from './helpers.js';

const valid = { nom: 'Test', email: 'test@example.com', message: 'Bonjour' };
const send = (body) => call(handler, { method: 'POST', body });

let db;
beforeEach(async () => {
  db = await useTestDb();
  delete process.env.RESEND_API_KEY;
  delete process.env.CONTACT_TO_EMAIL;
});

const countMessages = async () =>
  Number((await db.execute('SELECT COUNT(*) AS n FROM messages')).rows[0].n);

test('enregistre un message valide', async () => {
  assert.equal((await send(valid)).statusCode, 200);
  assert.equal(await countMessages(), 1);
});

test('rejette les champs absents, invalides ou trop longs', async () => {
  const bad = [
    { ...valid, nom: '' },
    { ...valid, email: 'pas-un-email' },
    { ...valid, message: 'x'.repeat(5001) },
    { ...valid, sujet: ['tableau'] },
  ];
  for (const body of bad) assert.equal((await send(body)).statusCode, 400);
  assert.equal(await countMessages(), 0);
});

test('ignore en silence un robot qui remplit le champ piège', async () => {
  assert.equal((await send({ ...valid, website: 'spam' })).statusCode, 200);
  assert.equal(await countMessages(), 0);
});

test('limite à 5 messages par heure et par adresse', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await send(valid)).statusCode, 200);
  assert.equal((await send(valid)).statusCode, 429);
  assert.equal(await countMessages(), 5);
});

test('réserve la lecture des messages à l\'admin', async () => {
  assert.equal((await call(handler, {})).statusCode, 401);
});
