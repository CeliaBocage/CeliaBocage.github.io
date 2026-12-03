import { readFileSync } from 'node:fs';
import { createClient } from '@libsql/client';
import { setDb } from '../lib/db.js';

const schema = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8');

// Base en mémoire construite depuis le schéma : aucun accès à la production.
export async function useTestDb() {
  const db = createClient({ url: ':memory:' });
  await db.executeMultiple(schema);
  setDb(db);
  return db;
}

export function request({ method = 'GET', headers = {}, query = {}, body, ip = '203.0.113.1' } = {}) {
  return { method, query, body, headers: { 'x-real-ip': ip, ...headers } };
}

export function response() {
  return {
    statusCode: 200,
    body: undefined,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
    end() { return this; },
    setHeader(name, value) { this.headers[name] = value; },
  };
}

export async function call(handler, options) {
  const res = response();
  await handler(request(options), res);
  return res;
}
