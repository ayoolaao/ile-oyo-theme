// Renders the Chrome Web Store images with a locally installed Google Chrome:
//   assets/store/chrome/screenshot-{ale,osan}.png  1280×800, from
//     assets/screenshots/chrome-{ale,osan}.png (2560×1600, an exact 2× scale)
//   assets/store/chrome/promo-{ale,osan}.png       440×280 small promo tile
// Both opaque, as the store asks. The tile uses Noto Sans (free, from Google
// Fonts) when installed; other fonts may misplace the Yoruba tone marks. Run
// after retaking the Chrome screenshots or changing the icon or palette:
//   npm run store:images
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, loadPalette } from './lib/palette.mjs';
import { VARIANTS } from './targets/chrome.mjs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!existsSync(CHROME)) {
  console.error(`Google Chrome not found at ${CHROME}; it renders the images.`);
  process.exit(1);
}

export const OUT = 'assets/store/chrome';
const palette = loadPalette();
const icon = readFileSync(join(ROOT, 'assets/icon/icon.svg'), 'utf8');
const tmp = mkdtempSync(join(tmpdir(), 'ile-oyo-store-'));
mkdirSync(join(ROOT, OUT), { recursive: true });

function render(name, width, height, body, bg) {
  const page = join(tmp, `${name}.html`);
  const out = join(ROOT, OUT, `${name}.png`);
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:${bg}}
</style>${body}`);
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--default-background-color=${bg.slice(1)}FF`, `--window-size=${width},${height}`,
    `--screenshot=${out}`, `file://${page}`,
  ], { stdio: 'ignore' });
  // Headless Chrome writes RGBA even on an opaque page; the store wants no
  // alpha. A JPEG round trip at full quality drops the channel.
  const jpg = join(tmp, `${name}.jpg`);
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '100', out, '--out', jpg], { stdio: 'ignore' });
  execFileSync('sips', ['-s', 'format', 'png', jpg, '--out', out], { stdio: 'ignore' });
  console.log(`Wrote ${OUT}/${name}.png (${width}×${height})`);
}

for (const id of VARIANTS) {
  const v = palette.variants[id];
  const p = v.palette;
  const dark = v.mode === 'dark';

  const shot = join(ROOT, `assets/screenshots/chrome-${id}.png`);
  render(`screenshot-${id}`, 1280, 800,
    `<img src="file://${shot}" style="display:block;width:1280px;height:800px">`, p.bg);

  // The tile: icon, name and variant on the variant's ground, with the
  // woven àlàárì band from the icon along the bottom.
  // Noto Sans stacks the Yoruba marks (Ọ̀, ẹ́) cleanly; SF Pro misplaces them.
  const font = `'Noto Sans', -apple-system, sans-serif`; // inside a style="…"
  render(`promo-${id}`, 440, 280, `
<div style="position:absolute;inset:0;display:flex;align-items:center;gap:24px;padding:0 30px 14px;font-family:${font};color:${p.fg}">
  <div style="width:124px;height:124px;flex:none;border-radius:21px;box-shadow:0 4px 14px rgba(0,0,0,${dark ? 0.35 : 0.18})">${icon.replace('width="128" height="128"', 'width="124" height="124"')}</div>
  <div>
    <div style="font-size:40px;font-weight:700;letter-spacing:-0.5px;line-height:1.15">${palette.name}</div>
    <div style="font-size:30px;font-weight:600;color:${dark ? p.yellow : p.red};line-height:1.3;margin-top:2px">${v.name}</div>
    <div style="font-size:16px;color:${v.ui.muted};margin-top:6px">${v.meaning} · ${dark ? 'dark' : 'light'} Chrome theme</div>
  </div>
</div>
<svg style="position:absolute;left:0;bottom:0" width="440" height="22" viewBox="0 0 440 22">
  <rect width="440" height="22" fill="${palette.variants.osan.palette.red}"/>
  <path d="M0 11 H440" stroke="${palette.variants.ale.palette.fg}" stroke-width="3" stroke-dasharray="7 6"/>
</svg>`, p.bg);
}
