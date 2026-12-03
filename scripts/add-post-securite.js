/**
 * Ajoute en BROUILLON (published = 0) le write-up sur la sécurité du site.
 * Il se relit et se publie ensuite depuis l'espace admin.
 *
 * INSERT OR IGNORE par slug : relancer le script n'écrase rien.
 *
 * Utilisation :
 *   node --env-file=.env.local scripts/add-post-securite.js
 */

import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

const content = `<p>Ce portfolio a un espace admin, un formulaire de contact et une base de données. Donc une surface d'attaque, même petite. Voici ce que j'ai mis en place, et pourquoi.</p>

<h2>1. Un mot de passe admin qu'on ne peut pas relire</h2>
<p>Le serveur sait vérifier le mot de passe à partir d'une empreinte <strong>scrypt</strong> avec sel, sans le stocker en clair. La comparaison se fait à temps constant, et si rien n'est configuré, toute écriture est refusée.</p>

<h2>2. Limiter la force brute</h2>
<p>Après <strong>10 échecs en 15 minutes</strong>, une adresse est bloquée, même si elle finit par trouver le bon mot de passe. Deux détails comptent :</p>
<ul>
<li>la tentative est enregistrée <em>avant</em> d'être comptée, pour que des requêtes simultanées ne passent pas toutes sous la limite ;</li>
<li>le compteur vit dans la base, car la mémoire d'une fonction serverless ne survit pas d'un appel à l'autre. L'adresse IP n'y est jamais écrite en clair.</li>
</ul>

<h2>3. Un formulaire de contact méfiant</h2>
<p>Type et longueur de chaque champ vérifiés côté serveur, 5 messages par heure et par adresse, et un champ piège invisible : un robot qui le remplit reçoit une fausse confirmation.</p>

<h2>4. Réduire les dégâts d'une injection</h2>
<p>Une <strong>Content Security Policy</strong> n'autorise que les scripts du site. Les requêtes SQL passent les valeurs en paramètres. Il reste un compromis : les styles en ligne sont encore autorisés, ce que j'aimerais retirer.</p>

<h2>5. Vérifier que ça tient</h2>
<p>Des tests automatisés rejouent le blocage après les échecs, la limite du formulaire et le refus des écritures sans mot de passe, sur une base en mémoire.</p>

<p><strong>Ce que j'en retiens :</strong> défendre son propre site oblige à penser aux cas qu'on ignore quand on attaque une machine de CTF : les requêtes simultanées, la configuration oubliée, le comportement par défaut.</p>`;

async function main() {
  const result = await db.execute({
    sql: `INSERT OR IGNORE INTO posts
            (slug, title, summary, content, tags, context, category, languages, tools, libraries,
             featured, sort_order, published, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, 'PERSO', ?, ?, ?, '[]', 0, 0, 0, date('now'), datetime('now'))`,
    args: [
      'securiser-mon-propre-portfolio',
      'Sécuriser mon propre portfolio 🔐',
      'Mot de passe haché, anti force brute, formulaire méfiant et CSP : ce que j’ai durci sur ce site.',
      content,
      '["Cybersécurité","Web","CSP","scrypt"]',
      '["Cybersécurité","Web"]',
      '["JavaScript","SQL"]',
      '["Vercel","Turso"]',
    ],
  });

  console.log(`Brouillon(s) ajouté(s) : ${result.rowsAffected}`);
}

main();
