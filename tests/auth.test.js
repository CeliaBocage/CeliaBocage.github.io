import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { adminStatus, hashPassword } from '../lib/auth.js';
import { useTestDb, request } from './helpers.js';

const PASSWORD = 'mot-de-passe-de-test';
const attempt = (password, ip) =>
  adminStatus(request({ ip, headers: { 'x-admin-password': password } }));

beforeEach(async () => {
  await useTestDb();
  delete process.env.ADMIN_PASSWORD;
  process.env.ADMIN_PASSWORD_HASH = hashPassword(PASSWORD, 'a1'.repeat(16));
});

test('accepte le bon mot de passe et refuse les autres', async () => {
  assert.equal(await attempt(PASSWORD), 'ok');
  assert.equal(await attempt('faux'), 'denied');
  assert.equal(await attempt(''), 'denied');
});

test('refuse tout quand aucun mot de passe n\'est configuré', async () => {
  delete process.env.ADMIN_PASSWORD_HASH;
  assert.equal(await attempt(PASSWORD), 'denied');
});

test('bloque une adresse après 10 échecs, même avec le bon mot de passe', async () => {
  for (let i = 0; i < 10; i++) assert.equal(await attempt('faux'), 'denied');
  assert.equal(await attempt(PASSWORD), 'blocked');
  assert.equal(await attempt(PASSWORD, '203.0.113.2'), 'ok');
});

test('ne compte pas les connexions réussies', async () => {
  for (let i = 0; i < 15; i++) assert.equal(await attempt(PASSWORD), 'ok');
});
