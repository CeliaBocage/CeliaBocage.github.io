import { createClient } from '@libsql/client/http';

let client;

export function getDb() {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_DB_URL,
      authToken: process.env.TURSO_DB_TOKEN,
    });
  }
  return client;
}

// Réservé aux tests : remplace la base distante par une base locale.
export function setDb(testClient) {
  client = testClient;
}
