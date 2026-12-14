import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Ultimates of the casters, drawn in the light style (OD-2026-12-08-A): Dark Meteor (Necromancer), Miracle (White Mage), Perfect
 * Duality (Red Mage) and Absolute Harmony (Enchanter). Presentation only: the Ultimates stay closed in the campaign. Every shape
 * that draws on the floor has a plane with room below the ground: the room is half the plane's height minus its lift, and it must
 * hold the floor ellipse (radius / 2.6) with its stroke and the 0.4 the edge feathers over.
 */

/** Helpers shared by the shapes of this file: a floor ring, and a rune (a diamond with a bar through it) as one stroke. */
const ULT_UTIL = /* glsl */ `${LIGHT}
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

// ------------------------------------------------------------------ Necromancer: Dark Meteor

/** The caster gathers the fall: tongues of black-violet fire bend in round the body, sparks are drawn in from every side, a dark ring burns at the feet. */
const METEOR_CALL = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.8, 0.55); gVif = vec3(0.62, 0.12, 0.95); gVif2 = vec3(1.0, 0.3, 0.1); gDeep = vec3(0.16, 0.0, 0.3);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = smoothstep(0.0, 0.2, uT) * (1.0 - smoothstep(0.8, 1.15, uT));
  float spin = uT * 4.0 * (1.0 - 0.7 * uReduced);
  float rr = 1.0 * out3(uT / 0.3);
  glowL(vec3(0.03, 0.0, 0.07), (1.0 - smoothstep(0.2, 1.0, length(f) / max(rr, 0.01))) * 0.9 * k, 0.85);
  ringF(f, rr, 0.09, k * 1.6);
  ringF(f, rr * 0.6, 0.06, k * 1.2);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = spin + fi * 1.0472;
    vec2 base = vec2(cos(a) * 0.82, sin(a) * 0.82 / 2.6);
    float hgt = (1.5 + 0.9 * hash(fi + 1.0)) * out3((uT - 0.04 * fi) / 0.5);
    float sway = 0.5 + 0.35 * sin(uT * 7.0 * (1.0 - 0.7 * uReduced) + fi * 2.0);
    vec2 tip = vec2(base.x * 0.25 - base.x * 0.5 * sway, hgt);
    gVif = mod(fi, 2.0) < 0.5 ? vec3(0.62, 0.12, 0.95) : vec3(1.0, 0.3, 0.06);
    shine(strokeBlade(q, tip, base, 0.17), 0.17, k * 1.6 * step(0.05, hgt));
  }
  gVif = vec3(1.0, 0.3, 0.06);
  vec2 hand = vec2(0.0, 1.45);
  float pull = smoothstep(0.1, 0.85, uT);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float a = fi * 0.6283 + 0.4 * hash(fi);
    float life = fract(uT * (0.9 + 0.4 * hash(fi + 3.0)) + hash(fi + 2.0));
    float r0 = 1.9 * (1.0 - life) * (1.0 - 0.0 * pull);
    vec2 pos = hand + vec2(cos(a), sin(a) * 0.8) * r0;
    vec2 dir = normalize(hand - pos + vec2(1e-4));
    shine(strokeBlade(q, pos - dir * 0.34, pos, 0.04), 0.04, k * smoothstep(0.1, 0.4, life) * smoothstep(0.0, 0.2, uT) * 1.4);
  }
  float bloom = exp(-pow((uT - 0.8) / 0.18, 2.0));
  glowL(gHot, exp(-dot(q - hand, q - hand) / 0.45) * bloom * 0.7, 0.3);
  shine(glintS(q, hand, 0.8, 0.04, 0.0), 0.04, exp(-pow((uT - 0.8) / 0.07, 2.0)));
}
`;

/** The zone is marked: a heptagram turns in two dark rings, the floor between its arms cracks and glows hotter as the rock comes, and the rock's shadow closes over it. */
const METEOR_SEAL = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.8, 0.5); gVif = vec3(1.0, 0.3, 0.05); gVif2 = vec3(0.7, 0.15, 0.95); gDeep = vec3(0.28, 0.0, 0.16);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.45);
  float k = smoothstep(0.0, 0.12, uT) * (1.0 - smoothstep(1.5, 1.68, uT));
  float heat = smoothstep(0.2, 1.5, uT);
  float spin = uT * 0.8 * (1.0 - 0.8 * uReduced);
  float R = 2.7;
  float inside = length(f) / (R * max(open, 0.01));
  float dim = 1.0 - smoothstep(1.2, 1.42, uT);
  // the rock comes through the middle of the seal, which is drawn over it: the centre clears as it lands
  float kc = k * (1.0 - 0.9 * smoothstep(1.0, 1.3, uT) * (1.0 - smoothstep(0.25, 1.0, length(f) / R)));
  glowL(vec3(0.04, 0.0, 0.08), (1.0 - smoothstep(0.35, 1.0, inside)) * 0.8 * k * dim, 0.9);
  glowL(gVif, (1.0 - smoothstep(0.0, 1.0, inside)) * heat * heat * 0.28 * kc, 0.3);
  gVif = mix(vec3(0.7, 0.15, 0.95), vec3(1.0, 0.3, 0.05), heat);
  ringF(f, R * open, 0.115, k * 1.7);
  ringF(f, R * 0.8 * open, 0.07, kc * 1.3);
  for (int j = 0; j < 7; j++) {
    float a0 = spin + float(j) * 0.8976, a1 = spin + float(int(mod(float(j + 3), 7.0))) * 0.8976;
    shine(strokeLens(f, vec2(cos(a0), sin(a0)) * R * 0.8 * open, vec2(cos(a1), sin(a1)) * R * 0.8 * open, 0.085), 0.085, kc * 1.6);
  }
  gVif = vec3(1.0, 0.3, 0.05);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float a = fi * 0.698 + 0.35 + spin * 0.3;
    vec2 dir = vec2(cos(a), sin(a));
    float len = (0.5 + 0.38 * hash(fi + 3.0)) * R * out3((uT - 0.18 - 0.03 * fi) / 0.5);
    vec2 kink = dir * len * 0.55 + vec2(-dir.y, dir.x) * 0.13 * (hash(fi + 7.0) - 0.5) * 2.0;
    vec2 tip = dir * len;
    shine(strokeBlade(f, tip, kink, 0.07), 0.07, kc * (0.5 + heat) * 1.3);
    shine(strokeBlade(f, kink, vec2(0.0), 0.06), 0.06, kc * (0.4 + heat) * 1.1);
  }
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float a = fi * 0.5236 + 0.3 * hash(fi);
    vec2 base = vec2(cos(a) * R, sin(a) * R / 2.6);
    float hgt = (0.5 + 1.1 * hash(fi + 5.0)) * heat * out3((uT - 0.4) / 0.6);
    vec2 tip = base + vec2(0.1 * sin(fi + uT * 5.0 * (1.0 - uReduced)), hgt);
    shine(strokeBlade(q, tip, base, 0.14), 0.14, k * 1.4 * step(0.02, hgt));
  }
  float shadow = smoothstep(0.7, 1.2, uT);
  glowL(vec3(0.0, 0.0, 0.02), (1.0 - smoothstep(0.5, 1.0, length(f) / (R * 0.95))) * shadow * 0.85 * k * dim, 0.6);
}
`;

/**
 * The rock in flight along the line from the sky to the zone, a black body with molten cracks and a long tail of fire behind it. Its
 * own clock is the engine projectile's (distance / 16, at least 0.12 s), so it lands with the engine's impact whatever the distance.
 */
const METEOR_FALL = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.86, 0.55); gVif = vec3(1.0, 0.36, 0.05); gVif2 = vec3(1.0, 0.2, 0.02); gDeep = vec3(0.3, 0.0, 0.18);
  float T = max(0.12, uLen / 16.0);
  if (uT > T + 0.3) return;
  vec2 q = vec2(p.x + uLen * 0.5, p.y);
  float fl = clamp(uT / T, 0.0, 1.0);
  float hx = uLen * fl;
  vec2 c = vec2(hx, 0.0);
  float k = smoothstep(0.0, 0.06, uT) * (1.0 - smoothstep(T, T + 0.14, uT));
  float R = 1.0 + 0.12 * fl;
  vec2 d = q - c;
  float len = length(d);
  vec2 dir = d / max(len, 1e-4);
  glowL(vec3(0.18, 0.02, 0.26), exp(-len * len / (2.4 * R * R)) * 0.55 * k, 0.5);
  glowL(vec3(1.0, 0.3, 0.03), exp(-len * len / (1.5 * R * R)) * 0.5 * k, 0.4);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float off = (fi - 3.0) * 0.21;
    float L = 3.6 - 0.45 * abs(fi - 3.0) + 0.5 * hash(fi + 2.0);
    float wob = sin(q.x * 3.1 - uT * 22.0 * (1.0 - 0.8 * uReduced) + fi * 1.9) * 0.07;
    float w = 0.2 - 0.022 * abs(fi - 3.0);
    gVif = abs(fi - 3.0) > 2.5 ? vec3(0.8, 0.12, 0.5) : vec3(1.0, 0.3, 0.03);
    shine(strokeBlade(q, vec2(hx - L, off * 1.7 + wob), vec2(hx - 0.3, off * 0.65), w), w, k * 1.25);
  }
  gVif = vec3(1.0, 0.36, 0.05);
  float wob = (noise(dir * 2.2 + uSeed) - 0.5) * 0.55 + (noise(dir * 5.0 + uSeed * 1.3) - 0.5) * 0.2;
  float rd = len - R * (1.0 + wob);
  glowL(vec3(0.0, 0.01, 0.03), (1.0 - smoothstep(-0.05, 0.05, rd)) * 1.3 * k, 0.98);
  float front = smoothstep(-0.7, 0.8, dir.x);
  glowL(gVif, exp(-pow(rd / 0.13, 2.0)) * (0.8 + 1.3 * front) * k, 0.5);
  glowL(gHot, exp(-pow(rd / 0.04, 2.0)) * front * 0.9 * k, 0.4);
  shine(strokeBow(q, c, vec2(R * 1.08), 0.0, 1.5, 0.17), 0.17, k * 1.8);
  shine(strokeBow(q, c, vec2(R * 1.08), 3.14159, 0.9, 0.09), 0.09, k * 1.0);
  float inside = 1.0 - smoothstep(-0.3, -0.04, rd);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float a = fi * 0.8976 + 0.4 + 0.5 * hash(fi);
    vec2 cd = vec2(cos(a), sin(a));
    vec2 kink = c + cd * R * 0.42 + vec2(-cd.y, cd.x) * 0.1 * (hash(fi + 4.0) - 0.5) * 2.0;
    vec2 tip = c + cd * R * (0.72 + 0.2 * hash(fi + 1.0));
    float flick = 0.7 + 0.3 * sin(uT * 18.0 * (1.0 - 0.7 * uReduced) + fi * 2.3);
    shine(strokeBlade(q, tip, kink, 0.05), 0.05, k * inside * flick * 1.4);
    shine(strokeBlade(q, kink, c + cd * 0.12, 0.045), 0.045, k * inside * flick * 1.1);
  }
  float flare = smoothstep(0.78, 1.0, fl);
  glowL(gHot, exp(-dot(q - c - vec2(0.8, 0.0), q - c - vec2(0.8, 0.0)) / 0.55) * flare * 0.7 * k, 0.3);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float life = fract(uT * (1.4 + hash(fi + 1.0)) + hash(fi + 2.0));
    vec2 pos = vec2(hx - 0.5 - life * (2.4 + hash(fi + 3.0)), (hash(fi + 4.0) - 0.5) * (1.6 + life));
    shine(glintS(q, pos, 0.13, 0.012, 0.0), 0.012, k * (1.0 - life) * (0.5 + 0.5 * sin(uT * 18.0 + fi * 2.0)));
  }
}
`;

/** The impact, t = 0 at the landing: a white-hot flash and needles, a dome of fire opening over the zone with tongues on its rim, rocks thrown up, then molten cracks cooling on the floor. */
const METEOR_BLAST = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.78, 0.42); gVif = vec3(1.0, 0.3, 0.03); gVif2 = vec3(1.0, 0.16, 0.02); gDeep = vec3(0.32, 0.02, 0.1);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float t = uT;
  vec2 chest = vec2(0.0, 0.9);
  float grow = out3(t / 0.5);
  float R = 0.5 + 2.6 * grow;
  float fk = (1.0 - smoothstep(0.3, 0.95, t)) * 1.4;
  vec2 e = vec2(q.x / R, q.y / (R * 0.88));
  float er = length(e);
  float up = step(-0.1, q.y);
  float tur = fbm(q * 1.7 + vec2(0.0, -t * 3.5 * (1.0 - 0.7 * uReduced)));
  glowL(gDeep, (1.0 - smoothstep(0.6, 1.1, er)) * up * (0.5 + 0.8 * tur) * fk * 0.55, 0.6);
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, er)) * up * (0.3 + 1.5 * tur * tur) * fk * 0.7, 0.5);
  shine(strokeBow(q, vec2(0.0, 0.0), vec2(R, R * 0.88), 1.5708, 1.5708, 0.22), 0.22, fk * 1.3);
  shine(strokeBow(q, vec2(0.0, 0.0), vec2(R * 0.74, R * 0.66), 1.5708, 1.5708, 0.14), 0.14, fk * 1.1);
  shine(strokeBow(q, vec2(0.0, 0.0), vec2(R * 0.48, R * 0.45), 1.5708, 1.5708, 0.1), 0.1, fk * 0.9);
  for (int i = 0; i < 15; i++) {
    float fi = float(i);
    float a = 0.12 + fi * 0.2;
    vec2 dir = vec2(cos(a), sin(a));
    vec2 base = dir * vec2(R, R * 0.88);
    float l = (0.45 + 0.55 * hash(fi + 3.0)) * out3((t - 0.03) / 0.35);
    shine(strokeBlade(q, base + dir * l + vec2(0.0, 0.12 * sin(fi + t * 9.0 * (1.0 - uReduced))), base - dir * 0.08, 0.13), 0.13, fk * 1.3);
  }
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float x = (fi - 1.5) * 0.4;
    float h = (3.4 - 0.5 * abs(fi - 1.5) + 0.4 * hash(fi + 1.0)) * out3((t - 0.02) / 0.22);
    float pk = (1.0 - smoothstep(0.22, 0.65, t)) * 1.3;
    float w = 0.3 - 0.06 * abs(fi - 1.5);
    shine(strokeBlade(q, vec2(x * 1.6 + 0.12 * sin(t * 12.0 * (1.0 - uReduced) + fi), h), vec2(x * 0.5, 0.0), w), w, pk);
  }
  burstL(q, chest, t, 3.0, 0.8);
  shine(glintS(q, chest, 2.2, 0.09, 0.0), 0.09, exp(-pow(t / 0.06, 2.0)) * 0.8);
  float cool = 1.0 - smoothstep(0.55, 1.45, t);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float a = fi * 0.698 + 0.2 + 0.2 * hash(fi);
    vec2 dir = vec2(cos(a), sin(a));
    float len = (1.5 + 1.3 * hash(fi + 3.0)) * out3(t / 0.22);
    vec2 kink = dir * len * 0.55 + vec2(-dir.y, dir.x) * 0.15 * (hash(fi + 7.0) - 0.5) * 2.0;
    float fl = 0.75 + 0.25 * sin(t * 12.0 * (1.0 - 0.7 * uReduced) + fi * 2.0);
    shine(strokeBlade(f, dir * len, kink, 0.075), 0.075, cool * fl * 1.1);
    shine(strokeBlade(f, kink, vec2(0.0), 0.07), 0.07, cool * fl * 1.0);
  }
  float kd = 1.0 - smoothstep(0.5, 1.0, t);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    vec2 vel = vec2((hash(fi + 1.0) - 0.5) * 8.0, 3.6 + 4.2 * hash(fi + 2.0));
    vec2 pos = chest + vel * t + vec2(0.0, -8.5 * t * t);
    vec2 prev = chest + vel * (t - 0.09) + vec2(0.0, -8.5 * (t - 0.09) * (t - 0.09));
    float on = step(0.0, pos.y) * step(0.0, t - 0.02);
    shine(strokeBlade(q, prev, pos, 0.1), 0.1, kd * on * 1.4);
    glowL(vec3(0.02, 0.0, 0.04), (1.0 - smoothstep(0.05, 0.12, length(q - pos))) * kd * on * 1.1, 0.95);
  }
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float life = clamp((t - 0.2) / 1.2 + hash(fi + 2.0) * 0.1, 0.0, 1.0);
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 4.0, 0.3 + life * (1.0 + 1.5 * hash(fi + 4.0)));
    shine(glintS(q, c, 0.14, 0.012, 0.0), 0.012, (1.0 - life) * step(0.2, t) * (0.5 + 0.5 * sin(t * 16.0 + fi * 2.0)));
  }
}
`;

/** A body the rock caught: tongues of fire lick up it from the floor, a cursed violet ring sinks down it, and dark threads drip from its chest. t = 0 a little after the landing. */
const METEOR_BRAND = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.8, 0.5); gVif = vec3(1.0, 0.28, 0.03); gVif2 = vec3(0.7, 0.2, 1.0); gDeep = vec3(0.26, 0.0, 0.2);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = smoothstep(0.0, 0.08, uT) * (1.0 - smoothstep(0.85, 1.2, uT));
  float grow = out3(uT / 0.3);
  ringF(f, 0.95 * out3(uT / 0.2), 0.08, (1.0 - smoothstep(0.2, 0.55, uT)) * 1.3);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float a = fi * 0.8976 + 0.3;
    vec2 base = vec2(cos(a) * 0.85, sin(a) * 0.85 / 2.6);
    float hgt = (1.0 + 1.0 * hash(fi + 1.0)) * grow;
    float lick = 0.5 + 0.5 * sin(uT * 9.0 * (1.0 - 0.7 * uReduced) + fi * 2.0);
    vec2 tip = vec2(base.x * 0.9 + 0.22 * (lick - 0.5), hgt);
    shine(strokeBlade(q, tip, base, 0.085), 0.085, k * 1.1 * step(0.05, hgt));
  }
  gVif = vec3(0.7, 0.2, 1.0);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float t = (uT - 0.12 - 0.22 * fi) / 0.8;
    float h = mix(2.5, 0.3, clamp(t, 0.0, 1.0));
    ringF(vec2(p.x, (g - h) * 3.0), 0.8 - 0.1 * fi, 0.075, k * step(0.0, t) * smoothstep(0.0, 0.4, h) * 1.4);
  }
  vec2 chest = vec2(0.0, 1.1);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float x = (fi - 2.0) * 0.26;
    float drip = fract(uT * (0.7 + 0.3 * hash(fi + 1.0)) + hash(fi + 2.0));
    vec2 top = vec2(x, chest.y - drip * 1.1);
    shine(strokeBlade(q, top + vec2(0.0, 0.5), top, 0.06), 0.06, k * 1.2 * smoothstep(0.0, 0.2, uT - 0.1) * (1.0 - drip));
  }
  float heart = exp(-pow((uT - 0.08) / 0.12, 2.0));
  glowL(gHot, exp(-dot(q - chest, q - chest) / 0.5) * heart * 0.6, 0.3);
  burstL(q, chest, uT - 0.02, 1.0, 0.7);
}
`;

// ------------------------------------------------------------------ White Mage: Miracle

/** A circle of light, vertical: two arcs, whole. */
const HALO_FN = /* glsl */ `
void haloL(vec2 q, vec2 c, float r, float w, float k) {
  shine(strokeBow(q, c, vec2(r), 1.5708, 1.62, w), w, k);
  shine(strokeBow(q, c, vec2(r), -1.5708, 1.62, w), w, k);
}
`;

/**
 * The heavens open over the zone: a halo with rays, two wings of feathers unfolding from it, a veil of fine strands falling through
 * the zone to the floor, where the light pools as the miracle lands. t = 0 is 0.1 s after the start of the action; the landing is at 0.9.
 */
const MIRACLE_HEAVEN = /* glsl */ `${ULT_UTIL}${HALO_FN}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.98, 0.82); gVif = vec3(0.45, 1.0, 0.5); gVif2 = vec3(1.0, 0.88, 0.4); gDeep = vec3(0.04, 0.4, 0.14);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = smoothstep(0.0, 0.2, uT) * (1.0 - smoothstep(1.4, 1.95, uT));
  float spin = uT * 0.5 * (1.0 - 0.8 * uReduced);
  vec2 c = vec2(0.0, 3.85);
  float open = out3((uT - 0.05) / 0.6);
  float R = 1.0 * open;
  glowL(gVif, exp(-dot(q - c, q - c) / (2.0 + 4.0 * open)) * 0.45 * k, 0.3);
  glowL(gHot, exp(-dot(q - c, q - c) / 0.9) * 0.55 * open * k, 0.3);
  gVif = vec3(1.0, 0.85, 0.3);
  haloL(q, c, R, 0.1, k * 1.6);
  haloL(q, c, R * 0.74, 0.06, k * 1.2);
  for (int i = 0; i < 16; i++) {
    float fi = float(i);
    float a = spin + fi * 0.3927;
    vec2 d = vec2(cos(a), sin(a));
    float l = (mod(fi, 2.0) < 0.5 ? 0.85 : 0.45) * open * (0.8 + 0.2 * sin(uT * 6.0 + fi));
    shine(strokeLens(q, c + d * (R + 0.14), c + d * (R + 0.14 + l), 0.04), 0.04, k * 1.2);
  }
  gVif = vec3(0.45, 1.0, 0.5);
  for (int side = 0; side < 2; side++) {
    float sg = side == 0 ? -1.0 : 1.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float a = 0.62 - fi * 0.2;
      vec2 d = vec2(sg * cos(a), sin(a));
      float len = (1.9 + 0.9 * sin(fi * 0.55 + 0.4)) * out3((uT - 0.3 - 0.045 * fi) / 0.5);
      vec2 base = c + vec2(sg * (R + 0.05), -0.12 - 0.04 * fi);
      float w = 0.17 - 0.007 * fi;
      float flutter = 0.04 * sin(uT * 3.0 * (1.0 - uReduced) + fi * 1.3);
      vec2 tip = base + d * len + vec2(0.0, flutter);
      shine(strokeBlade(q, tip, base, w), w, k * 1.35 * step(0.1, len));
      vec2 tip2 = base + d * len * 0.62 + vec2(0.0, 0.2);
      shine(strokeBlade(q, tip2, base + vec2(0.0, 0.12), 0.1), 0.1, k * 0.9 * step(0.1, len));
    }
  }
  gVif = vec3(0.5, 1.0, 0.6);
  for (int i = 0; i < 13; i++) {
    float fi = float(i);
    float x = (fi - 6.0) * 0.36 + (hash(fi + 1.0) - 0.5) * 0.2;
    float head = mix(c.y - 0.6, 0.0, out3((uT - 0.3 - 0.05 * hash(fi + 5.0) - 0.012 * abs(fi - 6.0)) / 0.5));
    float len = 0.9 + 0.8 * hash(fi + 2.0);
    float vk = k * (1.0 - 0.4 * abs(fi - 6.0) / 6.0);
    shine(strokeBlade(q, vec2(x + 0.05 * sin(head * 3.0 + fi), min(head + len, c.y - 0.6)), vec2(x, head), 0.04), 0.04, vk * 1.0 * step(0.0, uT - 0.3) * smoothstep(0.0, 0.25, head + 0.1));
  }
  float land = smoothstep(0.78, 0.9, uT);
  float lk = k * land;
  float pool = out3((uT - 0.85) / 0.35);
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(f) / (2.7 * pool + 0.1))) * 0.5 * lk, 0.4);
  ringF(f, 0.5 + 2.2 * pool, 0.09, lk * 1.5 * (1.0 - smoothstep(0.1, 0.5, uT - 0.85)));
  gVif = vec3(1.0, 0.85, 0.3);
  ringF(f, 1.5 * pool, 0.06, lk * 1.0);
  float shaft = exp(-pow((uT - 0.9) / 0.1, 2.0));
  shine(strokeBlade(q, vec2(0.0, c.y - 0.5), vec2(0.0, 0.0), 0.5), 0.5, shaft * 1.3);
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float life = fract(uT * (0.35 + 0.2 * hash(fi + 1.0)) + hash(fi + 2.0));
    vec2 pos = vec2((hash(fi + 3.0) - 0.5) * 5.0, 3.6 - life * 3.4);
    shine(glintS(q, pos, 0.14, 0.012, 0.0), 0.012, k * smoothstep(0.1, 0.4, uT) * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)) * smoothstep(0.0, 0.2, 1.0 - life));
  }
}
`;

/**
 * One ally the miracle reaches: a soft pillar settles over it, rings of light lift from its feet to above its head, two ribbons wind
 * up it with feathers falling away, and the bloom at the chest. t = 0 is 0.7 s after the start, the bloom is at 0.3.
 */
const MIRACLE_RISE = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.98, 0.82); gVif = vec3(0.4, 1.0, 0.5); gVif2 = vec3(1.0, 0.88, 0.4); gDeep = vec3(0.04, 0.4, 0.14);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = smoothstep(0.0, 0.12, uT) * (1.0 - smoothstep(1.0, 1.45, uT));
  float settle = out3(uT / 0.3);
  shine(strokeBlade(q, vec2(0.0, 5.4), vec2(0.0, mix(5.4, 0.0, settle)), 0.34), 0.34, k * 1.2 * (1.0 - smoothstep(0.3, 0.8, uT)));
  glowL(gVif, exp(-pow(q.x / 0.55, 2.0)) * smoothstep(0.0, 0.3, uT) * 0.28 * k * step(0.0, g) * (1.0 - smoothstep(2.6, 3.4, g)), 0.3);
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(f) / (1.1 * settle + 0.05))) * 0.5 * k, 0.4);
  ringF(f, 0.4 + 0.7 * out3((uT - 0.2) / 0.3), 0.07, k * 1.4 * step(0.2, uT) * (1.0 - smoothstep(0.2, 0.5, uT - 0.2)));
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float t = (uT - 0.28 - 0.09 * fi) / 0.55;
    float h = mix(0.0, 3.0, out3(t));
    float kk = k * step(0.0, t) * (1.0 - smoothstep(2.0, 3.0, h)) * 1.5;
    gVif = fi < 1.5 ? vec3(0.4, 1.0, 0.5) : vec3(1.0, 0.85, 0.3);
    ringF(vec2(p.x, (g - h) * 3.2), 0.9 - 0.07 * fi, 0.075, kk);
  }
  float spin = uT * 5.0 * (1.0 - 0.7 * uReduced);
  float rise = out3((uT - 0.3) / 0.5);
  for (int s = 0; s < 2; s++) {
    gVif = s == 0 ? vec3(0.4, 1.0, 0.5) : vec3(1.0, 0.85, 0.3);
    for (int i = 0; i < 10; i++) {
      float u0 = float(i) / 10.0, u1 = u0 + 0.07;
      float ph0 = u0 * 6.0 - spin + float(s) * 3.14159, ph1 = u1 * 6.0 - spin + float(s) * 3.14159;
      vec2 a = vec2(0.8 * sin(ph0), 0.1 + u0 * 2.9), b = vec2(0.8 * sin(ph1), 0.1 + u1 * 2.9);
      float depth = 0.5 + 0.5 * cos(ph0);
      float on = step(u0 * 3.0, rise * 3.3) * (0.4 + 0.6 * depth) * (1.0 - smoothstep(0.7, 1.1, uT));
      shine(strokeLens(q, a, b, 0.09), 0.09, on * 1.3);
    }
  }
  gVif = vec3(0.45, 1.0, 0.55);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float life = fract((uT - 0.3) * (0.5 + 0.3 * hash(fi + 1.0)) + hash(fi + 2.0));
    float sway = sin(life * 9.0 + fi * 2.0) * 0.3;
    vec2 pos = vec2((hash(fi + 3.0) - 0.5) * 1.5 + sway, 3.2 - life * 3.0);
    shine(strokeLens(q, pos + vec2(0.04, 0.17), pos - vec2(0.04, 0.17), 0.05), 0.05, k * step(0.3, uT) * smoothstep(0.0, 0.2, life) * (1.0 - life) * 1.3);
  }
  vec2 chest = vec2(0.0, 1.1);
  float bloom = exp(-pow((uT - 0.3) / 0.14, 2.0));
  glowL(gHot, exp(-dot(q - chest, q - chest) / 0.7) * bloom * 0.9, 0.3);
  shine(glintS(q, chest, 1.1, 0.045, 0.0), 0.045, exp(-pow((uT - 0.3) / 0.07, 2.0)));
  burstL(q, chest, uT - 0.28, 1.3, 0.6);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float r = (uT - 0.3) * (1.0 + hash(fi + 1.0)) + hash(fi + 2.0) * 0.3;
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 1.5, 0.2 + r * 1.6);
    shine(glintS(q, c, 0.13, 0.012, 0.0), 0.012, k * step(0.0, r) * step(c.y, 3.2) * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)));
  }
}
`;

// ------------------------------------------------------------------ Red Mage: Perfect Duality

/** The two halves of the Red Mage, as palettes: scarlet (side > 0 / left of a seal) and a cold azure white. */
const DUAL_PAL = /* glsl */ `
void scarletP() { gHot = vec3(1.0, 0.72, 0.62); gVif = vec3(1.0, 0.05, 0.14); gVif2 = vec3(1.0, 0.4, 0.3); gDeep = vec3(0.45, 0.0, 0.05); }
void azureP() { gHot = vec3(0.92, 0.97, 1.0); gVif = vec3(0.35, 0.62, 1.0); gVif2 = vec3(0.65, 0.85, 1.0); gDeep = vec3(0.04, 0.12, 0.5); }
void halfP(float side) { if (side > 0.0) scarletP(); else azureP(); }
void cutW(vec2 p, vec2 a, vec2 b, float t0, float spd, float w, float k) {
  float t = uT - t0;
  if (t < 0.0) return;
  vec2 head = mix(a, b, out3(t / spd));
  vec2 tail = mix(a, b, out3((t - 0.08) / 0.45));
  shine(strokeBlade(p, tail, head, w), w, k);
}
`;

/**
 * The two orbs, in flight from the caster to the zone, a scarlet one and an azure one: they form apart on either side of the caster
 * (a turning ring each), leave in opposite arcs and meet at the zone at 0.65 s of their own time. Along the line from the caster to the point.
 */
const DUALITY_ORBS = /* glsl */ `${ULT_UTIL}${DUAL_PAL}
vec2 dualPath(float side, float s) {
  float e = s * s * (3.0 - 2.0 * s);
  return vec2(0.15 + (uLen - 0.15) * e, side * (0.9 * (1.0 - e) + 1.15 * sin(3.14159 * s)));
}
void orbW(vec2 q, float side, float k) {
  halfP(side);
  float s = clamp((uT - 0.26) / 0.39, 0.0, 1.0);
  vec2 h = dualPath(side, s);
  float form = out3(uT / 0.26);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float s1 = s - 0.045 * fi, s0 = s1 - 0.045;
    if (s0 < 0.0) continue;
    float w = 0.2 * (1.0 - fi * 0.13);
    shine(strokeLens(q, dualPath(side, s0), dualPath(side, s1), w), w, k * 1.6 * (1.0 - fi * 0.1));
  }
  float r = 0.46 * form;
  glowL(gDeep, (1.0 - smoothstep(0.1, 0.5, length(q - h))) * 0.9 * k * form, 0.9);
  float turn = uT * 9.0 * (1.0 - 0.8 * uReduced) * side;
  shine(strokeBow(q, h, vec2(r), turn, 1.3, 0.07), 0.07, k * 1.5);
  shine(strokeBow(q, h, vec2(r), turn + 3.14159, 1.3, 0.07), 0.07, k * 1.5);
  glowL(gHot, exp(-dot(q - h, q - h) / 0.12) * 0.8 * k * form, 0.4);
  shine(glintS(q, h, 0.5 * form, 0.03, uT * 6.0 * (1.0 - uReduced)), 0.03, k * form);
}
void draw(vec2 p) {
  vec2 q = vec2(p.x + uLen * 0.5, p.y);
  float k = smoothstep(0.0, 0.08, uT) * (1.0 - smoothstep(0.62, 0.74, uT));
  orbW(q, 1.0, k);
  orbW(q, -1.0, k);
}
`;

/**
 * The seal on the zone, in two halves that are opposed: an S through its middle (scarlet on one side, azure on the other), two rings,
 * a wall of tongues of each colour rising from its own half. It turns slowly and holds until the blow, at 0.87 s of its own time.
 */
const DUALITY_SEAL = /* glsl */ `${ULT_UTIL}${DUAL_PAL}
void halfRing(vec2 f, float r, float w, float k) {
  scarletP();
  shine(strokeBow(f, vec2(0.0), vec2(r), 3.14159, 1.52, w), w, k);
  azureP();
  shine(strokeBow(f, vec2(0.0), vec2(r), 0.0, 1.52, w), w, k);
}
void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f0 = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.4);
  float k = smoothstep(0.0, 0.12, uT) * (1.0 - smoothstep(0.88, 1.0, uT));
  float spin = uT * 1.0 * (1.0 - 0.8 * uReduced);
  float R = 2.9 * open;
  vec2 f = rotL(f0, spin);
  float inside = length(f0) / max(R, 0.01);
  scarletP();
  glowL(gDeep, (1.0 - smoothstep(0.3, 1.0, inside)) * smoothstep(-0.4, 0.4, -f0.x) * 0.55 * k, 0.8);
  azureP();
  glowL(gDeep, (1.0 - smoothstep(0.3, 1.0, inside)) * smoothstep(-0.4, 0.4, f0.x) * 0.55 * k, 0.8);
  halfRing(f0, R, 0.115, k * 1.6);
  halfRing(f0, R * 0.8, 0.07, k * 1.2);
  scarletP();
  shine(strokeBow(f, vec2(0.0, R * 0.4), vec2(R * 0.4), 0.0, 1.5708, 0.1), 0.1, k * 1.6);
  azureP();
  shine(strokeBow(f, vec2(0.0, -R * 0.4), vec2(R * 0.4), 3.14159, 1.5708, 0.1), 0.1, k * 1.6);
  float up = smoothstep(0.35, 0.8, uT);
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float side = i < 7 ? 1.0 : -1.0;
    float a = (side > 0.0 ? 1.5708 : -1.5708) + (mod(fi, 7.0) - 3.0) * 0.4 + 0.1 * hash(fi);
    vec2 base = vec2(-cos(a) * 2.9, sin(a) * 2.9 / 2.6) * (side > 0.0 ? 1.0 : 1.0);
    if (side < 0.0) base = vec2(cos(a - 3.14159) * 0.0 + -cos(a) * 2.9, sin(a) * 2.9 / 2.6);
    float hgt = (0.7 + 1.0 * hash(fi + 5.0)) * up * out3((uT - 0.3) / 0.4);
    vec2 tip = base + vec2(0.08 * sin(fi + uT * 6.0 * (1.0 - uReduced)), hgt);
    halfP(side > 0.0 ? (base.x < 0.0 ? 1.0 : -1.0) : (base.x < 0.0 ? 1.0 : -1.0));
    shine(strokeBlade(q, tip, base, 0.14), 0.14, k * 1.4 * step(0.02, hgt));
  }
}
`;

/**
 * The blow, t = 0 at the clash: a scarlet cut and an azure cut cross over the zone, a burst of each colour at the crossing and a glyph
 * turning there, then two waves go out on the floor (scarlet on the left half, azure on the right) with sparks of both colours.
 */
const DUALITY_CLASH = /* glsl */ `${ULT_UTIL}${DUAL_PAL}
void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  vec2 c = vec2(0.0, 1.0);
  float k = 1.0 - smoothstep(0.25, 0.55, uT);
  scarletP();
  cutW(q, c + vec2(-2.4, 1.9), c + vec2(2.3, -1.7), 0.0, 0.07, 0.22, k * 1.4);
  cutW(q, c + vec2(-2.1, 2.1), c + vec2(1.7, -1.2), 0.012, 0.09, 0.08, k * 1.0);
  azureP();
  cutW(q, c + vec2(2.4, 1.9), c + vec2(-2.3, -1.7), 0.03, 0.07, 0.22, k * 1.4);
  cutW(q, c + vec2(2.1, 2.1), c + vec2(-1.7, -1.2), 0.042, 0.09, 0.08, k * 1.0);
  gHot = vec3(1.0, 0.95, 0.97); gVif = vec3(0.8, 0.45, 1.0); gVif2 = vec3(0.85, 0.6, 1.0); gDeep = vec3(0.25, 0.05, 0.4);
  float ti = uT - 0.06;
  glowL(gHot, exp(-dot(q - c, q - c) / 0.5) * exp(-pow(ti / 0.1, 2.0)) * 0.6, 0.3);
  if (ti > 0.0) {
    shine(glintS(q, c, 1.5, 0.06, 0.0), 0.06, exp(-pow(ti / 0.06, 2.0)) * 0.8);
    shine(runeStroke(q, c, 0.75, ti * 5.0 * (1.0 - uReduced), 0.05), 0.05, (1.0 - smoothstep(0.15, 0.5, ti)) * 1.5);
  }
  scarletP();
  burstL(vec2(q.x + 0.5, q.y), c, ti, 2.2, 0.4);
  azureP();
  burstL(vec2(q.x - 0.5, q.y), c, ti, 2.2, 0.4);
  for (int w = 0; w < 2; w++) {
    float t = uT - 0.1 - 0.18 * float(w);
    float r = 0.6 + 3.3 * out3(t / 0.5);
    float wk = step(0.0, t) * (1.0 - smoothstep(0.1, 0.55, t)) * 1.5;
    scarletP();
    shine(strokeBow(f, vec2(0.0), vec2(r), 3.14159, 1.52, 0.11), 0.11, wk);
    azureP();
    shine(strokeBow(f, vec2(0.0), vec2(r), 0.0, 1.52, 0.11), 0.11, wk);
  }
  float kd = 1.0 - smoothstep(0.4, 0.9, uT);
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float side = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    halfP(side);
    float a = 0.4 + hash(fi + 1.0) * 2.3;
    vec2 d = vec2(side * cos(a), sin(a));
    float life = uT * (1.2 + hash(fi + 2.0));
    vec2 pos = c + d * (0.4 + 2.6 * life) - vec2(0.0, 1.4 * life * life);
    shine(strokeBlade(q, pos - d * 0.3, pos, 0.04), 0.04, kd * step(0.05, uT) * 1.2);
  }
}
`;

/** One foe in the zone, crossed by both halves: a scarlet and an azure spear rise from the floor leaning across each other, two short cuts cross its chest. t = 0 just after the clash. */
const DUALITY_HIT = /* glsl */ `${ULT_UTIL}${DUAL_PAL}
void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.45, 0.85, uT);
  float grow = out3(uT / 0.14);
  vec2 chest = vec2(0.0, 1.1);
  scarletP();
  shine(strokeBlade(q, vec2(0.5 * grow, 2.1 * grow), vec2(-0.4, 0.0), 0.12), 0.12, k * 1.3);
  azureP();
  shine(strokeBlade(q, vec2(-0.5 * grow, 2.1 * grow), vec2(0.4, 0.0), 0.12), 0.12, k * 1.3);
  scarletP();
  cutW(q, chest + vec2(-0.7, 0.6), chest + vec2(0.7, -0.6), 0.02, 0.06, 0.08, k * 1.2);
  azureP();
  cutW(q, chest + vec2(0.7, 0.6), chest + vec2(-0.7, -0.6), 0.05, 0.06, 0.08, k * 1.2);
  scarletP();
  ringF(vec2(f.x + 0.0, f.y), 0.4 + 0.5 * out3(uT / 0.2), 0.06, (1.0 - smoothstep(0.1, 0.4, uT)) * 1.2);
  azureP();
  ringF(f, 0.25 + 0.9 * out3(uT / 0.22), 0.05, (1.0 - smoothstep(0.1, 0.4, uT)) * 0.9);
  gHot = vec3(1.0, 0.95, 0.97); gVif = vec3(0.8, 0.45, 1.0); gDeep = vec3(0.25, 0.05, 0.4);
  burstL(q, chest, uT - 0.04, 1.1, 0.9);
}
`;

/** One ally the blow also reaches, mended: a scarlet and an azure ribbon wind up its body round a soft pale glow, a ring of light at its feet, motes lift. No cut, no needle: only help. */
const DUALITY_MEND = /* glsl */ `${ULT_UTIL}${DUAL_PAL}
void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = smoothstep(0.0, 0.12, uT) * (1.0 - smoothstep(0.75, 1.1, uT));
  vec2 chest = vec2(0.0, 1.1);
  float pulse = exp(-pow((uT - 0.18) / 0.16, 2.0));
  gVif = vec3(0.5, 1.0, 0.7); gHot = vec3(1.0, 1.0, 0.9);
  glowL(gVif, exp(-dot(q - chest, vec2(1.0, 0.3) * (q - chest) * vec2(1.0, 0.3)) / 0.5) * 0.35 * k, 0.3);
  glowL(gHot, exp(-dot(q - chest, q - chest) / 0.6) * pulse * 0.7, 0.3);
  gHot = vec3(0.9, 1.0, 0.95); gVif2 = vec3(0.7, 1.0, 0.8); gDeep = vec3(0.03, 0.35, 0.15);
  ringF(f, 0.4 + 0.65 * out3(uT / 0.3), 0.07, k * 1.3);
  float spin = uT * 5.0 * (1.0 - 0.7 * uReduced);
  float rise = out3(uT / 0.4);
  for (int s = 0; s < 2; s++) {
    if (s == 0) { gVif = vec3(1.0, 0.45, 0.55); gDeep = vec3(0.45, 0.0, 0.05); } else { gVif = vec3(0.45, 0.7, 1.0); gDeep = vec3(0.04, 0.12, 0.5); }
    for (int i = 0; i < 10; i++) {
      float u0 = float(i) / 10.0, u1 = u0 + 0.07;
      float ph0 = u0 * 6.0 + spin + float(s) * 3.14159, ph1 = u1 * 6.0 + spin + float(s) * 3.14159;
      vec2 a = vec2(0.75 * sin(ph0), 0.1 + u0 * 2.7), b = vec2(0.75 * sin(ph1), 0.1 + u1 * 2.7);
      float depth = 0.5 + 0.5 * cos(ph0);
      shine(strokeLens(q, a, b, 0.085), 0.085, step(u0 * 3.0, rise * 3.3) * (0.4 + 0.6 * depth) * k * 1.3);
    }
  }
  gVif = vec3(0.5, 1.0, 0.7);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float r = uT * (1.1 + hash(fi + 1.0)) + hash(fi + 2.0) * 0.3;
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 1.4, 0.2 + r * 1.5);
    shine(glintS(q, c, 0.13, 0.012, 0.0), 0.012, k * step(0.0, r) * step(c.y, 3.0) * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)));
  }
}
`;

/** The ward that closes on the caster: a scarlet and an azure meridian rise on either side of its body and meet in a shell, three bands of light turn round it, then it dims. */
const DUALITY_WARD = /* glsl */ `${ULT_UTIL}${DUAL_PAL}
void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float close = out3(uT / 0.35);
  float k = smoothstep(0.0, 0.1, uT) * (1.0 - smoothstep(0.7, 1.05, uT));
  vec2 c = vec2(0.0, 1.2);
  vec2 rr = vec2(0.95, 1.5);
  scarletP();
  shine(strokeBow(q, c, rr, 3.14159, 1.55 * close, 0.12), 0.12, k * 1.6);
  shine(strokeBow(q, c, rr * 0.8, 3.14159, 1.3 * close, 0.07), 0.07, k * 1.1);
  azureP();
  shine(strokeBow(q, c, rr, 0.0, 1.55 * close, 0.12), 0.12, k * 1.6);
  shine(strokeBow(q, c, rr * 0.8, 0.0, 1.3 * close, 0.07), 0.07, k * 1.1);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float h = 0.35 + 0.85 * fi;
    float half_ = sqrt(max(1.0 - pow((h - c.y) / rr.y, 2.0), 0.0)) * rr.x;
    float spinB = uT * 3.0 * (1.0 - 0.7 * uReduced) + fi * 2.0;
    vec2 e = vec2(q.x, (q.y - h) * 3.2);
    scarletP();
    shine(strokeBow(e, vec2(0.0), vec2(half_), spinB, 1.4, 0.06), 0.06, k * close * 1.2);
    azureP();
    shine(strokeBow(e, vec2(0.0), vec2(half_), spinB + 3.14159, 1.4, 0.06), 0.06, k * close * 1.2);
  }
  scarletP();
  shine(strokeBow(f, vec2(0.0), vec2(0.95 * close), 3.14159, 1.52, 0.08), 0.08, k * 1.3);
  azureP();
  shine(strokeBow(f, vec2(0.0), vec2(0.95 * close), 0.0, 1.52, 0.08), 0.08, k * 1.3);
  float pulse = exp(-pow((uT - 0.3) / 0.12, 2.0));
  glowL(vec3(0.7, 0.75, 1.0), exp(-dot(q - c, q - c) / 1.0) * pulse * 0.5, 0.3);
}
`;

// ------------------------------------------------------------------ Enchanter: Absolute Harmony

/** A note struck at the caster's chest, drawn as sound: three whole circles spread outward, each with a gold crest, and a violet core that sings. */
const HARMONY_CALL = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.92, 0.8); gVif = vec3(0.5, 0.25, 1.0); gVif2 = vec3(1.0, 0.75, 0.25); gDeep = vec3(0.1, 0.0, 0.5);
  float k = smoothstep(0.0, 0.1, uT) * (1.0 - smoothstep(0.7, 1.0, uT));
  float form = out3(uT / 0.25);
  glowL(gDeep, exp(-dot(p, p) / 0.35) * form * 0.9 * k, 0.9);
  glowL(gHot, exp(-dot(p, p) / 0.12) * 0.8 * k * (0.7 + 0.3 * sin(uT * 18.0 * (1.0 - uReduced))), 0.4);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float t = (uT - 0.05 - 0.2 * fi) / 0.6;
    float r = 0.35 + 1.9 * out3(t);
    float wk = k * step(0.0, t) * (1.0 - smoothstep(0.3, 1.0, t)) * 1.5;
    gVif = vec3(0.5, 0.25, 1.0);
    shine(strokeBow(p, vec2(0.0), vec2(r), 1.5708, 1.62, 0.07), 0.07, wk);
    shine(strokeBow(p, vec2(0.0), vec2(r), -1.5708, 1.62, 0.07), 0.07, wk);
    gVif = vec3(1.0, 0.75, 0.25);
    shine(strokeBow(p, vec2(0.0), vec2(r * 1.07), 1.5708, 0.7, 0.05), 0.05, wk * 0.9);
    shine(strokeBow(p, vec2(0.0), vec2(r * 1.07), -1.5708, 0.7, 0.05), 0.05, wk * 0.9);
  }
  gVif = vec3(0.5, 0.25, 1.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = fi * 1.0472 + uT * 1.2 * (1.0 - uReduced);
    vec2 d = vec2(cos(a), sin(a));
    shine(strokeLens(p, d * 0.2, d * (0.5 + 0.2 * sin(uT * 12.0 + fi)), 0.035), 0.035, k * form * 1.2);
  }
  shine(glintS(p, vec2(0.0), 0.7 * form, 0.035, uT * 2.0 * (1.0 - uReduced)), 0.035, k);
}
`;

/**
 * The seal under the ring of allies: three nested rings, two triangles turning against each other, a ring of runes, tall chords of
 * light at its six corners, and at 0.85 s of its own time three waves of resonance go out over the floor.
 */
const HARMONY_SEAL = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(0.96, 0.9, 1.0); gVif = vec3(0.5, 0.25, 1.0); gVif2 = vec3(1.0, 0.75, 0.25); gDeep = vec3(0.1, 0.0, 0.5);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.5);
  float k = smoothstep(0.0, 0.2, uT) * (1.0 - smoothstep(1.5, 1.9, uT));
  float spin = uT * 0.7 * (1.0 - 0.8 * uReduced);
  float R = 3.3;
  float inside = length(f) / (R * max(open, 0.01));
  glowL(vec3(0.04, 0.0, 0.2), (1.0 - smoothstep(0.35, 1.0, inside)) * 0.7 * k, 0.85);
  ringF(f, R * open, 0.11, k * 1.6);
  ringF(f, R * 0.84 * open, 0.07, k * 1.3);
  ringF(f, R * 0.5 * open, 0.065, k * 1.2);
  gVif = vec3(1.0, 0.75, 0.25);
  for (int t = 0; t < 2; t++) {
    float dir = t == 0 ? 1.0 : -1.0;
    for (int j = 0; j < 3; j++) {
      float a0 = dir * spin + float(t) * 1.0472 + float(j) * 2.0944, a1 = a0 + 2.0944;
      shine(strokeLens(f, vec2(cos(a0), sin(a0)) * R * 0.84 * open, vec2(cos(a1), sin(a1)) * R * 0.84 * open, 0.075), 0.075, k * 1.4);
    }
  }
  gVif = vec3(0.5, 0.25, 1.0);
  for (int i = 0; i < 12; i++) {
    float a = -spin * 0.5 + float(i) * 0.5236;
    shine(runeStroke(f, vec2(cos(a), sin(a)) * R * 0.92 * open, 0.2, a * 2.0, 0.035), 0.035, k * 1.3 * step(0.4, uT));
  }
  float up = out3((uT - 0.25) / 0.5);
  gVif = vec3(1.0, 0.75, 0.25);
  for (int i = 0; i < 6; i++) {
    float a = spin * 0.5 + float(i) * 1.0472;
    vec2 base = vec2(cos(a) * R * 0.84, sin(a) * R * 0.84 / 2.6);
    shine(strokeBlade(q, base + vec2(0.0, 2.2 * up), base, 0.11), 0.11, k * 1.3 * step(0.05, up));
  }
  gVif = vec3(0.5, 0.25, 1.0);
  for (int w = 0; w < 3; w++) {
    float t = uT - 0.85 - 0.16 * float(w);
    float r = 0.6 + 2.8 * out3(t / 0.55);
    ringF(f, r, 0.085, k * step(0.0, t) * (1.0 - smoothstep(0.1, 0.5, t)) * 1.5);
  }
}
`;

/** A thread between the caster and one ally: two strands of a standing wave, violet and gold, cross along the line; it carries pulses and rings at the ally's end when it arrives (0.3 s of its own time). */
const HARMONY_THREAD = /* glsl */ `${ULT_UTIL}
float waveY(float x, float s) { return s * 0.3 * sin(3.14159 * x / max(uLen, 0.5)) * sin(x * 3.4 - uT * 9.0 * (1.0 - 0.7 * uReduced)); }
void draw(vec2 p) {
  if (uLen < 0.3) return;
  gHot = vec3(1.0, 0.92, 0.8); gVif = vec3(0.5, 0.25, 1.0); gVif2 = vec3(1.0, 0.75, 0.25); gDeep = vec3(0.1, 0.0, 0.5);
  vec2 q = vec2(p.x + uLen * 0.5, p.y);
  float head = uLen * out3(uT / 0.3);
  float k = smoothstep(0.0, 0.05, uT) * (1.0 - smoothstep(0.85, 1.25, uT));
  for (int s = 0; s < 2; s++) {
    float sg = s == 0 ? 1.0 : -1.0;
    gVif = s == 0 ? vec3(0.5, 0.25, 1.0) : vec3(1.0, 0.75, 0.25);
    for (int i = 0; i < 10; i++) {
      float u0 = float(i) / 10.0, u1 = float(i + 1) / 10.0;
      float x0 = head * u0, x1 = head * u1;
      shine(strokeLens(q, vec2(x0, waveY(x0, sg)), vec2(x1, waveY(x1, sg)), 0.085), 0.085, k * 1.4 * step(0.02, head));
    }
  }
  float pulse = fract(uT * 1.6);
  vec2 pp = vec2(uLen * pulse, 0.0);
  glowL(gHot, exp(-dot(q - pp, q - pp) / 0.08) * 0.7 * k * step(0.3, uT) * (1.0 - pulse), 0.3);
  float arrive = uT - 0.3;
  if (arrive > 0.0) {
    gVif = vec3(0.5, 0.25, 1.0);
    shine(glintS(q, vec2(uLen, 0.0), 0.6, 0.035, 0.0), 0.035, exp(-pow(arrive / 0.08, 2.0)));
    float r = 0.2 + 0.6 * out3(arrive / 0.4);
    shine(strokeBow(q, vec2(uLen, 0.0), vec2(r), 0.0, 3.1, 0.05), 0.05, (1.0 - smoothstep(0.1, 0.45, arrive)) * 1.2);
  }
}
`;

/**
 * One ally of the harmony: a sphere of meridians and bands, violet and gold, closes round its body and turns (protection), chevrons
 * of gold climb it (strength), rings of resonance go out over its floor and green motes lift from it (regeneration). t = 0 at 0.88 s.
 */
const HARMONY_AURA = /* glsl */ `${ULT_UTIL}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.94, 0.85); gVif = vec3(0.5, 0.25, 1.0); gVif2 = vec3(1.0, 0.75, 0.25); gDeep = vec3(0.1, 0.0, 0.5);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = smoothstep(0.0, 0.12, uT) * (1.0 - smoothstep(1.0, 1.4, uT));
  float close = out3(uT / 0.35);
  vec2 c = vec2(0.0, 1.25);
  vec2 rr = vec2(0.95, 1.5) * (0.6 + 0.4 * close);
  float spin = uT * 2.2 * (1.0 - 0.7 * uReduced);
  glowL(vec3(0.06, 0.0, 0.25), (1.0 - smoothstep(0.4, 1.0, length((q - c) / rr))) * 0.45 * k, 0.5);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float ph = spin + fi * 0.7854;
    float rx = abs(cos(ph)) * rr.x + 0.02;
    gVif = mod(fi, 2.0) < 0.5 ? vec3(0.5, 0.25, 1.0) : vec3(1.0, 0.75, 0.25);
    shine(strokeBow(q, c, vec2(rx, rr.y), 1.5708, 1.62, 0.055), 0.055, k * close * 1.3);
    shine(strokeBow(q, c, vec2(rx, rr.y), -1.5708, 1.62, 0.055), 0.055, k * close * 1.3);
  }
  gVif = vec3(1.0, 0.75, 0.25);
  for (int i = 0; i < 3; i++) {
    float h = c.y + (float(i) - 1.0) * 0.85;
    float half_ = sqrt(max(1.0 - pow((h - c.y) / rr.y, 2.0), 0.0)) * rr.x;
    vec2 e = vec2(q.x, (q.y - h) * 3.2);
    shine(strokeBow(e, vec2(0.0), vec2(half_), 1.5708, 1.62, 0.05), 0.05, k * close * 1.2);
    shine(strokeBow(e, vec2(0.0), vec2(half_), -1.5708, 1.62, 0.05), 0.05, k * close * 1.2);
  }
  gVif = vec3(0.5, 0.25, 1.0);
  for (int w = 0; w < 2; w++) {
    float t = uT - 0.1 - 0.22 * float(w);
    ringF(f, 0.35 + 0.9 * out3(t / 0.5), 0.065, k * step(0.0, t) * (1.0 - smoothstep(0.1, 0.5, t)) * 1.3);
  }
  gVif = vec3(1.0, 0.75, 0.25);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float y = mod((uT - 0.05) * 2.2 + fi * 0.5, 1.0) * 2.8;
    float on = step(0.0, uT - 0.05) * k * smoothstep(0.0, 0.3, y) * (1.0 - smoothstep(2.0, 2.8, y));
    shine(strokeLens(q, vec2(0.0, y + 0.2), vec2(-0.5, y - 0.08), 0.075), 0.075, on * 1.2);
    shine(strokeLens(q, vec2(0.0, y + 0.2), vec2(0.5, y - 0.08), 0.075), 0.075, on * 1.2);
  }
  gVif = vec3(0.3, 1.0, 0.5); gHot = vec3(0.9, 1.0, 0.9);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float r = uT * (1.0 + hash(fi + 1.0)) + hash(fi + 2.0) * 0.3;
    vec2 m = vec2((hash(fi + 3.0) - 0.5) * 1.3, 0.2 + r * 1.5);
    shine(glintS(q, m, 0.13, 0.012, 0.0), 0.012, k * step(0.0, r) * step(m.y, 3.0) * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)));
  }
  gHot = vec3(1.0, 0.94, 0.85);
  float bloom = exp(-pow((uT - 0.1) / 0.12, 2.0));
  glowL(gHot, exp(-dot(q - c, q - c) / 0.5) * bloom * 0.6, 0.3);
}
`;

export const ULTIMATE_CASTERS_SHAPES: readonly DrawnShape[] = [
  { id: 'meteorCall', width: 3.6, height: 5.4, duration: 1.2, mode: 'upright', lift: 2.0, body: METEOR_CALL },
  { id: 'meteorSeal', width: 7.6, height: 6.0, duration: 1.7, mode: 'upright', lift: 1.1, body: METEOR_SEAL },
  { id: 'meteorFall', width: 3.4, height: 4.8, duration: 1.2, mode: 'span', body: METEOR_FALL },
  { id: 'meteorBlast', width: 9.0, height: 8.6, duration: 1.5, mode: 'upright', lift: 2.4, body: METEOR_BLAST },
  { id: 'meteorBrand', width: 3.4, height: 5.0, duration: 1.25, mode: 'upright', lift: 1.8, body: METEOR_BRAND },
  { id: 'miracleHeaven', width: 11.0, height: 9.2, duration: 2.1, mode: 'upright', lift: 2.8, body: MIRACLE_HEAVEN },
  { id: 'miracleRise', width: 3.6, height: 6.4, duration: 1.5, mode: 'upright', lift: 2.4, body: MIRACLE_RISE },
  { id: 'dualityOrbs', width: 3.0, height: 4.4, duration: 0.85, mode: 'span', body: DUALITY_ORBS },
  { id: 'dualitySeal', width: 7.6, height: 6.0, duration: 1.0, mode: 'upright', lift: 1.1, body: DUALITY_SEAL },
  { id: 'dualityClash', width: 8.4, height: 8.0, duration: 1.2, mode: 'upright', lift: 2.2, body: DUALITY_CLASH },
  { id: 'dualityHit', width: 3.4, height: 4.8, duration: 1.0, mode: 'upright', lift: 1.6, body: DUALITY_HIT },
  { id: 'dualityMend', width: 3.4, height: 4.6, duration: 1.2, mode: 'upright', lift: 1.6, body: DUALITY_MEND },
  { id: 'dualityWard', width: 3.6, height: 5.0, duration: 1.1, mode: 'upright', lift: 1.5, body: DUALITY_WARD },
  { id: 'harmonyCall', width: 5.0, height: 5.0, duration: 1.05, mode: 'upright', body: HARMONY_CALL },
  { id: 'harmonySeal', width: 8.4, height: 6.8, duration: 1.95, mode: 'upright', lift: 1.4, body: HARMONY_SEAL },
  { id: 'harmonyThread', width: 1.4, height: 2.4, duration: 1.3, mode: 'span', body: HARMONY_THREAD },
  { id: 'harmonyAura', width: 3.6, height: 5.4, duration: 1.45, mode: 'upright', lift: 1.7, body: HARMONY_AURA },
];
