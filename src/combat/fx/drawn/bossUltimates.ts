import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * The two boss ultimates left, in the light style (OD-2026-12-08-A). Quake: a crack of violet light runs along the floor from the
 * boss to its victim, rock teeth of light rising where it passes, then the victim's ground breaks. Apocalypse: the sky turns into
 * bands of red light that sink, and a column of red falls on every other cell of the battlefield.
 */
const QUAKE = /* glsl */ `${LIGHT}
float crackY(float x) { return (noise(vec2(x * 1.1, uSeed)) - 0.5) * 0.55 + (noise(vec2(x * 3.7, uSeed + 5.0)) - 0.5) * 0.18; }

void draw(vec2 p) {
  gHot = vec3(0.92, 0.82, 1.0); gVif = vec3(0.5, 0.22, 0.95); gVif2 = vec3(0.72, 0.4, 1.0); gDeep = vec3(0.16, 0.03, 0.4);
  float x = p.x + uLen * 0.5;
  float front = uLen * out3((uT - 0.03) / 0.5);
  float k = 1.0 - smoothstep(0.55, 0.95, uT);
  vec2 q = vec2(x, p.y - crackY(x));
  float reach = step(x, front) * step(0.0, x);
  glowL(gVif, reach * exp(-q.y * q.y / 0.07) * (0.22 + 0.2 * noise(vec2(x * 4.0, uT * 3.0))) * k, 0.3);
  float spineW = 0.1 + 0.08 * clamp(x / max(uLen, 0.1), 0.0, 1.0);
  if (front > 0.1) {
    shine(strokeBlade(q, vec2(0.0, 0.0), vec2(front, 0.0), spineW), spineW, k * 1.5);
    shine(strokeBlade(q - vec2(0.0, 0.13), vec2(0.0, 0.0), vec2(front * 0.94, 0.0), 0.04), 0.04, k * 0.8);
    shine(strokeBlade(q + vec2(0.0, 0.13), vec2(0.0, 0.0), vec2(front * 0.88, 0.0), 0.04), 0.04, k * 0.8);
  }
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float s = uLen * (0.15 + 0.17 * fi + 0.05 * hash(fi + 2.0));
    float side = mod(fi, 2.0) < 1.0 ? 1.0 : -1.0;
    if (s < front) shine(strokeBlade(q, vec2(s, 0.0), vec2(s + 0.55 + 0.3 * hash(fi), side * (0.4 + 0.3 * hash(fi + 2.0))), 0.05), 0.05, k);
  }
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float s = uLen * (0.12 + 0.88 * pow(hash(fi + 1.0), 0.7));
    float grow = out3((front - s) / 0.45);
    if (grow > 0.0) {
      float h = (0.35 + 0.5 * hash(fi + 4.0) + 0.5 * (s / uLen)) * grow * (1.0 - 0.3 * uReduced);
      vec2 tip = vec2(s + (hash(fi + 3.0) - 0.5) * 0.3, h);
      float w = 0.07 + 0.08 * hash(fi + 6.0);
      shine(strokeLens(q, vec2(s, -0.05), tip, w), w, k * 1.2);
    }
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float s = front * hash(fi + 5.0);
    vec2 c = vec2(s, 0.2 + (uT - 0.1) * (0.6 + hash(fi + 6.0)));
    shine(glintS(q, c, 0.12, 0.01, 0.0), 0.01, k * (0.5 + 0.5 * sin(uT * 16.0 + fi * 2.0)) * step(0.0, uT - 0.1));
  }
}
`;

const QUAKE_HIT = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.95, 0.85, 1.0); gVif = vec3(0.55, 0.3, 0.95); gVif2 = vec3(0.75, 0.45, 1.0); gDeep = vec3(0.18, 0.04, 0.4);
  float ti = uT - 0.1;
  if (ti < 0.0) return;
  float g = p.y - uGround;
  vec2 f = vec2(p.x, g * 2.4);
  float spread = out3(ti / 0.16);
  float ck = (1.0 - smoothstep(0.45, 0.95, ti)) * 1.2;
  float cr = length(f) / (1.2 + 1.3 * spread);
  glowL(vec3(0.1, 0.03, 0.2), (1.0 - smoothstep(0.35, 1.0, cr)) * 0.85 * (1.0 - smoothstep(0.55, 1.0, ti)), 0.9);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float a = 0.5 + fi * 1.257;
    vec2 dir = vec2(cos(a), sin(a)), perp = vec2(-dir.y, dir.x);
    float len = (1.3 + 1.1 * hash(fi + 4.0)) * spread;
    vec2 b1 = dir * len * 0.55 + perp * 0.15 * (hash(fi + 7.0) - 0.5) * 2.0, b2 = dir * len;
    shine(strokeBlade(f, vec2(0.0), b1, 0.1), 0.1, ck * 1.4);
    shine(strokeBlade(f, b1, b2, 0.08), 0.08, ck * 1.4);
  }
  float shock = 0.4 + 2.4 * out3(ti / 0.4);
  float sk = (1.0 - smoothstep(0.2, 0.6, ti)) * 1.3;
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(shock), 1.5708, 1.57, 0.09), 0.09, sk);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(shock), -1.5708, 1.57, 0.09), 0.09, sk);
  float up = out3(ti / 0.12) * (1.0 - smoothstep(0.25, 0.6, ti)) * (1.0 - 0.4 * uReduced);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float x = (fi - 2.0) * 0.55 + (hash(fi + 1.0) - 0.5) * 0.15;
    float h = (1.0 + 0.9 * hash(fi + 2.0)) * up;
    if (h > 0.05) {
      vec2 tip = vec2(x + (hash(fi + 3.0) - 0.5) * 0.2, h);
      shine(strokeLens(vec2(p.x, g), vec2(x, -0.05), tip, 0.16), 0.16, 1.3);
      shine(strokeLens(vec2(p.x, g), vec2(x + 0.06, 0.1), tip - vec2(0.02, 0.1), 0.05), 0.05, 1.0);
    }
  }
  shine(glintS(vec2(p.x, g), vec2(0.0, 0.3), 1.5, 0.07, 0.0), 0.07, exp(-pow(ti / 0.08, 2.0)));
  burstL(vec2(p.x, g), vec2(0.0, 0.95), ti, 1.6, 1.0);
}
`;

const RED_SKY = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.55, 0.4); gVif = vec3(0.92, 0.04, 0.05); gVif2 = vec3(0.78, 0.02, 0.2); gDeep = vec3(0.28, 0.0, 0.05);
  float build = smoothstep(0.0, 0.55, uT);
  float k = build * (1.0 - smoothstep(1.15, 1.5, uT));
  float spin = uT * 0.9 * (1.0 - uReduced);
  vec2 e = vec2(p.x, (p.y + 0.9) * 4.5);
  float open = out3(uT / 0.4);
  for (int r = 0; r < 3; r++) {
    float fr = float(r);
    float radius = (4.6 - fr * 1.2) * open;
    float turn = (mod(fr, 2.0) < 0.5 ? 1.0 : -1.0) * spin + fr;
    for (int j = 0; j < 3; j++) shine(strokeBow(e, vec2(0.0), vec2(radius), turn + float(j) * 2.094, 0.8, 0.09 - 0.012 * fr), 0.09 - 0.012 * fr, k * 1.2);
    for (int j = 0; j < 10; j++) {
      float a = turn * 1.4 + float(j) * 0.628 + fr * 0.4;
      vec2 d = vec2(cos(a), sin(a));
      shine(strokeLens(e, d * (radius + 0.12), d * (radius + 0.4), 0.03), 0.03, k * 0.85);
    }
  }
  glowL(gVif, exp(-dot(e, e) / 5.0) * 0.5 * k, 0.3);
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 8.0;
    float cycle = fract(uT * (0.9 + 0.5 * hash(fi + 2.0)) + hash(fi + 3.0));
    float y = 2.0 - cycle * 4.0;
    shine(strokeBlade(p, vec2(x, y + 0.9), vec2(x, y), 0.055), 0.055, k * smoothstep(0.3, 0.8, uT));
  }
}
`;

const BLOOD_FALL = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.8, 0.7); gVif = vec3(0.95, 0.12, 0.12); gVif2 = vec3(0.85, 0.05, 0.25); gDeep = vec3(0.3, 0.0, 0.06);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float fall = clamp(uT / 0.25, 0.0, 1.0);
  float headG = mix(4.2, 0.0, fall * fall);
  float k = 1.0 - smoothstep(0.25, 0.55, uT);
  shine(strokeBlade(q, vec2(0.0, headG + 1.8), vec2(0.0, headG), 0.17), 0.17, k * 1.3);
  float ti = uT - 0.25;
  if (ti > 0.0) {
    float rr = 0.3 + 1.1 * out3(ti / 0.25);
    float rk = 1.0 - smoothstep(0.1, 0.4, ti);
    shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(rr), 1.5708, 1.57, 0.06), 0.06, rk);
    shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(rr), -1.5708, 1.57, 0.06), 0.06, rk);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float a = 0.4 + fi * 0.46;
      vec2 dir = vec2(cos(a), sin(a));
      shine(strokeBlade(q, dir * 0.1, dir * out3(ti / 0.12) * (0.5 + 0.5 * hash(fi + 1.0)), 0.04), 0.04, rk);
    }
    shine(glintS(q, vec2(0.0, 0.25), 0.8, 0.05, 0.0), 0.05, exp(-pow(ti / 0.07, 2.0)));
  }
}
`;

export const QUAKE_RUN: DrawnShape = { id: 'quake', width: 1.6, height: 3.0, duration: 1.0, mode: 'span', body: QUAKE };
export const QUAKE_BREAK: DrawnShape = { id: 'quakeHit', width: 6.4, height: 4.8, duration: 1.0, mode: 'upright', lift: 1.0, body: QUAKE_HIT };
export const SKY_BANDS: DrawnShape = { id: 'redSky', width: 14, height: 7, duration: 1.5, mode: 'upright', lift: 0, body: RED_SKY };
export const RED_COLUMN: DrawnShape = { id: 'bloodFall', width: 3.4, height: 5.2, duration: 0.65, mode: 'upright', lift: 1.7, body: BLOOD_FALL };
