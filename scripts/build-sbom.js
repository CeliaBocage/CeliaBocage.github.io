// Écrit assets/sbom.json (format CycloneDX), affiché par la page /sbom.
// À relancer après une mise à jour : node scripts/build-sbom.js
// Les dépendances npm viennent de package-lock.json. Le reste, et les dates de
// fin de vie, sont tenus à la main ci-dessous : mettre CHECKED à jour avec.
import { readFileSync, writeFileSync } from 'node:fs';

const CHECKED = '2026-12-05';
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const NODE_SCHEDULE = 'https://github.com/nodejs/Release';
const NO_DATE = 'Aucune date de fin de vie publiée.';

// [groupe, nom, version, date de fin de vie ou null, remarque, source]
const MANUAL = [
  ['Exécution', 'Node.js (fonctions Vercel et tests)', '24', '2028-04-30',
    'Version fixée dans package.json et .github/workflows/tests.yml.', NODE_SCHEDULE],
  ['Code embarqué', 'DOMPurify', null, null,
    'Seule la dernière version est maintenue. 3.5.1 est la dernière ; aucune faille connue dans OSV.',
    'https://github.com/cure53/DOMPurify/blob/main/SECURITY.md'],
  ['Intégration continue', 'actions/checkout', 'v7', null, NO_DATE, 'https://github.com/actions/checkout'],
  ['Intégration continue', 'actions/setup-node', 'v7', null, NO_DATE, 'https://github.com/actions/setup-node'],
  ['Intégration continue', 'Machine GitHub Actions', 'ubuntu-latest', null,
    'Étiquette glissante : GitHub change l\'image au fil du temps.', 'https://github.com/actions/runner-images'],
  ['Service', 'Vercel (hébergement)', 'service en ligne', null, NO_DATE, 'https://vercel.com'],
  ['Service', 'Turso (base libSQL)', 'service en ligne', null, NO_DATE, 'https://turso.tech'],
  ['Service', 'Resend (envoi d\'emails)', 'API HTTPS', null, NO_DATE, 'https://resend.com'],
  ['Service', 'Google Fonts (Inter, Space Grotesk)', 'API css2', null, NO_DATE, 'https://fonts.google.com'],
];

// Remarques propres à certains paquets npm.
const NPM_NOTES = {
  '@libsql/client': 'Dépendance directe. En retard : 0.18.0 est disponible. Pas de politique de support publiée.',
  'node-domexception': 'Paquet déclaré obsolète par son auteur (dépendance indirecte).',
};

function component(group, name, version, eol, note, extra = {}) {
  const properties = [{ name: 'support:note', value: note }];
  if (eol) properties.push({ name: 'support:eol', value: eol });
  return { type: 'library', group, name, version, ...extra, properties };
}

function license(path) {
  try {
    const id = JSON.parse(read(`${path}/package.json`)).license;
    return id ? { licenses: [{ license: { id } }] } : {};
  } catch {
    return {}; // paquet d'une autre plateforme, non installé
  }
}

function npmComponents() {
  const { packages } = JSON.parse(read('package-lock.json'));
  return Object.entries(packages)
    .filter(([path]) => path)
    .map(([path, info]) => {
      const name = path.replace(/.*node_modules\//, '');
      const note = NPM_NOTES[name] || (info.deprecated ? `Obsolète : ${info.deprecated}` : NO_DATE);
      return component('Dépendances npm', name, info.version, null, note, {
        purl: `pkg:npm/${name.replace('@', '%40')}@${info.version}`,
        ...license(path),
      });
    });
}

function manualComponents() {
  const purify = read('assets/js/vendor/purify.min.js').match(/DOMPurify ([\d.]+)/)[1];
  return MANUAL.map(([group, name, version, eol, note, url]) => component(
    group, name, version || purify, eol, note,
    { externalReferences: [{ type: 'website', url }] },
  ));
}

const sbom = {
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  version: 1,
  metadata: {
    timestamp: `${CHECKED}T00:00:00Z`,
    component: { type: 'application', name: 'celia-bocage-portfolio', version: '1.0.0' },
  },
  components: [...manualComponents(), ...npmComponents()],
};

writeFileSync(new URL('assets/sbom.json', root), `${JSON.stringify(sbom, null, 2)}\n`);
console.log(`assets/sbom.json : ${sbom.components.length} composants`);
