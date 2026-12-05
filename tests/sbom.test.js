import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { components } = JSON.parse(read('assets/sbom.json'));

test('la SBOM correspond à package-lock.json', () => {
  const locked = Object.entries(JSON.parse(read('package-lock.json')).packages)
    .filter(([path]) => path)
    .map(([path, info]) => `${path.replace(/.*node_modules\//, '')}@${info.version}`);
  const listed = components
    .filter((item) => item.group === 'Dépendances npm')
    .map((item) => `${item.name}@${item.version}`);
  assert.deepEqual(listed.sort(), locked.sort());
});

test('la SBOM annonce la version embarquée de DOMPurify', () => {
  const version = read('assets/js/vendor/purify.min.js').match(/DOMPurify ([\d.]+)/)[1];
  assert.equal(components.find((item) => item.name === 'DOMPurify').version, version);
});
