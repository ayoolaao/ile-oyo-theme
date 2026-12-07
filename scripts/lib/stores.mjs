// Store and registry listings (stores.json): one place for the links that
// the release notes, and jazzykid.com, point people to.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadPalette } from './palette.mjs';

export function loadStores() {
  return JSON.parse(readFileSync(join(ROOT, 'stores.json'), 'utf8'));
}

/** Returns a list of problems (empty when stores.json is valid). */
export function validateStores(stores, { apps, variants }) {
  const errors = [];
  for (const [app, listings] of Object.entries(stores)) {
    if (app.startsWith('$')) continue;
    if (!apps.includes(app)) errors.push(`${app}: no themes/${app} folder`);
    if (!Array.isArray(listings) || !listings.length) {
      errors.push(`${app}: must be a non-empty list of listings`);
      continue;
    }
    for (const [i, l] of listings.entries()) {
      const at = `${app}[${i}]`;
      if (typeof l.store !== 'string' || !l.store) errors.push(`${at}: store is missing`);
      if (typeof l.id !== 'string' || !l.id) errors.push(`${at}: id is missing`);
      if (typeof l.url !== 'string' || !/^https:\/\/[^\s]+$/.test(l.url)) errors.push(`${at}: url must be https`);
      if ('variant' in l && !variants.includes(l.variant)) errors.push(`${at}: no variant "${l.variant}"`);
    }
  }
  return errors;
}

/** The listing URL for an app (and variant); throws if there's none. */
export function storeUrl(stores, app, variant) {
  const l = (stores[app] ?? []).find((x) => (variant ? x.variant === variant : true));
  if (!l) throw new Error(`stores.json has no listing for ${app}${variant ? ` (${variant})` : ''}`);
  return l.url;
}

/** App folders and variant ids, to check stores.json against. */
export function storeContext() {
  const apps = readdirSync(join(ROOT, 'themes'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  return { apps, variants: Object.keys(loadPalette().variants) };
}
