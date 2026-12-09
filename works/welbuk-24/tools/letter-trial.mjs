// Render one page from a trial workflow config to PNG, without touching the work's records.
// Usage (repository root): node works/welbuk-24/tools/letter-trial.mjs TRIAL.json PAGE OUT.png
// Composes the page exactly like cli/workflow.mjs svg() (art clipped into each panel rect, panel
// border, balloon masks, balloons; the branded footer is left out), so lettering rules can be
// tried on a single page before the whole book is rebuilt through the normal plan/preview steps.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createLettering } from '../../../src/lettering.mjs';

const [trialFile, pid, out] = process.argv.slice(2);
const cfg = JSON.parse(fs.readFileSync(trialFile, 'utf8'));
const page = cfg.pages.find((p) => p.id === pid);
if (!page) throw new Error('Unknown page ' + pid);
const W = 'works/welbuk-24';
const theme = page.brand === false ? (cfg.brand?.fontFamily ? { fontFamily: cfg.brand.fontFamily } : null) : cfg.brand;
const { balloon, balloonMask } = createLettering(cfg.cast, theme);
const art = fs.readFileSync(`${W}/assets/page-${pid}.png`).toString('base64');
const prov = JSON.parse(fs.readFileSync(`${W}/assets/page-${pid}.json`, 'utf8'));
const body = page.panels
  .map((p, i) => {
    const [x, y, w, h] = p.rect;
    const [sx, sy, sw, sh] = prov.sourceRects?.[i] ?? p.rect;
    return (
      `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="xMidYMid meet"><defs><clipPath id="p${i}"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}"/></clipPath></defs><use href="#src" clip-path="url(#p${i})"/></svg>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="black" stroke-width="3"/>` +
      p.dialogue.map((d) => balloonMask(p, d)).join('') +
      p.dialogue.map((d) => balloon(p, d)).join('')
    );
  })
  .join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536" viewBox="0 0 1024 1536"><rect width="1024" height="1536" fill="white"/><defs><image id="src" href="data:image/png;base64,${art}" width="1024" height="1536" preserveAspectRatio="none"/></defs>${body}</svg>`;
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1024, height: 1536 }, deviceScaleFactor: 1 });
await tab.setContent(`<html><body style="margin:0">${svg}</body></html>`);
fs.mkdirSync(path.dirname(out), { recursive: true });
await tab.screenshot({ path: out });
await browser.close();
console.log('wrote', out);
