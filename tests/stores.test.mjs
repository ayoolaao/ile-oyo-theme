// stores.json: the live store listings (see docs/architecture.md, Store links).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadStores, validateStores, storeUrl, storeContext } from '../scripts/lib/stores.mjs';

test('stores.json is valid', () => {
  assert.deepEqual(validateStores(loadStores(), storeContext()), []);
});

test('Chrome lists one item per variant', () => {
  const stores = loadStores();
  assert.match(storeUrl(stores, 'chrome', 'ale'), /megdpgmgcpemjlpblgipchjjhmepmahp$/);
  assert.match(storeUrl(stores, 'chrome', 'osan'), /pphaaicagihjojehmboaeejbjifclpmh$/);
});

test('bad entries are reported', () => {
  const ctx = { apps: ['vscode'], variants: ['ale', 'osan'] };
  const errors = validateStores({
    nope: [{ store: 'X', id: 'x', url: 'https://x.dev' }],
    vscode: [{ store: 'X', id: 'x', url: 'http://x.dev', variant: 'noon' }],
  }, ctx);
  assert.deepEqual(errors, [
    'nope: no themes/nope folder',
    'vscode[0]: url must be https',
    'vscode[0]: no variant "noon"',
  ]);
});

test('storeUrl throws for an app with no listing', () => {
  assert.throws(() => storeUrl(loadStores(), 'firefox'), /no listing for firefox/);
});
