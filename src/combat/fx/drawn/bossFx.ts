import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * The first boss skills, in the light style (OD-2026-12-08-A): Slam (cracks of light in the floor, teeth of light that shoot up
 * and sink, rings of dust, thrown rocks), Guard (a dome of light ribs and four slabs of steel light), Freeze (a lance of ice, then
 * crystals that grow on both sides of the victim and break across a slanted fracture).
 */
const SLAM = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.78, 0.42); gVif = vec3(1.0, 0.42, 0.08); gVif2 = vec3(0.9, 0.58, 0.28); gDeep = vec3(0.4, 0.1, 0.02);
  float ti = uT - 0.1;
  if (ti < 0.0) return;
  float g = p.y - uGround;
  vec2 f = vec2(p.x, g * 2.4);
  float spread = out3(ti / 0.16);
  float ck = (1.0 - smoothstep(0.45, 0.95, ti)) * 0.95;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = 0.3 + fi * 1.047;
    vec2 dir = vec2(cos(a), sin(a)), perp = vec2(-dir.y, dir.x);
    float len = (1.5 + 1.5 * hash(fi + 4.0)) * spread;
    vec2 b1 = dir * len * 0.55 + perp * 0.18 * (hash(fi + 7.0) - 0.5) * 2.0, b2 = dir * len;
    shine(strokeBlade(f, vec2(0.0), b1, 0.09), 0.09, ck * 1.4);
    shine(strokeBlade(f, b1, b2, 0.075), 0.075, ck * 1.4);
    if (i < 4) shine(strokeBlade(f, b1, b1 + perp * 0.6 * spread * (mod(fi, 2.0) - 0.5) * 2.0, 0.055), 0.055, ck);
  }
  float up = out3(ti / 0.12) * (1.0 - smoothstep(0.2, 0.55, ti)) * (1.0 - 0.4 * uReduced);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = (fi - 2.5) * 0.58 + (hash(fi + 1.0) - 0.5) * 0.2;
    float h = (0.9 + 0.8 * hash(fi + 2.0)) * up;
    if (h > 0.05) shine(strokeLens(vec2(p.x, g), vec2(x, -0.05), vec2(x + (hash(fi + 3.0) - 0.5) * 0.2, h), 0.12), 0.12, 1.1);
  }
  float rr = 0.5 + 2.6 * out3(ti / 0.5);
  float dk = (1.0 - smoothstep(0.25, 0.7, ti)) * 0.85;
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(rr), 1.5708, 0.95, 0.08), 0.08, dk);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(rr), -1.5708, 0.95, 0.08), 0.08, dk);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float life = 0.45 + 0.25 * hash(fi + 8.0);
    if (ti < life) {
      float a = 0.5 + (hash(fi + 1.0) - 0.5) * 1.6 + (mod(fi, 2.0) - 0.5) * 2.2;
      float sp = 2.4 + 2.2 * hash(fi + 2.0);
      vec2 v0 = vec2(cos(a) * sp * 0.8, 1.6 + sin(abs(a)) * sp * 0.5);
      vec2 pos = v0 * ti - vec2(0.0, 5.0) * ti * ti;
      vec2 vel = v0 - vec2(0.0, 10.0) * ti;
      if (pos.y > -0.05) shine(strokeBlade(vec2(p.x, g), pos - normalize(vel) * 0.2, pos, 0.04), 0.04, 1.0 - ti / life);
    }
  }
  shine(glintS(vec2(p.x, g), vec2(0.0, 0.25), 1.2, 0.06, 0.0), 0.06, exp(-pow(ti / 0.07, 2.0)));
}
`;

const BULWARK = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.92, 0.96, 1.0); gVif = vec3(0.45, 0.65, 1.0); gVif2 = vec3(0.62, 0.8, 1.0); gDeep = vec3(0.1, 0.2, 0.5);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float grow = mix(out3((uT - 0.05) / 0.4), 1.0, uReduced);
  float k = 1.0 - smoothstep(0.85, 1.25, uT);
  for (int i = 0; i < 3; i++) {
    float f = i == 0 ? 1.0 : (i == 1 ? 0.68 : 0.34);
    shine(strokeArc(q, vec2(0.0), vec2(2.2 * f, 2.2), 0.0, 3.14159 * grow, 0.07), 0.07, k * (i == 0 ? 1.2 : 0.9));
  }
  for (int i = 0; i < 2; i++) {
    float h = 0.85 + float(i) * 0.7;
    shine(strokeBow(vec2(p.x, g - h), vec2(0.0), vec2(sqrt(4.84 - h * h), 0.4), -1.5708, 1.5708, 0.045), 0.045, k * 0.8 * smoothstep(0.1 + float(i) * 0.08, 0.3 + float(i) * 0.08, uT));
  }
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float x = (mod(fi, 2.0) < 1.0 ? -1.0 : 1.0) * (i < 2 ? 1.75 : 2.45);
    float rise = out3((uT - 0.02 - fi * 0.04) / 0.25);
    if (rise > 0.0) shine(strokeLens(q, vec2(x, -0.05), vec2(x, 0.4 + 1.1 * rise), 0.11), 0.11, k);
  }
  shine(glintS(q, vec2(0.0, 2.0), 0.7, 0.04, 0.0), 0.04, exp(-pow((uT - 0.42) / 0.07, 2.0)));
}
`;

const LANCE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.92, 0.98, 1.0); gVif = vec3(0.35, 0.75, 1.0); gVif2 = vec3(0.55, 0.88, 1.0); gDeep = vec3(0.05, 0.2, 0.6);
  vec2 q = vec2(p.x + uLen * 0.5, p.y);
  float f = clamp(uT / 0.28, 0.0, 1.0);
  float tip = uLen * f;
  float k = 1.0 - smoothstep(0.3, 0.6, uT);
  if (tip > 0.1) {
    shine(strokeLens(q, vec2(max(tip - 1.15, 0.0), 0.0), vec2(tip, 0.0), 0.09), 0.09, k * 1.2);
    shine(strokeBlade(q, vec2(max(tip - 2.4, 0.0), 0.0), vec2(tip - 0.9, 0.0), 0.05), 0.05, k * 0.6);
  }
  float since = uT - 0.28;
  if (since > 0.0) {
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      float a = (hash(fi + 1.0) - 0.5) * 3.0;
      float len = out3(since / 0.1) * (0.35 + 0.6 * hash(fi + 2.0));
      vec2 d = vec2(cos(a), sin(a));
      shine(strokeBlade(q, vec2(uLen, 0.0) + d * 0.05, vec2(uLen, 0.0) + d * len, 0.03), 0.03, 1.0 - smoothstep(0.1, 0.4, since));
    }
    shine(glintS(q, vec2(uLen, 0.0), 0.7, 0.045, 0.0), 0.045, exp(-pow(since / 0.07, 2.0)));
  }
}
`;

const FROST = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.92, 0.98, 1.0); gVif = vec3(0.35, 0.75, 1.0); gVif2 = vec3(0.6, 0.9, 1.0); gDeep = vec3(0.05, 0.2, 0.6);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float k = 1.0 - smoothstep(0.7, 1.0, uT);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float side = mod(fi, 2.0) < 1.0 ? -1.0 : 1.0;
    float x = side * (0.5 + 0.28 * floor(fi / 2.0) * 1.6 + 0.12 * hash(fi + 1.0));
    float grow = out3((uT - 0.04 - fi * 0.04) / 0.22);
    float h = (1.0 + 0.9 * hash(fi + 2.0) - 0.15 * floor(fi / 2.0)) * grow;
    if (grow > 0.0) shine(strokeLens(q, vec2(x, -0.05), vec2(x * 1.18, h), 0.13), 0.13, k * 1.1);
  }
  shine(strokeLens(q, vec2(-0.95, 1.95), vec2(0.95, 0.8), 0.04), 0.04, exp(-pow((uT - 0.42) / 0.06, 2.0)));
  float ring = out3((uT - 0.08) / 0.3);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(1.35 * ring), 1.5708, 1.0, 0.05), 0.05, k * 0.8);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(1.35 * ring), -1.5708, 1.0, 0.05), 0.05, k * 0.8);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 5.0) - 0.5) * 2.0, 0.4 + (uT - 0.1) * (0.8 + hash(fi + 6.0)) + hash(fi + 7.0));
    shine(glintS(q, c, 0.14, 0.01, 0.0), 0.01, k * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)) * step(c.y, 3.4));
  }
}
`;

export const BOSS_SLAM: DrawnShape = { id: 'slam', width: 7.4, height: 4.4, duration: 1.3, mode: 'upright', lift: 1.6, body: SLAM };
export const BOSS_BULWARK: DrawnShape = { id: 'bulwark', width: 5.6, height: 4.6, duration: 1.3, mode: 'upright', lift: 1.9, body: BULWARK };
export const ICE_LANCE: DrawnShape = { id: 'iceLance', width: 1.6, height: 1.6, duration: 0.72, mode: 'span', body: LANCE };
export const FROST_CRYSTALS: DrawnShape = { id: 'frost', width: 3.4, height: 4.2, duration: 1.0, mode: 'upright', lift: 1.7, body: FROST };
