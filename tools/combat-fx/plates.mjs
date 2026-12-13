// Frozen-clock plates of drawn skills in the real arena (dev only, ignored output in tmp/vfx-pilot/).
// usage: VFX_PORT=5187 node tools/combat-fx/plates.mjs "skill@t1,t2;skill@…" [scene] [query] [suffix]
// scenes: forest_route (day), bois_clair_burning (night). query examples: "&boss=dragon_shadow_shaman", "&reduced=1". Hero skills take no &boss.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const port = process.env.VFX_PORT ?? '5186';
mkdirSync('tmp/vfx-pilot', { recursive: true });
const [, , list, scene = 'forest_route', query = '', suffix = ''] = process.argv;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const logs = [];
page.on('pageerror', (e) => logs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || /shader|WebGL/i.test(m.text())) logs.push(m.text().slice(0, 900)); });
await page.goto(`http://localhost:${port}/legacy-combat.html?qa=1&son=0&scene=${scene}${query}`, { waitUntil: 'domcontentloaded', timeout: 150000 });
await page.waitForFunction(() => Boolean(window.__qaHelpers?.fxSkill), null, { timeout: 150000 });
await page.waitForTimeout(6000);
await page.evaluate(() => { document.querySelectorAll('#tutorial button, #boss-tutorial button').forEach((b) => b.click()); document.querySelector('[data-qa=prepare]')?.click(); });
await page.waitForTimeout(2500);
await page.addStyleTag({ content: '#ui, #qa-combat-controls { visibility: hidden !important; }' });
await page.evaluate(() => window.__qaHelpers.fxFreeze(true));
const sheet = await browser.newPage({ viewport: { width: 1440, height: 600 } });
for (const entry of list.split(';')) {
  const [skill, times] = entry.split('@');
  const info = await page.evaluate((k) => window.__qaHelpers.fxSkill(k), skill);
  if (!info) { logs.push('no preview for ' + skill); continue; }
  const shots = [];
  let at = 0;
  for (const time of times.split(',').map(Number)) {
    await page.evaluate((s) => window.__qaHelpers.fxAdvance(s), time - at);
    at = time;
    await page.waitForTimeout(220);
    shots.push({ time, data: (await page.screenshot({ type: 'jpeg', quality: 90, clip: { x: 130, y: 130, width: 700, height: 330 } })).toString('base64') });
  }
  await page.evaluate(() => window.__qaHelpers.fxAdvance(4));
  await page.waitForTimeout(300);
  await sheet.setContent(`<style>body{margin:0;background:#111;color:#fff;font:14px system-ui;display:grid;grid-template-columns:repeat(2,1fr);gap:3px}div{position:relative}img{width:100%;display:block}b{position:absolute;left:5px;top:3px;text-shadow:0 0 3px #000}</style>${shots.map((s) => `<div><img src="data:image/jpeg;base64,${s.data}"><b>${skill} ${s.time} s</b></div>`).join('')}`);
  writeFileSync(`tmp/vfx-pilot/${skill}${suffix}.jpg`, await sheet.screenshot({ fullPage: true, type: 'jpeg', quality: 86 }));
  console.log(skill, 'impact', info.impactTime, 'targets', info.targets);
}
console.log(logs.slice(0, 5).join('\n') || 'no errors');
await browser.close();
