// OD-2026-12-28-A: the « Garde du Lion » who speaks in Alaric's camp. No image is generated: the spearman of the existing
// masters (`village_militia_spearman.png`, whose silhouette already stands guard in the audience hall) takes the Lion's
// blue and gold, so he is not mistaken for the Clearwood militia. Same drawing, same size, same covered face.
// Usage: node tools/pixel-sprites/recolor-lion-guard.cjs  (reads the militia master, writes masters/lion_guard.png)
const fs = require('fs');
const { decode, encode, rgb2hsl, hsl2rgb } = require('./recolor-talon-slate.cjs');

const MASTERS = 'public/assets/characters/pixel/masters/';
const img = decode(fs.readFileSync(MASTERS + 'village_militia_spearman.png'));
const inside = (x, y, [cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const SHIELD = [312, 297, 16, 41], PATCH = [234, 344, 9, 10], TROUSERS = [278, 366];
/** The olive folds of the hood, the leather pouch, and the spear shaft that crosses the legs and stays wood. */
const HOOD = (x, y) => x >= 206 && x <= 304 && y >= 196 && y <= 246, POUCH = (x, y) => x >= 211 && x <= 241 && y >= 264 && y <= 304;
const SHAFT = (y) => 202 + (y - 170) * 0.058;

for (let i = 0; i < img.px.length; i += 4) {
  const alpha = img.px[i + 3], x = (i / 4) % img.width, y = Math.floor(i / 4 / img.width);
  if (!alpha) continue;
  const [r, g, b] = [img.px[i], img.px[i + 1], img.px[i + 2]], [h, s, l] = rgb2hsl(r, g, b);
  let next = null;
  // The cut-out's magenta fringe: a faint pixel goes, a solid one becomes the dark of the outline.
  if (r > g + 40 && b > g + 40) { if (alpha < 200) { img.px.fill(0, i, i + 4); continue; } next = [230, 0.15, Math.min(l, 0.12)]; }
  // Hood and tunic: green to the Lion's blue.
  else if (g > b * 1.18 && (h >= 54 ? s > 0.08 : (g > r * 0.9 || (HOOD(x, y) && h >= 38)) && s > 0.24 && l < 0.56 && y < TROUSERS[0])) next = [222, Math.min(0.46, s * 0.8 + 0.14), l * 0.9];
  // The shield's wooden face: blue, its bright worn wood left as gold.
  else if (inside(x, y, SHIELD) && h >= 12 && h <= 50 && s > 0.2) next = l > 0.5 ? [43, 0.68, l] : [222, 0.44, l * 0.86];
  // Trousers, with the patch at the knee: a sober dark blue.
  else if (y >= TROUSERS[0] && y <= TROUSERS[1] && x > SHAFT(y) + 5 && !POUCH(x, y) && (inside(x, y, PATCH) || (s > 0.12 && l < 0.62))) next = [226, 0.24, inside(x, y, PATCH) ? Math.min(l * 0.62, 0.2) : Math.min(l * 0.85, 0.26)];
  if (next) { const rgb = hsl2rgb(...next); for (let k = 0; k < 3; k++) img.px[i + k] = rgb[k]; }
}
fs.writeFileSync(MASTERS + 'lion_guard.png', encode(img));
console.log(MASTERS + 'lion_guard.png', `${img.width}x${img.height}`);
