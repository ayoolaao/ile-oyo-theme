// Shared palette loading and validation. Used by check-palette.mjs and build.mjs.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const MIN = 4.5; // WCAG 2.1 AA, normal text
export const MIN_SELECTION = 1.5; // selection must stand out from bg
export const ACCENTS = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink'];
export const STATUS_ROLES = ['error', 'warning', 'info', 'success'];
// Alpha of a status color laid over bg for its tinted surface (see status.mjs).
export const STATUS_BG_ALPHA = '26';

export function loadPalette() {
  return JSON.parse(readFileSync(new URL('../../palette/ile-oyo.json', import.meta.url), 'utf8'));
}

/** "#RRGGBB" or "#RRGGBBAA" → { r, g, b, a } with channels in 0–1. */
export function parseHex(hex) {
  const n = (i) => parseInt(hex.slice(i, i + 2), 16) / 255;
  return { r: n(1), g: n(3), b: n(5), a: hex.length === 9 ? n(7) : 1 };
}

/** Blends a #RRGGBBAA color onto an opaque background → { r, g, b, a: 1 } (0–1). */
export function flatten(hex, bg) {
  const c = parseHex(hex);
  const b = parseHex(bg);
  const mix = (x, y) => x * c.a + y * (1 - c.a);
  return { r: mix(c.r, b.r), g: mix(c.g, b.g), b: mix(c.b, b.b), a: 1 };
}

/** flatten() as an opaque "#RRGGBB" string. */
export function blend(hex, bg) {
  const { r, g, b } = flatten(hex, bg);
  return '#' + [r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function luminance(hex) {
  const { r, g, b } = parseHex(hex);
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Returns a list of rule violations (empty when the palette is valid). See docs/architecture.md. */
export function validate(palette) {
  const errors = [];
  const hexRe = /^#[0-9A-F]{6}([0-9A-F]{2})?$/;

  for (const [id, v] of Object.entries(palette.variants)) {
    const { bg } = v.palette;
    const tag = `${v.name} (${id})`;

    // Every color is well-formed uppercase hex.
    for (const group of ['palette', 'status', 'ui', 'ansi', 'other']) {
      for (const [k, hex] of Object.entries(v[group])) {
        if (!hexRe.test(hex)) errors.push(`${tag}: ${group}.${k} "${hex}" is not #RRGGBB[AA]`);
      }
    }

    // Text colors reach MIN against bg, and on the current-line highlight
    // (other.line_highlight over bg, the strongest highlight any target
    // uses), so code on the cursor's line stays readable too.
    const line = blend(v.other.line_highlight, bg);
    for (const k of ['fg', 'comment', ...ACCENTS]) {
      const r = contrast(v.palette[k], bg);
      if (r < MIN) errors.push(`${tag}: ${k} ${v.palette[k]} is ${r.toFixed(2)}:1 against bg`);
      const rl = contrast(v.palette[k], line);
      if (rl < MIN) errors.push(`${tag}: ${k} ${v.palette[k]} is ${rl.toFixed(2)}:1 on the current line ${line}`);
    }

    // Status colors: every role, no two alike. They're UI text as much as code
    // text (status bars, panels), so like ui.muted they pass on bg, bg_dark and
    // bg_darker.
    const roles = Object.keys(v.status ?? {});
    if (roles.join() !== STATUS_ROLES.join()) errors.push(`${tag}: status must be exactly ${STATUS_ROLES.join(', ')}`);
    const statusSeen = new Map();
    for (const k of STATUS_ROLES) {
      const hex = v.status?.[k];
      if (!hex) continue;
      for (const s of ['bg', 'bg_dark', 'bg_darker']) {
        const surface = s === 'bg' ? bg : v.ui[s];
        const r = contrast(hex, surface);
        if (r < MIN) errors.push(`${tag}: status.${k} ${hex} is ${r.toFixed(2)}:1 against ${s} ${surface}`);
      }
      // As text on its own tinted surface (chips, banners) too.
      const tint = blend(hex + STATUS_BG_ALPHA, bg);
      const rt = contrast(hex, tint);
      if (rt < MIN) errors.push(`${tag}: status.${k} ${hex} is ${rt.toFixed(2)}:1 on its tint ${tint}`);
      if (statusSeen.has(hex)) errors.push(`${tag}: status.${k} equals status.${statusSeen.get(hex)} (${hex})`);
      statusSeen.set(hex, k);
    }

    // Selection is a surface, not text, but must be clearly visible.
    const sel = contrast(v.palette.selection, bg);
    if (sel < MIN_SELECTION) {
      errors.push(`${tag}: selection ${v.palette.selection} is ${sel.toFixed(2)}:1 against bg (min ${MIN_SELECTION})`);
    }

    // Muted UI text (inactive tabs, descriptions, placeholders) is still text:
    // it must pass on the editor and on every panel surface.
    for (const s of ['bg', 'bg_dark', 'bg_darker']) {
      const surface = s === 'bg' ? bg : v.ui[s];
      const r = contrast(v.ui.muted, surface);
      if (r < MIN) errors.push(`${tag}: ui.muted ${v.ui.muted} is ${r.toFixed(2)}:1 against ${s} ${surface}`);
    }

    // Accents are distinct from each other and from bg.
    const seen = new Map();
    for (const k of ACCENTS) {
      const hex = v.palette[k];
      if (hex === bg) errors.push(`${tag}: ${k} equals bg`);
      if (seen.has(hex)) errors.push(`${tag}: ${k} equals ${seen.get(hex)} (${hex})`);
      seen.set(hex, k);
    }

    // ANSI: colors 1-6 and 9-14 always count as text. Black and white depend on
    // the mode: in dark mode white (7, 15) is text and black (0) is a background;
    // in light mode it's the reverse. Bright black (8) is text in both.
    const exempt = v.mode === 'dark' ? [0] : [7, 15];
    for (let i = 0; i < 16; i++) {
      if (exempt.includes(i)) continue;
      const hex = v.ansi[`color${i}`];
      const r = contrast(hex, bg);
      if (r < MIN) errors.push(`${tag}: ansi color${i} ${hex} is ${r.toFixed(2)}:1 against bg`);
    }
  }
  errors.push(...validateCloth(palette));
  return errors;
}

/** The palette colors every variant must place in exactly one cloth family. */
export const CLOTH_REQUIRED = ['bg', 'fg', 'selection', 'comment', ...ACCENTS].map((k) => `palette.${k}`);

/**
 * Expand a cloth family's color refs ("ale.ui.bg_dark", "*.palette.red") into
 * [variantId, "group.key"] pairs.
 */
export function clothRefs(palette, family) {
  const out = [];
  for (const ref of family.colors ?? []) {
    const [variant, ...path] = ref.split('.');
    const ids = variant === '*' ? Object.keys(palette.variants) : [variant];
    for (const id of ids) out.push([id, path.join('.')]);
  }
  return out;
}

/**
 * The aṣọ-òkè families (palette.cloth): each has a name, a gloss and color
 * refs that resolve; every text and code color (CLOTH_REQUIRED) of every
 * variant is in exactly one family.
 */
export function validateCloth(palette) {
  const errors = [];
  const cloth = palette.cloth;
  if (!cloth || typeof cloth !== 'object') return ['cloth: missing (the aṣọ-òkè families)'];
  const owner = new Map();
  for (const [fid, f] of Object.entries(cloth)) {
    if (typeof f.name !== 'string' || !f.name) errors.push(`cloth.${fid}: name is missing`);
    if (typeof f.gloss !== 'string' || !f.gloss) errors.push(`cloth.${fid}: gloss is missing`);
    if (!Array.isArray(f.colors) || !f.colors.length) {
      errors.push(`cloth.${fid}: colors must be a non-empty list`);
      continue;
    }
    for (const ref of f.colors) {
      if (!/^(\*|[a-z]+)\.(palette|ui)\.[a-z_]+$/.test(ref)) errors.push(`cloth.${fid}: "${ref}" is not <variant|*>.<palette|ui>.<key>`);
    }
    for (const [id, path] of clothRefs(palette, f)) {
      const [group, key] = path.split('.');
      const v = palette.variants[id];
      if (!v) { errors.push(`cloth.${fid}: no variant "${id}"`); continue; }
      if (!v[group] || !(key in v[group])) { errors.push(`cloth.${fid}: ${id}.${path} doesn't exist`); continue; }
      const at = `${id}.${path}`;
      if (owner.has(at)) errors.push(`cloth: ${at} is in both ${owner.get(at)} and ${fid}`);
      owner.set(at, fid);
    }
  }
  for (const id of Object.keys(palette.variants)) {
    for (const path of CLOTH_REQUIRED) {
      if (!owner.has(`${id}.${path}`)) errors.push(`cloth: ${id}.${path} is in no family`);
    }
  }
  return errors;
}
