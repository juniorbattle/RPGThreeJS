// Frame times while skills play: first use in a combat, second use, and the idle arena (dev only).
// usage: VFX_PORT=5187 node tools/combat-fx/cost.mjs skill1,skill2 [scene] [query]
import { chromium } from 'playwright';
const port = process.env.VFX_PORT ?? '5186';
const [, , skills = '', scene = 'forest_route', query = ''] = process.argv;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(`http://localhost:${port}/legacy-combat.html?qa=1&son=0&scene=${scene}${query}`, { waitUntil: 'domcontentloaded', timeout: 150000 });
await page.waitForFunction(() => Boolean(window.__qaHelpers?.fxSkill), null, { timeout: 150000 });
await page.waitForTimeout(6000);
await page.evaluate(() => { document.querySelectorAll('#tutorial button, #boss-tutorial button').forEach((b) => b.click()); document.querySelector('[data-qa=prepare]')?.click(); });
await page.waitForTimeout(3000);
const measure = (key) => page.evaluate((skill) => new Promise((done) => {
  const deltas = []; let last = performance.now(); const start = last;
  if (skill) window.__qaHelpers.fxSkill(skill);
  const tick = (now) => { deltas.push(now - last); last = now; if (now - start < 900) requestAnimationFrame(tick); else { deltas.sort((a, b) => a - b); done({ frames: deltas.length, median: +deltas[deltas.length >> 1].toFixed(1), worst: +deltas.at(-1).toFixed(1) }); } };
  requestAnimationFrame(tick);
}), key);
console.log('idle  ', JSON.stringify(await measure(null)));
for (const key of skills.split(',').filter(Boolean)) {
console.log(key);
console.log('first ', JSON.stringify(await measure(key)));
await page.waitForTimeout(2000);
console.log('second', JSON.stringify(await measure(key)));
await page.waitForTimeout(2000);
}
await browser.close();
