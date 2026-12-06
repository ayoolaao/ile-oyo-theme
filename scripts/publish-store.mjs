// Publishes the release files in dist/ to a browser or IDE store, from the
// release workflow (.github/workflows/release.yml):
//
//   node scripts/publish-store.mjs chrome|firefox|jetbrains [--check]
//
// --check only reads: it signs in and fetches the item's status (and, for
// JetBrains, signs and verifies the jar) without uploading anything. The
// workflow runs it from "Run workflow" to test the credentials.
//
// Credentials come from the "release" environment (see docs/architecture.md,
// "Store publishing"):
//   chrome     CHROME_ACCESS_TOKEN (from Workload Identity Federation, no key),
//              CHROME_PUBLISHER_ID, CHROME_ITEM_ALE, CHROME_ITEM_OSAN
//   firefox    AMO_API_KEY, AMO_API_SECRET
//   jetbrains  JETBRAINS_TOKEN, JETBRAINS_SIGNING_KEY and JETBRAINS_SIGNING_CERT
//              (base64 of the PEM files), JETBRAINS_SIGNING_PASSPHRASE
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, loadPalette } from './lib/palette.mjs';
import { ID as FIREFOX_ID } from './targets/firefox.mjs';
import { PLUGIN_ID } from './targets/jetbrains-theme.mjs';

const { version } = loadPalette();
const DIST = join(ROOT, 'dist');
const [store, flag] = process.argv.slice(2);
const check = flag === '--check';

function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** fetch that throws with the response body on a non-2xx status. */
async function call(url, options = {}) {
  const res = await fetch(url, options);
  const text = await res.text();
  if (!res.ok) throw new Error(`${options.method ?? 'GET'} ${url}: ${res.status} ${text}`);
  return text ? JSON.parse(text) : {};
}

/** Polls fn() until it returns a value other than undefined. */
async function poll(what, fn, { every = 5000, tries = 60 } = {}) {
  for (let i = 0; i < tries; i++) {
    const value = await fn();
    if (value !== undefined) return value;
    await sleep(every);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

// Chrome Web Store API v2: https://developer.chrome.com/docs/webstore/api
// Two items, one per variant. The API can update items, not create them.
async function chrome() {
  const auth = { Authorization: `Bearer ${env('CHROME_ACCESS_TOKEN')}` };
  const publisher = env('CHROME_PUBLISHER_ID');
  const items = { ale: env('CHROME_ITEM_ALE'), osan: env('CHROME_ITEM_OSAN') };
  for (const [id, item] of Object.entries(items)) {
    const name = `publishers/${publisher}/items/${item}`;
    const api = `https://chromewebstore.googleapis.com/v2/${name}`;
    const status = () => call(`${api}:fetchStatus`, { headers: auth });
    if (check) {
      const s = await status();
      console.log(`chrome ${id}: submitted ${s.submittedItemRevisionStatus?.state ?? 'none'}, ` +
        `published ${s.publishedItemRevisionStatus?.state ?? 'none'}`);
      continue;
    }
    const zip = readFileSync(join(DIST, `ile-oyo-chrome-${id}-${version}.zip`));
    const up = await call(`https://chromewebstore.googleapis.com/upload/v2/${name}:upload`, {
      method: 'POST', headers: { ...auth, 'Content-Type': 'application/zip' }, body: zip,
    });
    let state = up.uploadState;
    if (state === 'IN_PROGRESS') {
      state = await poll(`the ${id} upload`, async () => {
        const s = (await status()).lastAsyncUploadState;
        return s === 'IN_PROGRESS' ? undefined : s;
      });
    }
    if (state !== 'SUCCEEDED') throw new Error(`chrome ${id}: upload ${state}`);
    const pub = await call(`${api}:publish`, {
      method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ publishType: 'DEFAULT_PUBLISH' }),
    });
    console.log(`chrome ${id}: ${up.crxVersion ?? version} uploaded, ${pub.state}`);
  }
}

// addons.mozilla.org API v5: https://mozilla.github.io/addons-server/topics/api/
// Uploads the exact zip from dist/, waits for validation, then creates the
// listed version from it (it keeps the previous version's license).
const AMO = 'https://addons.mozilla.org/api/v5';

/** A short-lived AMO JWT (HS256), signed with the API secret. */
function amoAuth() {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ iss: env('AMO_API_KEY'), jti: randomUUID(), iat: now, exp: now + 60 })}`;
  const sig = createHmac('sha256', env('AMO_API_SECRET')).update(body).digest('base64url');
  return { Authorization: `JWT ${body}.${sig}` };
}

async function firefox() {
  const addon = `${AMO}/addons/addon/${encodeURIComponent(FIREFOX_ID)}`;
  if (check) {
    // Only the add-on's developers can read it before it's public.
    const a = await call(`${addon}/`, { headers: amoAuth() });
    console.log(`firefox: ${a.slug}, status ${a.status}, current version ${a.current_version?.version ?? 'none'}`);
    return;
  }
  const file = `ile-oyo-firefox-${version}.zip`;
  const form = new FormData();
  form.append('upload', new Blob([readFileSync(join(DIST, file))], { type: 'application/zip' }), file);
  form.append('channel', 'listed');
  const { uuid } = await call(`${AMO}/addons/upload/`, { method: 'POST', headers: amoAuth(), body: form });
  const upload = await poll('AMO validation', async () => {
    const u = await call(`${AMO}/addons/upload/${uuid}/`, { headers: amoAuth() });
    return u.processed ? u : undefined;
  });
  if (!upload.valid) {
    const messages = (upload.validation?.messages ?? []).map((m) => `${m.type}: ${m.message}`).join('\n');
    throw new Error(`firefox: validation failed\n${messages}`);
  }
  const v = await call(`${addon}/versions/`, {
    method: 'POST', headers: { ...amoAuth(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ upload: uuid }),
  });
  console.log(`firefox: ${v.version} submitted (${v.file?.status ?? 'awaiting review'})`);
}

// JetBrains Marketplace: sign the jar with the author's key
// (https://plugins.jetbrains.com/docs/intellij/plugin-signing.html), verify
// it, then upload (https://plugins.jetbrains.com/docs/marketplace/plugin-upload.html).
const SIGNER = {
  url: 'https://github.com/JetBrains/marketplace-zip-signer/releases/download/0.1.45/marketplace-zip-signer-cli.jar',
  sha256: 'fc48b8a4165907e8164fc2a1256ed0d0fe6f7b25acb33ac48660ab13e7f64bb8',
};

function java(step, args) {
  try {
    execFileSync('java', args, { stdio: ['ignore', 'inherit', 'inherit'] });
  } catch (e) {
    throw new Error(`jetbrains: ${step} failed (exit ${e.status ?? e.signal})`);
  }
}

async function download(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (i === tries) throw new Error(`download ${url} failed: ${e.message}`);
      await sleep(5000 * i);
    }
  }
}

async function jetbrains() {
  const tmp = mkdtempSync(join(tmpdir(), 'ile-oyo-sign-'));
  try {
    const signer = await download(SIGNER.url);
    const sum = createHash('sha256').update(signer).digest('hex');
    if (sum !== SIGNER.sha256) throw new Error(`signer jar checksum ${sum}, expected ${SIGNER.sha256}`);
    const cli = join(tmp, 'signer.jar');
    const key = join(tmp, 'key.pem');
    const cert = join(tmp, 'chain.crt');
    writeFileSync(cli, signer);
    writeFileSync(key, Buffer.from(env('JETBRAINS_SIGNING_KEY'), 'base64'), { mode: 0o600 });
    writeFileSync(cert, Buffer.from(env('JETBRAINS_SIGNING_CERT'), 'base64'));
    const jar = join(DIST, `ile-oyo-jetbrains-${version}.jar`);
    const signed = join(tmp, `ile-oyo-jetbrains-${version}-signed.jar`);
    // The signer only takes the passphrase as an argument. Node's error for a
    // failed command repeats its arguments, so report failures without them.
    java('sign', ['-jar', cli, 'sign', '-in', jar, '-out', signed, '-cert-file', cert,
      '-key-file', key, '-key-pass', env('JETBRAINS_SIGNING_PASSPHRASE')]);
    java('verify', ['-jar', cli, 'verify', '-in', signed, '-cert', cert]);
    console.log(`jetbrains: ${version} signed and verified`);
    if (check) {
      env('JETBRAINS_TOKEN'); // present; the Marketplace has no read-only call to test it
      return;
    }
    const form = new FormData();
    form.append('xmlId', PLUGIN_ID);
    form.append('file', new Blob([readFileSync(signed)], { type: 'application/java-archive' }), `ile-oyo-jetbrains-${version}.jar`);
    const res = await call('https://plugins.jetbrains.com/api/updates/upload', {
      method: 'POST', headers: { Authorization: `Bearer ${env('JETBRAINS_TOKEN')}` }, body: form,
    });
    console.log(`jetbrains: ${version} uploaded${res.id ? ` (update ${res.id})` : ''}; JetBrains reviews it before it's public`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

const stores = { chrome, firefox, jetbrains };
if (!stores[store] || (flag && !check)) {
  console.error('Usage: node scripts/publish-store.mjs chrome|firefox|jetbrains [--check]');
  process.exit(2);
}
await stores[store]();
