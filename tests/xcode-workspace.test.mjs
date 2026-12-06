// Xcode 27 workspace themes: the recipe carries the palette's exact colors
// (OKLCH that converts back to the same hex), uses the keys Xcode 27.2
// writes, and keeps code readable on the background and the current line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, MIN, loadPalette, contrast } from '../scripts/lib/palette.mjs';
import { oklchToHex, hexToOklch } from '../scripts/lib/oklch.mjs';
import xcodeWorkspace, { FILES, OVERRIDE_MAP, overrideHex, workspaceTheme } from '../scripts/targets/xcode-workspace.mjs';

const palette = loadPalette();
const toHex = (c) => oklchToHex({ L: c.lightness.exact, C: c.chroma.exact, h: c.hue.radians });

// The override keys Xcode 27.2 writes when it converts an .xccolortheme.
const XCODE_KEYS = [
  'comment', 'commentEmphasized', 'currentLineHighlight', 'debugger', 'insertionPointColor', 'invisibles',
  'keyword', 'keyword.attribute', 'link', 'markdown', 'memberDeclaration', 'number', 'number.character',
  'otherMember', 'otherMember.constant', 'otherMember.function', 'otherMember.variable', 'otherType',
  'otherType.class', 'otherType.type', 'plainText', 'preprocessor', 'preprocessor.macro',
  'preprocessor.macroSystem', 'projectMember', 'projectMember.constant', 'projectMember.function',
  'projectMember.variable', 'projectType', 'projectType.class', 'projectType.type',
  'selectedTextBackgroundColor', 'string', 'string.regex', 'typeDeclaration',
];

test('OKLCH conversion round-trips every palette color', () => {
  for (const v of Object.values(palette.variants)) {
    for (const hex of Object.values(v.palette)) assert.equal(oklchToHex(hexToOklch(hex)), hex, hex);
  }
});

test('generated files match the palette', () => {
  for (const f of xcodeWorkspace(palette)) {
    assert.equal(readFileSync(join(ROOT, f.path), 'utf8'), f.contents, f.path);
  }
});

for (const [id, file] of Object.entries(FILES)) {
  const v = palette.variants[id];
  const t = workspaceTheme(v);
  const overrides = t.recipe.palette.colorOverrides;

  test(`${id}: the recipe has Xcode's keys and the variant's mode`, () => {
    assert.equal(t.fileVersion, 1);
    assert.equal(t.showsInAllColorSchemes, true);
    assert.equal(t.recipe.colorScheme, v.mode);
    assert.deepEqual(Object.keys(overrides).sort(), [...XCODE_KEYS].sort());
    assert.ok(file.endsWith('.xcworkspacecolortheme'));
  });

  test(`${id}: background, tints and overrides are the palette's exact colors`, () => {
    assert.equal(toHex(t.recipe.background.customColor), v.palette.bg);
    assert.equal(toHex(t.recipe.palette.secondary.custom), v.palette.bg);
    assert.equal(toHex(t.recipe.palette.primary.custom), v.palette.blue);
    for (const [key, o] of Object.entries(overrides)) {
      assert.equal(toHex(o.color ?? o.colorWithOpacity), overrideHex(v, key), key);
    }
    assert.equal(overrideHex(v, 'plainText'), v.palette.fg);
  });

  test(`${id}: code colors reach ${MIN}:1 on the background and the current line`, () => {
    const line = overrideHex(v, 'currentLineHighlight');
    for (const key of Object.keys(OVERRIDE_MAP)) {
      if (key === 'invisibles' || key === 'insertionPointColor') continue; // not text
      const hex = overrideHex(v, key);
      for (const [name, surface] of [['bg', v.palette.bg], ['current line', line]]) {
        const r = contrast(hex, surface);
        assert.ok(r >= MIN, `${key} ${hex} is ${r.toFixed(2)}:1 on ${name}`);
      }
    }
  });
}
