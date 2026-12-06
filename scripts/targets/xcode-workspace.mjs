// Xcode 27 workspace themes: one .xcworkspacecolortheme (JSON) per variant.
//
// Xcode 27 themes are a "recipe": a background color, light or dark, a
// primary (accent) and secondary color, and color overrides for the editor
// and each kind of code. Colors are OKLCH (hue in radians). The format is
// undocumented; the keys are the ones Xcode 27.2 writes when it converts an
// imported .xccolortheme (and that DVTUserInterfaceKit contains).
//
// Why generate it: Xcode renders a workspace theme's colors exactly, but its
// converter lightens an imported .xccolortheme (Alẹ́'s background from
// OKLCH L 0.29 to 0.35, and every syntax color with it). Shipping this file
// keeps Xcode 27 on the palette's own colors. The .xccolortheme files
// (xcode.mjs) stay for Xcode 26 and earlier.
import { blend } from '../lib/palette.mjs';
import { hexToOklch } from '../lib/oklch.mjs';
import { colorFor } from './xcode.mjs';

export const FILES = { ale: 'Ile-Oyo-Ale.xcworkspacecolortheme', osan: 'Ile-Oyo-Osan.xcworkspacecolortheme' };

// Workspace override key → the .xccolortheme syntax type whose color it takes
// (xcode.mjs SYNTAX_MAP), or a palette color prefixed with "=".
export const OVERRIDE_MAP = {
  plainText: 'xcode.syntax.plain',
  comment: 'xcode.syntax.comment',
  commentEmphasized: 'xcode.syntax.comment.doc.keyword',
  markdown: 'xcode.syntax.comment.doc',
  invisibles: '=comment',
  keyword: 'xcode.syntax.keyword',
  'keyword.attribute': 'xcode.syntax.attribute',
  preprocessor: 'xcode.syntax.preprocessor',
  'preprocessor.macro': 'xcode.syntax.identifier.macro',
  'preprocessor.macroSystem': 'xcode.syntax.identifier.macro.system',
  string: 'xcode.syntax.string',
  'string.regex': '=red',
  number: 'xcode.syntax.number',
  'number.character': 'xcode.syntax.character',
  link: 'xcode.syntax.url',
  typeDeclaration: 'xcode.syntax.declaration.type',
  memberDeclaration: 'xcode.syntax.declaration.other',
  projectType: 'xcode.syntax.identifier.type',
  'projectType.class': 'xcode.syntax.identifier.class',
  'projectType.type': 'xcode.syntax.identifier.type',
  otherType: 'xcode.syntax.identifier.type.system',
  'otherType.class': 'xcode.syntax.identifier.class.system',
  'otherType.type': 'xcode.syntax.identifier.type.system',
  projectMember: 'xcode.syntax.identifier.function',
  'projectMember.constant': 'xcode.syntax.identifier.constant',
  'projectMember.function': 'xcode.syntax.identifier.function',
  'projectMember.variable': 'xcode.syntax.identifier.variable',
  otherMember: 'xcode.syntax.identifier.function.system',
  'otherMember.constant': 'xcode.syntax.identifier.constant.system',
  'otherMember.function': 'xcode.syntax.identifier.function.system',
  'otherMember.variable': 'xcode.syntax.identifier.variable.system',
  debugger: '=green',
  insertionPointColor: '=fg',
};

// Overrides Xcode stores as colorWithOpacity (surfaces under the text). They
// are flattened onto the background, opaque, so they match what the palette
// rules check.
const SURFACES = { currentLineHighlight: (v) => v.other.line_highlight, selectedTextBackgroundColor: (v) => v.palette.selection };

/** The palette hex an override key uses. */
export function overrideHex(v, key) {
  if (SURFACES[key]) return blend(SURFACES[key](v), v.palette.bg);
  const m = OVERRIDE_MAP[key];
  return m.startsWith('=') ? v.palette[m.slice(1)] : colorFor(v, m);
}

const round = (x) => Number(x.toFixed(6));

/** Xcode's color object for a hex color. */
export function color(hex) {
  const { L, C, h } = hexToOklch(hex);
  return { chroma: { exact: round(C) }, gamut: 'P3', hue: { radians: round(h) }, lightness: { exact: round(L) }, opacity: 1 };
}

/** The workspace theme for one variant, as a plain object. */
export function workspaceTheme(v) {
  const colorOverrides = {};
  for (const key of Object.keys(OVERRIDE_MAP)) colorOverrides[key] = { color: color(overrideHex(v, key)) };
  for (const key of Object.keys(SURFACES)) colorOverrides[key] = { colorWithOpacity: color(overrideHex(v, key)) };
  return {
    fileVersion: 1,
    // Listed under both Light and Dark in Xcode's theme picker, as Xcode's
    // own converter does; without it a theme only shows under its own mode.
    showsInAllColorSchemes: true,
    recipe: {
      background: { customColor: color(v.palette.bg) },
      colorScheme: v.mode,
      palette: {
        colorOverrides,
        // Blue accent, as in VS Code and the JetBrains IDE theme: a red
        // accent reads as "delete" (decided 2026-11-29).
        primary: { custom: color(v.palette.blue) },
        secondary: { custom: color(v.palette.bg) },
      },
    },
  };
}

// Keys sorted at every level, like Xcode's own files, so diffs stay small.
function sortKeys(x) {
  if (Array.isArray(x) || typeof x !== 'object' || x === null) return x;
  return Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortKeys(x[k])]));
}

export default function xcodeWorkspace(palette) {
  return Object.entries(FILES).map(([id, file]) => ({
    path: `themes/xcode/${file}`,
    contents: JSON.stringify(sortKeys(workspaceTheme(palette.variants[id])), null, 2) + '\n',
  }));
}
