import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * The first boss skills, in the light style (OD-2026-12-08-A): Slam (cracks of light in the floor, teeth of light that shoot up
 * and sink, rings of dust, thrown rocks), Guard (a dome of light ribs and four slabs of steel light), Freeze (a lance of ice, then
 * crystals that grow on both sides of the victim and break across a slanted fracture).
 */
const SLAM = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.8, 0.4); gVif = vec3(1.0, 0.34, 0.04); gVif2 = vec3(0.95, 0.52, 0.15); gDeep = vec3(0.5, 0.08, 0.01);
  float ti = uT - 0.1;
  if (ti < 0.0) return;
  float g = p.y - uGround;
  vec2 f = vec2(p.x, g * 2.4);
  float spread = out3(ti / 0.16);
  float ck = (1.0 - smoothstep(0.5, 1.0, ti)) * 1.2;
  float cr = length(f) / (1.4 + 1.5 * spread);
  glowL(vec3(0.16, 0.04, 0.0), (1.0 - smoothstep(0.5, 1.0, cr)) * 1.5 * (1.0 - smoothstep(0.6, 1.1, ti)), 0.9);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = 0.3 + fi * 1.047;
    vec2 dir = vec2(cos(a), sin(a)), perp = vec2(-dir.y, dir.x);
    float len = (1.7 + 1.5 * hash(fi + 4.0)) * spread;
    vec2 b1 = dir * len * 0.55 + perp * 0.2 * (hash(fi + 7.0) - 0.5) * 2.0, b2 = dir * len;
    shine(strokeBlade(f, vec2(0.0), b1, 0.12), 0.12, ck * 1.5);
    shine(strokeBlade(f, b1, b2, 0.1), 0.1, ck * 1.5);
    if (i < 4) shine(strokeBlade(f, b1, b1 + perp * 0.7 * spread * (mod(fi, 2.0) - 0.5) * 2.0, 0.07), 0.07, ck);
  }
  float shock = 0.4 + 3.3 * out3(ti / 0.4);
  float sk = (1.0 - smoothstep(0.2, 0.6, ti)) * 1.4;
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(shock), 1.5708, 1.57, 0.1), 0.1, sk);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(shock), -1.5708, 1.57, 0.1), 0.1, sk);
  float up = out3(ti / 0.12) * (1.0 - smoothstep(0.2, 0.55, ti)) * (1.0 - 0.4 * uReduced);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = (fi - 2.5) * 0.62 + (hash(fi + 1.0) - 0.5) * 0.2;
    float h = (1.1 + 0.9 * hash(fi + 2.0)) * up;
    if (h > 0.05) {
      vec2 tip = vec2(x + (hash(fi + 3.0) - 0.5) * 0.25, h);
      shine(strokeLens(vec2(p.x, g), vec2(x, -0.05), tip, 0.17), 0.17, 1.3);
      shine(strokeLens(vec2(p.x, g), vec2(x + 0.07, 0.1), tip - vec2(0.02, 0.1), 0.05), 0.05, 1.0);
    }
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
      if (pos.y > -0.05) shine(strokeBlade(vec2(p.x, g), pos - normalize(vel) * 0.25, pos, 0.06), 0.06, 1.1 * (1.0 - ti / life));
    }
  }
  shine(glintS(vec2(p.x, g), vec2(0.0, 0.3), 1.8, 0.08, 0.0), 0.08, exp(-pow(ti / 0.08, 2.0)));
  burstL(vec2(p.x, g), vec2(0.0, 0.95), ti, 1.7, 1.0);
}
`;

const BULWARK = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.92, 0.96, 1.0); gVif = vec3(0.45, 0.65, 1.0); gVif2 = vec3(0.62, 0.8, 1.0); gDeep = vec3(0.1, 0.2, 0.5);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float grow = mix(out3((uT - 0.05) / 0.4), 1.0, uReduced);
  float fadeT = smoothstep(0.8, 1.25, uT);
  float k = clamp((1.0 - fadeT * 1.5 + (noise(q * 2.2 + 3.0) - 0.5) * 0.9) * 3.0, 0.0, 1.0);
  vec2 e = q / vec2(2.2, 2.2);
  float r = length(e);
  float inside = step(0.0, q.y) * (1.0 - smoothstep(0.96, 1.0, r));
  float built = step(angL(e) / 3.14159, grow);
  glowL(gVif, inside * built * (0.05 + 0.3 * smoothstep(0.5, 1.0, r)) * k * (0.8 + 0.4 * noise(q * 3.0 + uT * 2.0 * (1.0 - uReduced))), 0.12);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(2.2), 1.5708, 1.57, 0.07), 0.07, k * smoothstep(0.0, 0.2, uT));
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(2.2), -1.5708, 1.57, 0.07), 0.07, k * smoothstep(0.0, 0.2, uT));
  for (int i = 0; i < 5; i++) {
    float f = i == 0 ? 1.0 : (i == 1 ? 0.8 : (i == 2 ? 0.56 : (i == 3 ? 0.3 : 0.0)));
    float w = i == 0 ? 0.11 : 0.075;
    if (i == 4) shine(strokeLens(q, vec2(0.0, 0.0), vec2(0.0, 2.2 * grow), 0.075), 0.075, k);
    else shine(strokeArc(q, vec2(0.0), vec2(2.2 * f, 2.2), 0.0, 3.14159 * grow, w), w, k * (i == 0 ? 1.3 : 1.0));
  }
  for (int i = 0; i < 2; i++) {
    float h = 0.85 + float(i) * 0.75;
    shine(strokeBow(vec2(p.x, g - h), vec2(0.0), vec2(sqrt(4.84 - h * h), 0.42), -1.5708, 1.5708, 0.055), 0.055, k * smoothstep(0.1 + float(i) * 0.08, 0.3 + float(i) * 0.08, uT));
  }
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float x = (mod(fi, 2.0) < 1.0 ? -1.0 : 1.0) * (i < 2 ? 2.15 : 1.55);
    float tall = i < 2 ? 1.5 : 1.05;
    float rise = out3((uT - 0.02 - fi * 0.04) / 0.25);
    if (rise > 0.0) {
      shine(strokeLens(q, vec2(x, -0.05), vec2(x, 0.2 + tall * rise), 0.15), 0.15, k * 1.1);
      shine(glintS(q, vec2(x, 0.2 + tall * rise), 0.22 * rise, 0.015, 0.0), 0.015, k * rise);
    }
  }
  float rip = clamp((uT - 0.42) / 0.38, 0.0, 1.0);
  float rh = 0.3 + 1.75 * rip;
  shine(strokeBow(vec2(p.x, g - rh), vec2(0.0), vec2(sqrt(max(4.84 - rh * rh, 0.02)), 0.4), -1.5708, 1.5708, 0.09), 0.09, k * step(0.42, uT) * (1.0 - rip) * 1.6);
  shine(glintS(q, vec2(0.0, 2.25), 0.8, 0.05, 0.0), 0.05, exp(-pow((uT - 0.42) / 0.07, 2.0)) + exp(-pow((uT - 0.8) / 0.09, 2.0)) * 0.7);
}
`;

const LANCE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.85, 0.96, 1.0); gVif = vec3(0.1, 0.5, 1.0); gVif2 = vec3(0.4, 0.78, 1.0); gDeep = vec3(0.02, 0.1, 0.55);
  vec2 q = vec2(p.x + uLen * 0.5, p.y);
  float f = clamp(uT / 0.28, 0.0, 1.0);
  float tip = uLen * f;
  float k = 1.0 - smoothstep(0.3, 0.6, uT);
  if (tip > 0.1) {
    float tail = max(tip - 2.2, 0.0);
    float inTrail = step(tail, q.x) * step(q.x, tip);
    glowL(gVif, inTrail * exp(-q.y * q.y / 0.14) * smoothstep(tail, tip, q.x) * 0.55 * k, 0.3);
    shine(strokeLens(q, vec2(tail + 0.5, 0.0), vec2(tip, 0.0), 0.27), 0.27, k * 1.3);
    shine(strokeLens(q, vec2(tip - 1.3, 0.0), vec2(tip - 0.05, 0.0), 0.09), 0.09, k * 1.5);
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float bx = tip - 0.75 - fi * 0.6;
      shine(strokeLens(q, vec2(bx, 0.05), vec2(bx - 0.55, 0.36 + 0.12 * fi), 0.055), 0.055, k * 0.9);
      shine(strokeLens(q, vec2(bx, -0.05), vec2(bx - 0.55, -0.36 - 0.12 * fi), 0.055), 0.055, k * 0.9);
    }
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      vec2 c = vec2(tip - 1.0 - fi * 0.45, (hash(fi + 1.0) - 0.5) * 0.85);
      if (c.x > 0.0) shine(glintS(q, c, 0.16, 0.014, 0.0), 0.014, k * (0.5 + 0.5 * sin(uT * 18.0 + fi * 2.0)));
    }
  }
  float since = uT - 0.28;
  if (since > 0.0) {
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float a = (fi - 3.0) * 0.5 + (hash(fi + 1.0) - 0.5) * 0.2;
      float len = out3(since / 0.1) * (0.55 + 0.6 * hash(fi + 2.0));
      vec2 d = vec2(cos(a), sin(a));
      shine(strokeLens(q, vec2(uLen, 0.0) + d * 0.05, vec2(uLen, 0.0) + d * len, 0.09), 0.09, 1.0 - smoothstep(0.12, 0.4, since));
    }
    float rr = 0.15 + 0.7 * out3(since / 0.2);
    shine(strokeBow(q, vec2(uLen, 0.0), vec2(rr * 0.5, rr), 0.0, 3.0, 0.06), 0.06, 1.0 - smoothstep(0.05, 0.28, since));
    burstL(q, vec2(uLen, 0.0), since, 1.0, 1.0);
  }
}
`;

const FROST = /* glsl */ `${LIGHT}
void crystal(vec2 q, float x, float h, float lean, float delay, float k) {
  float grow = out3((uT - delay) / 0.22);
  if (grow <= 0.0) return;
  vec2 a = vec2(x, -0.05), b = vec2(x + lean * h, h * grow);
  shine(strokeLens(q, a, b, 0.24), 0.24, k * 1.2);
  shine(strokeLens(q, a + vec2(0.07, 0.15), b - vec2(0.02, 0.12), 0.075), 0.075, k * 1.4);
  shine(strokeLens(q, a + vec2(lean * 0.7 + 0.14, 0.1), b * 0.55 + vec2(0.1, 0.0), 0.06), 0.06, k * 0.7);
  shine(glintS(q, b, 0.22 * grow, 0.016, 0.0), 0.016, k * smoothstep(0.7, 1.0, grow));
}

void draw(vec2 p) {
  gHot = vec3(0.85, 0.96, 1.0); gVif = vec3(0.1, 0.5, 1.0); gVif2 = vec3(0.4, 0.78, 1.0); gDeep = vec3(0.02, 0.1, 0.55);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float k = 1.0 - smoothstep(0.62, 0.95, uT);
  float ring = out3((uT - 0.06) / 0.3);
  vec2 fe = vec2(p.x / 1.9, g * 2.6 / 1.9);
  glowL(gVif2, (1.0 - smoothstep(0.35, 1.0, length(fe))) * 0.55 * ring * k, 0.4);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(1.7 * ring), 1.5708, 1.57, 0.07), 0.07, k * 1.0);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(1.7 * ring), -1.5708, 1.57, 0.07), 0.07, k * 1.0);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a = fi * 0.785 + 0.3;
    vec2 dir = vec2(cos(a), sin(a));
    shine(strokeBlade(vec2(p.x, g * 2.6), dir * 0.2, dir * (0.7 + 1.0 * hash(fi + 3.0)) * ring, 0.035), 0.035, k * 0.85);
  }
  crystal(q, -0.95, 2.4, -0.2, 0.04, k);
  crystal(q, -0.55, 1.4, 0.12, 0.1, k);
  crystal(q, -1.4, 1.15, -0.34, 0.12, k);
  crystal(q, -1.85, 0.7, -0.4, 0.16, k);
  crystal(q, 0.95, 2.1, 0.2, 0.06, k);
  crystal(q, 0.55, 1.3, -0.12, 0.12, k);
  crystal(q, 1.4, 1.1, 0.34, 0.14, k);
  crystal(q, 1.85, 0.65, 0.4, 0.18, k);
  shine(strokeLens(q, vec2(-0.95, 2.0), vec2(0.95, 0.8), 0.045), 0.045, exp(-pow((uT - 0.42) / 0.06, 2.0)));
  float br = uT - 0.55;
  if (br > 0.0) {
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      float side = mod(fi, 2.0) < 1.0 ? -1.0 : 1.0;
      vec2 v0 = vec2(side * (0.8 + 1.4 * hash(fi + 1.0)), 1.4 + 1.2 * hash(fi + 2.0));
      vec2 pos = vec2(side * 1.0, 1.2 + hash(fi + 3.0)) + v0 * br - vec2(0.0, 4.5) * br * br;
      vec2 vel = v0 - vec2(0.0, 9.0) * br;
      shine(strokeLens(q, pos - normalize(vel) * 0.26, pos, 0.065), 0.065, 1.0 - br / 0.4);
    }
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 5.0) - 0.5) * 2.4, 0.4 + (uT - 0.1) * (0.8 + hash(fi + 6.0)) + hash(fi + 7.0));
    shine(glintS(q, c, 0.14, 0.01, 0.0), 0.01, k * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)) * step(c.y, 3.4));
  }
}
`;

export const BOSS_SLAM: DrawnShape = { id: 'slam', width: 7.4, height: 4.4, duration: 1.3, mode: 'upright', lift: 1.6, body: SLAM };
export const BOSS_BULWARK: DrawnShape = { id: 'bulwark', width: 5.6, height: 4.6, duration: 1.3, mode: 'upright', lift: 1.9, body: BULWARK };
export const ICE_LANCE: DrawnShape = { id: 'iceLance', width: 1.6, height: 1.6, duration: 0.72, mode: 'span', body: LANCE };
export const FROST_CRYSTALS: DrawnShape = { id: 'frost', width: 3.4, height: 4.2, duration: 1.0, mode: 'upright', lift: 1.7, body: FROST };
