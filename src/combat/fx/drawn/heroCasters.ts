import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Non-ultimate skills of the casters and supports (Necromancer, White Mage, Red Mage, Enchanter), drawn in the light style
 * (OD-2026-12-08-A): Dark Bolt, Salvation, Purify, Sanctuary, Arcane Blade, Rune Step, Scarlet Circle, Vigor Rune and
 * Binding Seal. Every shape that draws on the floor has a plane with room below the ground: the room is half the plane's
 * height minus its lift, and it must hold the floor ellipse (radius / 2.6) with its stroke.
 */

/** Small helpers shared by the shapes of this file: a floor ring, and a rune (a diamond with a bar through it) as one stroke. */
const CASTER_UTIL = /* glsl */ `${LIGHT}
void ringF(vec2 f, float r, float w, float k) {
  shine(strokeBow(f, vec2(0.0), vec2(r), 1.5708, 1.62, w), w, k);
  shine(strokeBow(f, vec2(0.0), vec2(r), -1.5708, 1.62, w), w, k);
}
vec3 runeStroke(vec2 q, vec2 c, float s, float a, float w) {
  vec2 d = rotL(q - c, a);
  vec3 b = strokeLens(d, vec2(0.0, s), vec2(s * 0.62, 0.0), w);
  vec3 t = strokeLens(d, vec2(s * 0.62, 0.0), vec2(0.0, -s), w);
  if (t.x < b.x) b = t;
  t = strokeLens(d, vec2(0.0, -s), vec2(-s * 0.62, 0.0), w);
  if (t.x < b.x) b = t;
  t = strokeLens(d, vec2(-s * 0.62, 0.0), vec2(0.0, s), w);
  if (t.x < b.x) b = t;
  t = strokeLens(d, vec2(0.0, s * 0.55), vec2(0.0, -s * 0.55), w * 0.8);
  if (t.x < b.x) b = t;
  return b;
}
`;

// ------------------------------------------------------------------ Necromancer: Dark Bolt

/** A lance of the grave in flight: black heart, cold teal rim, ragged wisps behind it. It lands exactly at 0.2 s of its own time. */
const NECRO_LANCE = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(0.85, 1.0, 0.9); gVif = vec3(0.1, 0.95, 0.5); gVif2 = vec3(0.45, 1.0, 0.7); gDeep = vec3(0.0, 0.3, 0.15);
  float x = p.x + uLen * 0.5;
  float f = clamp(uT / 0.2, 0.0, 1.0);
  float head = uLen * (0.5 * f + 0.5 * f * f * (3.0 - 2.0 * f));
  float k = 1.0 - smoothstep(0.2, 0.4, uT);
  vec2 q = vec2(x, p.y);
  float tail = max(head - 2.6, 0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float off = (fi - 1.5) * 0.17;
    float wob = sin(x * 7.0 - uT * 26.0 * (1.0 - 0.8 * uReduced) + fi * 2.1) * 0.06;
    shine(strokeBlade(q, vec2(max(head - 3.4, 0.0), off * 0.3 + wob), vec2(head - 0.2, off + wob), 0.05), 0.05, 0.9 * k);
  }
  shine(strokeBlade(q, vec2(tail, 0.0), vec2(head, 0.0), 0.2), 0.2, 1.7 * k);
  vec3 core = strokeBlade(q, vec2(tail + 0.4, 0.0), vec2(head - 0.08, 0.0), 0.095);
  glowL(vec3(0.0, 0.02, 0.05), (1.0 - smoothstep(-0.01, 0.03, core.x)) * 1.3 * k * step(0.15, head), 0.97);
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? -1.0 : 1.0;
    shine(strokeLens(q, vec2(head - 0.15, sg * 0.04), vec2(head - 0.6, sg * 0.34), 0.05), 0.05, k * 1.1 * step(0.15, head));
  }
  shine(glintS(q, vec2(head + 0.02, 0.0), 0.34, 0.03, uT * 8.0 * (1.0 - uReduced)), 0.03, k * step(0.05, head));
}
`;

/** The bolt's end: spikes of night burst out of the floor under the target, rimmed in teal, with a white-hot burst at the chest. */
const NECRO_SPIKES = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(0.85, 1.0, 0.9); gVif = vec3(0.1, 0.95, 0.5); gVif2 = vec3(0.45, 1.0, 0.7); gDeep = vec3(0.0, 0.3, 0.15);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.45, 0.85, uT);
  float spread = out3(uT / 0.15);
  glowL(vec3(0.0, 0.02, 0.04), (1.0 - smoothstep(0.2, 1.0, length(f) / (0.4 + 0.9 * spread))) * 0.9 * (1.0 - smoothstep(0.5, 0.9, uT)), 0.9);
  ringF(f, 0.3 + 1.0 * out3(uT / 0.22), 0.07, (1.0 - smoothstep(0.1, 0.4, uT)) * 1.2);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float d = abs(fi - 3.0);
    float x = (fi - 3.0) * 0.3 + (hash(fi + 1.0) - 0.5) * 0.12;
    float hgt = (2.3 - d * 0.42) * (0.8 + 0.3 * hash(fi + 2.0));
    float grow = out3((uT - 0.015 * d) / 0.1);
    vec2 base = vec2(x, -0.05), tip = vec2(x * 1.45, hgt * grow);
    float w = 0.15 - 0.012 * d;
    shine(strokeBlade(q, tip, base, w * 1.15), w * 1.15, k * 1.6);
    vec3 core = strokeBlade(q, tip - vec2(0.0, 0.1), base + vec2(0.0, 0.1), w * 0.55);
    glowL(vec3(0.0, 0.02, 0.05), (1.0 - smoothstep(-0.015, 0.02, core.x)) * 1.2 * k * step(0.2, grow), 0.97);
  }
  vec2 chest = vec2(0.0, 1.1);
  burstL(q, chest, uT, 1.1, 0.85);
  shine(glintS(q, chest, 1.0, 0.05, 0.0), 0.05, exp(-pow(uT / 0.07, 2.0)));
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 1.5, mod(uT * (0.8 + hash(fi + 4.0)) + hash(fi + 5.0), 1.0) * 2.4);
    shine(glintS(q, c, 0.13, 0.012, 0.0), 0.012, k * step(0.1, uT) * (0.5 + 0.5 * sin(uT * 16.0 + fi * 2.0)));
  }
}
`;

// ------------------------------------------------------------------ White Mage: Salvation, Purify, Sanctuary

/** A mercy from above: a shaft of mint light falls on the ally and pools at its feet, golden haloes slide down round the body, motes rise. */
const SALVATION = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.98, 0.8); gVif = vec3(0.25, 0.95, 0.35); gVif2 = vec3(1.0, 0.85, 0.3); gDeep = vec3(0.04, 0.4, 0.1);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.75, 1.15, uT);
  float fall = out3(uT / 0.28);
  float top = 5.0;
  float pulse = 0.85 + 0.15 * sin(uT * 14.0 * (1.0 - uReduced));
  shine(strokeBlade(q, vec2(0.0, top), vec2(0.0, mix(top, 0.0, fall)), 0.3), 0.3, k * 1.7 * pulse);
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? -1.0 : 1.0;
    shine(strokeBlade(q, vec2(sg * 0.62, top), vec2(sg * 0.52, mix(top, 0.0, out3((uT - 0.04) / 0.3))), 0.14), 0.14, k * 1.4 * pulse);
  }
  glowL(gVif, (1.0 - smoothstep(0.25, 1.0, length(f) / 1.35)) * 0.45 * fall * k, 0.4);
  ringF(f, 0.5 + 0.9 * out3((uT - 0.22) / 0.3), 0.06, (1.0 - smoothstep(0.3, 0.6, uT)) * step(0.22, uT) * 1.2);
  gVif = vec3(1.0, 0.78, 0.15);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float t = (uT - 0.04 - 0.09 * fi) / 0.5;
    float h = mix(3.5, 0.15, out3(t));
    float kk = k * step(0.0, t) * smoothstep(0.0, 0.5, h) * 1.6;
    ringF(vec2(p.x, (g - h) * 3.0), 0.85 - 0.08 * fi, 0.085, kk);
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float y = 4.2 - mod((uT - 0.02) * (2.4 + hash(fi + 1.0)) + hash(fi + 2.0), 1.0) * 4.0;
    float x = (hash(fi + 3.0) - 0.5) * 1.3 + 0.12 * sin(y * 3.0 + fi);
    shine(strokeLens(q, vec2(x, y + 0.18), vec2(x + 0.06, y - 0.18), 0.07), 0.07, k * step(0.0, uT - 0.02) * smoothstep(0.0, 0.4, y) * 1.3);
  }
  gVif = vec3(0.25, 0.95, 0.35);
  vec2 chest = vec2(0.0, 1.1);
  float bloom = exp(-pow((uT - 0.3) / 0.12, 2.0));
  glowL(gHot, exp(-dot(q - chest, q - chest) / 0.5) * bloom * 0.8, 0.3);
  shine(glintS(q, chest, 0.9, 0.04, 0.0), 0.04, exp(-pow((uT - 0.3) / 0.06, 2.0)));
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float rise = (uT - 0.2) * (1.2 + hash(fi + 1.0)) + hash(fi + 2.0) * 0.3;
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 1.5, 0.2 + rise * 1.6);
    float tw = 0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0);
    shine(glintS(q, c, 0.14, 0.012, 0.0), 0.012, k * tw * step(0.0, rise) * step(c.y, 3.2));
  }
}
`;

/** The sickness is drawn out of the body as dark wisps, a clean white wash then climbs from the feet over the head, and green settles. */
const PURIFY = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.7, 1.05, uT);
  gHot = vec3(0.8, 0.55, 0.95); gVif = vec3(0.45, 0.08, 0.7); gVif2 = vec3(0.5, 0.2, 0.7); gDeep = vec3(0.12, 0.0, 0.25);
  float kd = 1.0 - smoothstep(0.2, 0.45, uT);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float sg = mod(fi, 2.0) < 0.5 ? -1.0 : 1.0;
    vec2 s0 = vec2(sg * 0.2, 0.4 + 0.27 * fi);
    float go = out3((uT - 0.02 * fi) / 0.3);
    vec2 e0 = s0 + vec2(sg * (0.9 + 0.3 * hash(fi + 1.0)), 0.7 + 0.4 * hash(fi + 2.0)) * go;
    vec2 m0 = mix(s0, e0, 0.5) + vec2(0.0, 0.22 * sg * sin(uT * 12.0 + fi));
    vec3 s = strokeBlade(q, s0, m0, 0.13);
    vec3 s2 = strokeBlade(q, m0, e0, 0.13);
    shine(s, 0.13, kd * 1.5);
    shine(s2, 0.13, kd * 1.5);
    vec3 core = s2.x < s.x ? strokeBlade(q, m0, e0, 0.06) : strokeBlade(q, s0 + (m0 - s0) * 0.2, m0, 0.06);
    glowL(vec3(0.02, 0.0, 0.04), (1.0 - smoothstep(-0.01, 0.025, core.x)) * kd * 1.2, 0.95);
  }
  gHot = vec3(0.9, 1.0, 1.0); gVif = vec3(0.15, 0.8, 1.0); gVif2 = vec3(0.5, 1.0, 1.0); gDeep = vec3(0.0, 0.25, 0.6);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float t = (uT - 0.18 - 0.07 * fi) / 0.38;
    float h = mix(-0.1, 2.9, out3(t));
    float kk = k * step(0.0, t) * (1.0 - smoothstep(2.0, 3.0, h)) * 1.8;
    ringF(vec2(p.x, (g - h) * 3.4), 1.05 - 0.07 * fi, 0.11, kk);
  }
  ringF(f, 0.4 + 0.65 * out3((uT - 0.15) / 0.3), 0.07, k * step(0.15, uT) * 1.3);
  gVif = vec3(0.25, 1.0, 0.45); gDeep = vec3(0.04, 0.35, 0.12);
  vec2 chest = vec2(0.0, 1.1);
  float bloom = exp(-pow((uT - 0.4) / 0.14, 2.0));
  glowL(gVif, exp(-dot(q - chest, q - chest) / 0.6) * bloom * 0.7, 0.3);
  shine(glintS(q, chest, 0.8, 0.04, 0.0), 0.04, exp(-pow((uT - 0.34) / 0.06, 2.0)));
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float rise = (uT - 0.3) * (1.1 + hash(fi + 1.0)) + hash(fi + 2.0) * 0.3;
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 1.4, 0.2 + rise * 1.5);
    shine(glintS(q, c, 0.13, 0.012, 0.0), 0.012, k * step(0.0, rise) * step(c.y, 3.0) * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)));
  }
}
`;

/** The sanctuary's seal, centred on the zone: two turning rings and eight marks on the floor, a wall of green light rising from the rim. */
const SANCTUARY_SEAL = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(0.92, 1.0, 0.7); gVif = vec3(0.12, 0.95, 0.25); gVif2 = vec3(0.75, 1.0, 0.45); gDeep = vec3(0.0, 0.35, 0.08);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.3);
  float k = 1.0 - smoothstep(1.0, 1.4, uT);
  float spin = uT * 0.9 * (1.0 - 0.8 * uReduced);
  float R = 2.15;
  glowL(gVif, (1.0 - smoothstep(0.3, 1.0, length(f) / (R * open))) * 0.3 * k, 0.3);
  glowL(vec3(0.0, 0.12, 0.02), (1.0 - smoothstep(0.3, 1.0, length(f) / (R * open))) * 0.45 * k, 0.7);
  ringF(f, R * open, 0.1, k * 1.6);
  ringF(f, R * 0.68 * open, 0.07, k * 1.3);
  for (int i = 0; i < 8; i++) {
    float a = spin + float(i) * 0.7854;
    vec2 d = vec2(cos(a), sin(a));
    shine(strokeLens(f, d * R * 0.72 * open, d * R * 0.97 * open, 0.07), 0.07, k * 1.3);
  }
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float a = fi * 0.5236 + 0.3 * hash(fi);
    vec2 base = vec2(cos(a) * R, sin(a) * R / 2.6);
    float hgt = (1.1 + 0.9 * hash(fi + 5.0)) * out3((uT - 0.08 - 0.012 * fi) / 0.4);
    vec2 tip = base + vec2(0.1 * sin(fi + uT * 3.0 * (1.0 - uReduced)), hgt);
    shine(strokeBlade(q, tip, base, 0.14), 0.14, k * 1.5 * step(0.01, hgt));
  }
  float age = uT - 0.34;
  ringF(f, R * (0.9 + 0.3 * out3(age / 0.3)), 0.08, (1.0 - smoothstep(0.1, 0.4, age)) * step(0.0, age) * 1.6);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float rise = (uT - 0.2) * (1.0 + hash(fi + 1.0)) + hash(fi + 2.0) * 0.3;
    vec2 base = vec2((hash(fi + 3.0) - 0.5) * 3.2, (hash(fi + 4.0) - 0.5) * 1.1);
    vec2 c = vec2(base.x, base.y + rise * 1.4);
    shine(glintS(q, c, 0.13, 0.012, 0.0), 0.012, k * step(0.0, rise) * step(rise, 2.0) * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)));
  }
}
`;

/** One cell of the sanctuary: a lotus of five blades of light opens from the floor, a stem and motes rise from its heart. */
const SANCTUARY_LOTUS = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(0.92, 1.0, 0.7); gVif = vec3(0.12, 0.95, 0.25); gVif2 = vec3(0.75, 1.0, 0.45); gDeep = vec3(0.0, 0.35, 0.08);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.7, 1.05, uT);
  float grow = out3(uT / 0.3);
  ringF(f, 0.65 * out3(uT / 0.2), 0.04, k * 0.9);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float a = 1.5708 + (fi - 2.0) * 0.46;
    float len = (0.9 - 0.14 * abs(fi - 2.0)) * grow;
    shine(strokeBlade(q, vec2(cos(a), sin(a)) * len + vec2(0.0, 0.05), vec2(0.0, 0.02), 0.12), 0.12, k * 1.6);
  }
  shine(strokeBlade(q, vec2(0.0, 1.6 * out3((uT - 0.05) / 0.4)), vec2(0.0, 0.1), 0.06), 0.06, k * 1.4);
  shine(glintS(q, vec2(0.0, 0.5), 0.45, 0.025, 0.0), 0.025, exp(-pow((uT - 0.2) / 0.08, 2.0)));
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 0.9, 0.4 + mod(uT * 0.9 + hash(fi + 1.0), 1.0) * 1.5);
    shine(glintS(q, c, 0.1, 0.01, 0.0), 0.01, k * step(0.15, uT) * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)));
  }
}
`;

// ------------------------------------------------------------------ Red Mage: Arcane Blade, Rune Step, Scarlet Circle

/** A fast cut: the head races from a to b, the tail follows slowly, so the stroke is long, then shortens. */
const CUT_FN = /* glsl */ `
void cutL(vec2 p, vec2 a, vec2 b, float t0, float spd, float w, float k) {
  float t = uT - t0;
  if (t < 0.0) return;
  vec2 head = mix(a, b, out3(t / spd));
  vec2 tail = mix(a, b, out3((t - 0.08) / 0.4));
  shine(strokeBlade(p, tail, head, w), w, k);
}
`;

/** Two crossed rapier cuts, scarlet then arcane, meeting on the chest; a rune flashes where they cross. +x is the way of the blow. */
const ARCANE_CROSS = /* glsl */ `${CASTER_UTIL}${CUT_FN}
void draw(vec2 p) {
  float k = 1.0 - smoothstep(0.3, 0.55, uT);
  gHot = vec3(1.0, 0.7, 0.6); gVif = vec3(1.0, 0.05, 0.12); gVif2 = vec3(1.0, 0.4, 0.3); gDeep = vec3(0.45, 0.0, 0.04);
  cutL(p, vec2(-1.6, 1.3), vec2(1.5, -1.2), 0.0, 0.07, 0.26, k * 1.6);
  cutL(p, vec2(-1.4, 1.55), vec2(1.1, -0.75), 0.012, 0.09, 0.1, k * 1.1);
  gHot = vec3(0.88, 0.95, 1.0); gVif = vec3(0.5, 0.42, 1.0); gVif2 = vec3(0.7, 0.6, 1.0); gDeep = vec3(0.1, 0.05, 0.5);
  cutL(p, vec2(1.6, 1.3), vec2(-1.5, -1.2), 0.06, 0.07, 0.26, k * 1.6);
  cutL(p, vec2(1.4, 1.55), vec2(-1.1, -0.75), 0.072, 0.09, 0.1, k * 1.1);
  gHot = vec3(1.0, 0.92, 0.95); gVif = vec3(0.95, 0.3, 0.65); gVif2 = vec3(0.9, 0.5, 0.8); gDeep = vec3(0.35, 0.05, 0.3);
  float ti = uT - 0.1;
  burstL(p, vec2(0.0), ti, 1.4, 1.0);
  if (ti > 0.0) {
    shine(glintS(p, vec2(0.0), 1.3, 0.06, 0.0), 0.06, exp(-pow(ti / 0.07, 2.0)));
    shine(runeStroke(p, vec2(0.0), 0.5, ti * 4.0 * (1.0 - uReduced), 0.035), 0.035, (1.0 - smoothstep(0.1, 0.38, ti)) * 1.3);
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float life = 0.22 + 0.15 * hash(fi + 1.0);
    if (ti > 0.0 && ti < life) {
      float a = (fi < 3.0 ? -0.65 : 2.5) + (hash(fi + 2.0) - 0.5) * 0.7;
      vec2 dir = vec2(cos(a), sin(a));
      vec2 pos = dir * (0.3 + 2.8 * ti * (0.7 + hash(fi + 3.0)));
      shine(strokeBlade(p, pos - dir * 0.3, pos, 0.025), 0.025, 1.2 * (1.0 - ti / life));
    }
  }
}
`;

/** The rune step: scarlet and violet glyphs wind round the caster in a double helix over a turning rune ring, then fly apart in sparks. */
const RUNE_STEP = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.75, 0.7); gVif = vec3(1.0, 0.05, 0.15); gVif2 = vec3(0.7, 0.4, 1.0); gDeep = vec3(0.5, 0.0, 0.08);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.7, 0.95, uT);
  float rise = out3(uT / 0.5);
  float spin = uT * 7.0 * (1.0 - 0.7 * uReduced);
  float rr = 1.05 * out3(uT / 0.2);
  glowL(gDeep, (1.0 - smoothstep(0.2, 1.0, length(f) / max(rr, 0.01))) * 0.9 * k, 0.85);
  ringF(f, rr, 0.09, k * 1.6);
  for (int i = 0; i < 6; i++) {
    float a = spin * 0.3 + float(i) * 1.0472;
    vec2 d = vec2(cos(a), sin(a));
    shine(strokeLens(f, d * rr * 0.78, d * rr * 1.16, 0.07), 0.07, k * 1.4);
  }
  for (int s = 0; s < 2; s++) {
    gVif = s == 0 ? vec3(1.0, 0.05, 0.15) : vec3(0.5, 0.3, 1.0);
    for (int i = 0; i < 12; i++) {
      float u0 = float(i) / 12.0, u1 = u0 + 0.065;
      float ph0 = u0 * 7.0 + spin + float(s) * 3.14159, ph1 = u1 * 7.0 + spin + float(s) * 3.14159;
      vec2 a = vec2(0.95 * sin(ph0), 0.1 + u0 * 3.0), b = vec2(0.95 * sin(ph1), 0.1 + u1 * 3.0);
      float depth = 0.5 + 0.5 * cos(ph0);
      float on = step(u0 * 3.0, rise * 3.2) * (0.4 + 0.6 * depth) * (1.0 - smoothstep(0.45, 0.65, uT));
      shine(strokeLens(q, a, b, 0.11), 0.11, on * 1.7);
    }
  }
  gVif = vec3(1.0, 0.05, 0.15);
  float fl = exp(-pow((uT - 0.5) / 0.1, 2.0));
  glowL(gHot, exp(-dot(q - vec2(0.0, 1.3), q - vec2(0.0, 1.3)) / 0.5) * fl * 0.6, 0.3);
  burstL(q, vec2(0.0, 1.3), uT - 0.5, 1.0, 0.75);
}
`;

/** The scarlet circle's seal on the zone: a pentagram turning in two rings, tongues of scarlet light rising from the rim as it lands. */
const SCARLET_SEAL = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.5, 0.4); gVif = vec3(0.95, 0.03, 0.1); gVif2 = vec3(1.0, 0.35, 0.3); gDeep = vec3(0.45, 0.0, 0.04);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.3);
  float k = 1.0 - smoothstep(0.85, 1.15, uT);
  float spin = uT * 1.5 * (1.0 - 0.8 * uReduced) + 1.5708;
  float R = 2.05;
  glowL(vec3(0.18, 0.0, 0.03), (1.0 - smoothstep(0.3, 1.0, length(f) / (R * open))) * 0.8 * k, 0.85);
  ringF(f, R * open, 0.115, k * 1.7);
  ringF(f, R * 0.84 * open, 0.07, k * 1.3);
  for (int j = 0; j < 5; j++) {
    float a0 = spin + float(j) * 1.2566, a1 = spin + float(mod(float(j + 2), 5.0)) * 1.2566;
    shine(strokeLens(f, vec2(cos(a0), sin(a0)) * R * 0.84 * open, vec2(cos(a1), sin(a1)) * R * 0.84 * open, 0.09), 0.09, k * 1.6);
  }
  float up = smoothstep(0.26, 0.4, uT);
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float a = fi * 0.5236 + 0.3 * hash(fi);
    vec2 base = vec2(cos(a) * R, sin(a) * R / 2.6);
    float hgt = (0.8 + 0.8 * hash(fi + 5.0)) * out3((uT - 0.28 - 0.01 * fi) / 0.2);
    vec2 tip = base + vec2(0.1 * sin(fi * 2.0 + uT * 9.0 * (1.0 - uReduced)), hgt);
    shine(strokeBlade(q, tip, base, 0.17), 0.17, k * up * 1.6 * step(0.01, hgt));
  }
  float age = uT - 0.36;
  ringF(f, R * (0.9 + 0.3 * out3(age / 0.3)), 0.09, (1.0 - smoothstep(0.1, 0.4, age)) * step(0.0, age) * 1.7);
}
`;

/** One foe inside the scarlet circle: spears of scarlet light rise round it and close inward, a bright core burns in its chest. */
const SCARLET_BURN = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.55, 0.42); gVif = vec3(0.95, 0.03, 0.1); gVif2 = vec3(1.0, 0.35, 0.3); gDeep = vec3(0.45, 0.0, 0.04);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.5, 0.85, uT);
  float grow = out3(uT / 0.14);
  ringF(f, 0.9 * out3(uT / 0.15), 0.06, (1.0 - smoothstep(0.15, 0.4, uT)) * 1.2);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float a = fi * 0.8976 + 0.3;
    vec2 base = vec2(cos(a) * 0.85, sin(a) * 0.85 / 2.6);
    vec2 tip = vec2(base.x * 0.35, (1.7 + 1.0 * hash(fi + 1.0)) * grow);
    shine(strokeBlade(q, tip, base, 0.16), 0.16, k * 1.7);
  }
  shine(strokeLens(q, vec2(0.0, 0.0), vec2(0.0, 3.1 * grow), 0.26), 0.26, k * 1.3 * (1.0 - smoothstep(0.2, 0.45, uT)));
  vec2 chest = vec2(0.0, 1.1);
  float ti = uT - 0.04;
  burstL(q, chest, ti, 1.3, 1.0);
  float heart = exp(-pow((uT - 0.12) / 0.14, 2.0));
  glowL(gHot, exp(-dot(q - chest, q - chest) / 0.45) * heart * 0.9, 0.3);
  if (ti > 0.0) shine(glintS(q, chest, 1.1, 0.05, 0.0), 0.05, exp(-pow(ti / 0.07, 2.0)));
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 1.3, mod(uT * (0.9 + hash(fi + 1.0)) + hash(fi + 2.0), 1.0) * 2.6);
    shine(glintS(q, c, 0.12, 0.012, 0.0), 0.012, k * step(0.08, uT) * (0.5 + 0.5 * sin(uT * 16.0 + fi * 2.0)));
  }
}
`;

// ------------------------------------------------------------------ Enchanter: Vigor Rune, Binding Seal

/** A rune of vigour in flight, in an arc from the caster to the ally: a spinning diamond glyph with a ribbon of violet and gold behind it. It lands at 0.3 s of its own time. */
const VIGOR_FLIGHT = /* glsl */ `${CASTER_UTIL}
vec2 vigorPath(float s) { return vec2(uLen * (0.5 * s + 0.5 * s * s * (3.0 - 2.0 * s)), 0.6 * sin(3.14159 * s)); }
void draw(vec2 p) {
  gHot = vec3(1.0, 0.8, 0.4); gVif = vec3(0.4, 0.15, 1.0); gVif2 = vec3(1.0, 0.6, 0.1); gDeep = vec3(0.1, 0.0, 0.55);
  float x = p.x + uLen * 0.5;
  vec2 q = vec2(x, p.y);
  float f = clamp(uT / 0.3, 0.0, 1.0);
  float k = 1.0 - smoothstep(0.3, 0.45, uT);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float s1 = f - 0.06 * fi, s0 = f - 0.06 * (fi + 1.0);
    if (s0 < 0.0) continue;
    shine(strokeLens(q, vigorPath(s0), vigorPath(s1), 0.17 * (1.0 - fi * 0.1)), 0.17, k * 1.7 * (1.0 - fi * 0.1));
  }
  vec2 h = vigorPath(f);
  glowL(vec3(0.03, 0.0, 0.2), (1.0 - smoothstep(0.1, 0.34, length(q - h))) * 1.2 * k * step(0.01, uT), 0.95);
  gVif = vec3(1.0, 0.6, 0.1);
  shine(runeStroke(q, h, 0.32, uT * 10.0 * (1.0 - uReduced), 0.06), 0.06, k * 1.1 * step(0.01, uT));
  glowL(gVif, exp(-dot(q - h, q - h) / 0.18) * 0.7 * k, 0.4);
}
`;

/** The rune settles on the ally: three runes orbit its body at three heights, chevrons of gold climb from the floor, a violet ring pulses underfoot. */
const VIGOR_RUNES = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.8, 0.4); gVif = vec3(0.4, 0.15, 1.0); gVif2 = vec3(1.0, 0.6, 0.1); gDeep = vec3(0.1, 0.0, 0.55);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.65, 0.98, uT);
  float open = out3(uT / 0.2);
  ringF(f, 1.0 * open, 0.09, k * 1.7);
  glowL(vec3(0.05, 0.0, 0.25), (1.0 - smoothstep(0.3, 1.0, length(f) / max(open, 0.01))) * 0.6 * k, 0.8);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float ph = uT * 6.5 * (1.0 - 0.7 * uReduced) + fi * 2.094;
    float h = 0.55 + 0.6 * fi + 0.12 * sin(ph);
    vec2 c = vec2(0.85 * sin(ph), h);
    float depth = 0.5 + 0.5 * cos(ph);
    glowL(vec3(0.03, 0.0, 0.2), (1.0 - smoothstep(0.1, 0.3, length(q - c))) * 1.1 * k * step(0.04, uT) * (0.4 + 0.6 * depth), 0.95);
    gVif = vec3(1.0, 0.6, 0.1);
    shine(runeStroke(q, c, 0.27 + 0.06 * depth, ph * 1.5, 0.055), 0.055, k * (0.6 + 0.8 * depth) * 1.1 * step(0.04, uT));
    gVif = vec3(0.4, 0.15, 1.0);
    shine(strokeBow(vec2(q.x, (q.y - h) * 3.0), vec2(0.0), vec2(0.85), 1.5708, 1.2, 0.05), 0.05, k * 1.0);
  }
  gVif = vec3(1.0, 0.6, 0.1);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float y = mod((uT - 0.06) * 2.3 + fi * 0.33, 1.0) * 3.0;
    float on = step(0.0, uT - 0.06) * k * smoothstep(0.0, 0.3, y) * (1.0 - smoothstep(2.0, 3.0, y));
    glowL(vec3(0.04, 0.0, 0.22), (1.0 - smoothstep(0.15, 0.55, length(q - vec2(0.0, y)))) * 0.9 * on, 0.9);
    shine(strokeLens(q, vec2(0.0, y + 0.22), vec2(-0.55, y - 0.1), 0.09), 0.09, on * 1.1);
    shine(strokeLens(q, vec2(0.0, y + 0.22), vec2(0.55, y - 0.1), 0.09), 0.09, on * 1.1);
  }
  gVif = vec3(0.4, 0.15, 1.0);
  vec2 chest = vec2(0.0, 1.1);
  float pulse = exp(-pow((uT - 0.05) / 0.09, 2.0));
  glowL(gHot, exp(-dot(q - chest, q - chest) / 0.4) * pulse * 0.4, 0.3);
  burstL(q, chest, uT - 0.03, 0.9, 0.5);
}
`;

/** The binding seal on the zone: a turning eight-pointed star in two rings, a ring of chain links round its rim that closes in as it locks. */
const BINDING_SEAL = /* glsl */ `${CASTER_UTIL}
void draw(vec2 p) {
  gHot = vec3(0.8, 0.85, 1.0); gVif = vec3(0.22, 0.15, 1.0); gVif2 = vec3(0.5, 0.45, 1.0); gDeep = vec3(0.03, 0.0, 0.5);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.3);
  float k = 1.0 - smoothstep(0.95, 1.3, uT);
  float lock_ = out3((uT - 0.3) / 0.15);
  float spin = -uT * 1.3 * (1.0 - 0.8 * uReduced);
  float R = 2.05;
  float Rc = R * mix(1.0, 0.94, lock_);
  glowL(vec3(0.04, 0.0, 0.22), (1.0 - smoothstep(0.3, 1.0, length(f) / (R * open))) * 0.75 * k, 0.85);
  ringF(f, Rc * open, 0.1, k * 1.7);
  ringF(f, R * 0.66 * open, 0.065, k * 1.3);
  for (int s = 0; s < 2; s++) {
    for (int j = 0; j < 4; j++) {
      float a0 = spin + float(s) * 0.7854 + float(j) * 1.5708, a1 = a0 + 1.5708;
      shine(strokeLens(f, vec2(cos(a0), sin(a0)) * R * 0.66 * open, vec2(cos(a1), sin(a1)) * R * 0.66 * open, 0.07), 0.07, k * 1.4);
    }
  }
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 0.3927 - spin * 0.6;
    vec2 pos = vec2(cos(a), sin(a)) * Rc * 1.12 * open;
    vec2 tang = normalize(vec2(-sin(a), cos(a)));
    float along = mod(float(i), 2.0) < 0.5 ? 0.17 : 0.09;
    shine(strokeLens(f, pos - tang * along, pos + tang * along, 0.065), 0.065, k * lock_ * 1.6);
  }
  float age = uT - 0.34;
  ringF(f, R * (0.95 + 0.25 * out3(age / 0.3)), 0.08, (1.0 - smoothstep(0.1, 0.4, age)) * step(0.0, age) * 1.5);
}
`;

/** A chain link along a vertical chain: alternate links face and edge on. Returns the stroke distance of the closest link outline. */
const CHAIN_FN = /* glsl */ `
vec3 chainS(vec2 p, float x0, float y0, float y1) {
  float y = p.y - y0;
  if (y < 0.0 || p.y > y1 || abs(p.x - x0) > 0.3) return vec3(10.0, 0.0, 0.0);
  float cell = floor(y / 0.3);
  float fy = (fract(y / 0.3) - 0.5) * 0.3;
  vec2 ax = mod(cell, 2.0) < 0.5 ? vec2(0.1, 0.18) : vec2(0.035, 0.18);
  float d = (length(vec2(p.x - x0, fy) / ax) - 1.0) * min(ax.x, ax.y);
  return vec3(abs(d) - 0.03, 0.8 - 0.3 * (p.y - y0) / max(y1 - y0, 0.1), 0.0);
}
`;

/** One foe in the binding seal: a cage of five hanging chains closes round it, a rune lock turns on its chest, a ring tightens at its feet. */
const BINDING_LOCK = /* glsl */ `${CASTER_UTIL}${CHAIN_FN}
void draw(vec2 p) {
  gHot = vec3(0.8, 0.85, 1.0); gVif = vec3(0.22, 0.15, 1.0); gVif2 = vec3(0.5, 0.45, 1.0); gDeep = vec3(0.03, 0.0, 0.5);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.55, 0.9, uT);
  float drop = out3(uT / 0.16);
  float close = out3(uT / 0.24);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float x0 = (fi - 2.0) * mix(0.62, 0.3, close);
    float yTop = mix(3.5, 3.0, close);
    float yBot = yTop - 3.0 * drop - 0.0;
    shine(chainS(q, x0, max(yBot, 0.0), yTop), 0.06, k * 1.8 * step(0.0, uT));
  }
  ringF(f, mix(1.4, 0.7, close), 0.085, k * 1.6);
  vec2 chest = vec2(0.0, 1.1);
  float ti = uT - 0.16;
  glowL(vec3(0.03, 0.0, 0.25), (1.0 - smoothstep(0.2, 0.5, length(q - chest))) * 1.0 * k * smoothstep(0.1, 0.18, uT), 0.95);
  shine(runeStroke(q, chest, 0.42, uT * 3.0 * (1.0 - uReduced), 0.065), 0.065, k * smoothstep(0.1, 0.18, uT) * 1.9);
  ringF(vec2(q.x, (q.y - chest.y) * 3.0), 0.5, 0.04, k * smoothstep(0.1, 0.18, uT));
  burstL(q, chest, ti, 1.2, 1.0);
  if (ti > 0.0) shine(glintS(q, chest, 1.0, 0.05, 0.0), 0.05, exp(-pow(ti / 0.07, 2.0)));
}
`;

export const HERO_CASTER_SHAPES: readonly DrawnShape[] = [
  { id: 'necroLance', width: 1.6, height: 1.6, duration: 0.5, mode: 'span', body: NECRO_LANCE },
  { id: 'necroSpikes', width: 3.8, height: 4.4, duration: 0.9, mode: 'upright', lift: 1.3, body: NECRO_SPIKES },
  { id: 'salvationGrace', width: 3.8, height: 6.2, duration: 1.2, mode: 'upright', lift: 2.3, body: SALVATION },
  { id: 'purifyWash', width: 3.6, height: 5.0, duration: 1.1, mode: 'upright', lift: 2.0, body: PURIFY },
  { id: 'sanctuarySeal', width: 7.0, height: 5.6, duration: 1.45, mode: 'upright', lift: 1.2, body: SANCTUARY_SEAL },
  { id: 'sanctuaryLotus', width: 1.9, height: 2.8, duration: 1.1, mode: 'upright', lift: 1.0, body: SANCTUARY_LOTUS },
  { id: 'arcaneCross', width: 5.0, height: 4.4, duration: 0.75, mode: 'flip', body: ARCANE_CROSS },
  { id: 'runeStepHelix', width: 3.4, height: 4.6, duration: 0.95, mode: 'upright', lift: 1.7, body: RUNE_STEP },
  { id: 'scarletSeal', width: 7.0, height: 5.6, duration: 1.25, mode: 'upright', lift: 1.2, body: SCARLET_SEAL },
  { id: 'scarletBurn', width: 3.4, height: 4.8, duration: 0.95, mode: 'upright', lift: 1.6, body: SCARLET_BURN },
  { id: 'vigorFlight', width: 1.6, height: 2.0, duration: 0.55, mode: 'span', body: VIGOR_FLIGHT },
  { id: 'vigorRunes', width: 3.4, height: 4.8, duration: 1.05, mode: 'upright', lift: 1.8, body: VIGOR_RUNES },
  { id: 'bindingSeal', width: 7.0, height: 5.6, duration: 1.35, mode: 'upright', lift: 1.2, body: BINDING_SEAL },
  { id: 'bindingLock', width: 3.4, height: 4.8, duration: 0.95, mode: 'upright', lift: 1.6, body: BINDING_LOCK },
];
