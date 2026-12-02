/**
 * Produit l'empreinte à mettre dans la variable Vercel ADMIN_PASSWORD_HASH.
 *
 * Usage :
 *   node scripts/hash-password.js
 * Le mot de passe est demandé sans être affiché ni gardé dans l'historique du
 * shell. Copier la ligne affichée (scrypt$...) dans Vercel.
 */

import { randomBytes } from 'node:crypto';

import { hashPassword } from '../lib/auth.js';

function askHidden(prompt) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    stdout.write(prompt);
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const onData = (ch) => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') {
        stdin.setRawMode?.(false);
        stdin.pause();
        stdin.off('data', onData);
        stdout.write('\n');
        resolve(value);
      } else if (ch === '\u0003') {
        process.exit(1);
      } else if (ch === '\u007f') {
        value = value.slice(0, -1);
      } else {
        value += ch;
      }
    };
    stdin.on('data', onData);
  });
}

const pw = await askHidden('Nouveau mot de passe admin : ');
const confirm = await askHidden('Confirmer : ');
if (!pw || pw !== confirm) {
  console.error('Les deux saisies sont vides ou différentes.');
  process.exit(1);
}
if (pw.length < 12) console.warn('Attention : moins de 12 caractères.');
console.log(`\nADMIN_PASSWORD_HASH=${hashPassword(pw, randomBytes(16).toString('hex'))}`);
