// JetBrains IDE theme plugin: the generated files match the palette, the
// plugin declares both themes, every UI color is opaque, text stays readable
// on the theme's surfaces, and the vendored Islands snapshot matches the
// installed IDE (skipped when none is installed, e.g. in CI).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, MIN, loadPalette, contrast } from '../scripts/lib/palette.mjs';
import { ALLOWED_NAME, DIR, LATIN_START, PARENT, PLUGIN_NAME, TEXT_PAIRS, changeNotes, description, namedColors, pluginXml, providerId, themeJson, uiOverrides } from '../scripts/targets/jetbrains-theme.mjs';
import { scheme } from '../scripts/targets/jetbrains.mjs';
import { DATA, extract, findResourcesJar } from '../scripts/vendor-islands.mjs';

const palette = loadPalette();
const HEX = /^#[0-9A-F]{6}$/i;
const FILE = { ale: 'Ile-Oyo-Ale', osan: 'Ile-Oyo-Osan' };
const read = (p) => readFileSync(join(ROOT, DIR, p), 'utf8');

test('plugin.xml declares one theme provider per variant', () => {
  const xml = read('META-INF/plugin.xml');
  assert.equal(xml, pluginXml(palette));
  for (const [id, base] of Object.entries(FILE)) {
    assert.ok(xml.includes(`id="${providerId(id)}" path="/themes/${base}.theme.json"`), id);
  }
});

test('change notes keep only JetBrains bullets, as HTML, over the last versions with changes', () => {
  const log = [
    '## Unreleased', '', '- next', '',
    '## 1.3.0 (2026-01-03)', '', '- **Kate**: only Kate.', '',
    '## 1.2.0 (2026-01-02)', '', 'Intro paragraph.', '',
    '- **Arcane**: blue `primary`.',
    '- **VS Code, JetBrains**: warnings use the',
    '  darker color <here>.',
    '- **JetBrains IDE theme**: see [docs](https://x.test/a).',
    '', '## 1.1.0 (2026-01-01)', '', '- **JetBrains**: older', '',
    '## 1.0.1 (2025-12-31)', '', '- **CSS**: x', '',
    '## 1.0.0 (2025-12-30)', '', '- **JetBrains**: first', '',
    '## 0.9.0 (2025-12-29)', '', '- **JetBrains**: too old', '',
  ].join('\n');
  const html = changeNotes(log, '1.3.0');
  assert.ok(html.includes('<p><b>1.3.0</b></p>\n    <p>No changes to the JetBrains theme in this version.</p>'), html);
  assert.ok(html.includes('<li><b>VS Code, JetBrains</b>: warnings use the darker color &lt;here>.</li>'), html);
  assert.ok(html.includes('<li><b>JetBrains IDE theme</b>: see <a href="https://x.test/a">docs</a>.</li>'), html);
  assert.ok(html.includes('<b>1.1.0</b>') && html.includes('<b>1.0.0</b>'), html);
  for (const absent of ['Arcane', 'Intro', '1.0.1', 'too old', 'Unreleased']) assert.ok(!html.includes(absent), absent);
  assert.ok(!changeNotes(log, '1.2.0').includes('1.3.0'));
  assert.throws(() => changeNotes(log, '2.0.0'), /no dated/);
});

// The Marketplace's own checks (intellij-plugin-verifier, Validator.kt).
test('plugin name and description pass the Marketplace descriptor checks', () => {
  assert.match(PLUGIN_NAME, ALLOWED_NAME);
  assert.doesNotMatch(palette.name, ALLOWED_NAME); // why the store name differs
  const text = description(palette).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  assert.match(text, LATIN_START, text.slice(0, 60));
  const xml = pluginXml(palette);
  assert.ok(xml.includes(`<name>${PLUGIN_NAME}</name>`));
});

test('plugin.xml store text has no CDATA terminator', () => {
  assert.ok(!pluginXml(palette).replace(/\]\]><\/(description|change-notes)>/g, '').includes(']]>'));
});

for (const [id, base] of Object.entries(FILE)) {
  const v = palette.variants[id];
  const json = JSON.parse(read(`themes/${base}.theme.json`));

  test(`${id}: files match the palette`, () => {
    assert.deepEqual(json, themeJson(palette, id));
    assert.equal(read(`themes/${base}.xml`), scheme(palette, id));
    assert.equal(json.parentTheme, PARENT[v.mode]);
    assert.equal(json.dark, v.mode === 'dark');
    assert.equal(json.editorScheme, `/themes/${base}.xml`);
  });

  test(`${id}: every color is opaque #RRGGBB`, () => {
    for (const [k, hex] of Object.entries(namedColors(v))) assert.match(hex, HEX, k);
    const ui = uiOverrides(v);
    assert.ok(Object.keys(ui).length > 200, 'too few UI overrides');
    for (const [k, hex] of Object.entries(ui)) assert.match(hex, HEX, k);
  });

  test(`${id}: text reaches ${MIN}:1 on the theme's surfaces`, () => {
    const c = namedColors(v);
    for (const [fg, bg] of TEXT_PAIRS) {
      assert.ok(c[fg] && c[bg], `${fg} / ${bg} not defined`);
      const r = contrast(c[fg], c[bg]);
      assert.ok(r >= MIN, `${fg} on ${bg}: ${r.toFixed(2)}`);
    }
  });
}

const jar = findResourcesJar();
test('the Islands snapshot matches the installed IDE', { skip: !jar && 'no JetBrains IDE installed' }, () => {
  for (const mode of ['dark', 'light']) {
    const { _source, ...saved } = JSON.parse(readFileSync(DATA(mode), 'utf8'));
    assert.deepEqual(saved, extract(jar, mode), `islands-${mode}.json is stale: run node scripts/vendor-islands.mjs`);
  }
});
