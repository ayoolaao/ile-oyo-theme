// The aṣọ-òkè families in palette/ile-oyo.json (palette.cloth): see
// docs/architecture.md, "Cloth families".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPalette, validateCloth, clothRefs } from '../scripts/lib/palette.mjs';

const fresh = () => structuredClone(loadPalette());

test('the palette places every text and code color in one family', () => {
  assert.deepEqual(validateCloth(loadPalette()), []);
});

test('"*" means every variant', () => {
  const p = loadPalette();
  assert.deepEqual(clothRefs(p, { colors: ['*.palette.red'] }), [['ale', 'palette.red'], ['osan', 'palette.red']]);
});

test('a color in no family fails', () => {
  const p = fresh();
  p.cloth.owu.colors = p.cloth.owu.colors.filter((r) => r !== '*.palette.cyan');
  const errors = validateCloth(p);
  assert.ok(errors.includes('cloth: ale.palette.cyan is in no family'), errors.join('\n'));
  assert.ok(errors.includes('cloth: osan.palette.cyan is in no family'), errors.join('\n'));
});

test('a color in two families fails', () => {
  const p = fresh();
  p.cloth.alaari.colors.push('ale.palette.orange');
  assert.ok(validateCloth(p).includes('cloth: ale.palette.orange is in both alaari and owu'));
});

test('a ref that does not resolve fails', () => {
  const p = fresh();
  p.cloth.etu.colors.push('ale.ui.bg_darkest', 'ale.ansi.color0');
  const errors = validateCloth(p);
  assert.ok(errors.includes("cloth.etu: ale.ui.bg_darkest doesn't exist"), errors.join('\n'));
  assert.ok(errors.some((e) => e.includes('"ale.ansi.color0" is not')), errors.join('\n'));
});

test('names and glosses are required', () => {
  const p = fresh();
  delete p.cloth.owu.gloss;
  assert.ok(validateCloth(p).includes('cloth.owu: gloss is missing'));
});
