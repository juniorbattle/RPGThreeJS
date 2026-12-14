import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Ultimates of the frontline (Warrior, Paladin, Dark Knight, Lancer), drawn in the light style (OD-2026-12-08-A). The Ultimates stay
 * closed in the campaign: this is presentation only, the recipes in fxSkills.ts keep their impact time and their spotlight
 * punctuation (slow motion, punch, flash, shake, light).
 *
 *   Lion Surge        a roar and a mane of light, a golden breaker with a spear in it along the line, three claws, eruptions on the cells
 *   Radiant Judgement a crown of light in the sky, shafts falling from it, one tall column with a cross at its foot, mending on allies
 *   Devouring Eclipse a black sun with a violet corona rises, falls and collapses on the zone, the victims bleed to the knight
 *   Firmament Lance  a shaft from the sky and a constellation, a needle of azure through the line, stars falling on every cell
 *
 * A shape that draws on the floor has a plane with room below the ground: half its height minus its lift, which must hold the floor
 * ellipse (radius / squash) plus the stroke.
 */

/** A thread that winds in toward a point: from `from` (far) to `to`, turning by `swirl` radians on the way; u0..u1 is the part drawn. */
const STREAM = /* glsl */ `
vec3 streamIn(vec2 p, vec2 from, vec2 to, float swirl, float u0, float u1, float w) {
  float best = 10.0, along = 0.0, across = 0.0;
  vec2 a = to + rotL(from - to, swirl * u0) * (1.0 - u0);
  for (int i = 0; i < 8; i++) {
    float u = mix(u0, u1, float(i + 1) / 8.0);
    vec2 b = to + rotL(from - to, swirl * u) * (1.0 - u);
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    float d = length(pa - ba * h);
    if (d < best) { best = d; along = (float(i) + h) / 8.0; across = (ba.x * pa.y - ba.y * pa.x) / (max(length(ba), 1e-4) * w); }
    a = b;
  }
  float width = w * 1.8 * pow(max(along, 1e-4), 0.8) * pow(max(1.0 - along, 0.0), 0.35);
  return vec3(best - width, along, across);
}
/** A soft solid disc, 1 inside the ellipse of radius r and 0 outside, with an edge of the given fraction. */
float discL(vec2 p, vec2 c, vec2 r, float edge) { return 1.0 - smoothstep(1.0 - edge, 1.0, length((p - c) / r)); }
`;

// ------------------------------------------------------------------ Warrior: Lion Surge

/** The roar: a mane of gold needles opens round the warrior's head, four sound waves leave his mouth the way of the blow, dust runs out on the floor, a last flare at the chest. */
const LION_ROAR = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.93, 0.62); gVif = vec3(1.0, 0.5, 0.02); gVif2 = vec3(1.0, 0.76, 0.2); gDeep = vec3(0.5, 0.15, 0.0);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.8);
  float k = 1.0 - smoothstep(0.6, 0.88, uT);
  float on = smoothstep(0.0, 0.06, uT);
  float rise = out3(uT / 0.45);
  vec2 mc = vec2(0.0, 1.6);
  vec2 d0 = q - mc;
  glowL(gVif, exp(-dot(d0, d0) / 1.1) * 0.55 * k * on, 0.25);
  for (int i = 0; i < 16; i++) {
    float fi = float(i);
    float a = fi * 0.3927 + 0.1 + 0.08 * sin(uT * 6.0 + fi);
    vec2 d = vec2(cos(a), sin(a));
    float back = 0.5 - 0.5 * d.x;
    float len = (0.45 + 0.4 * hash(fi + 2.0) + 0.6 * back) * rise;
    float w = 0.055 + 0.03 * hash(fi);
    shine(strokeLens(q, mc + d * 0.42, mc + d * (0.42 + len), w), w * 1.3, k * on * (1.25 - 0.4 * hash(fi + 5.0)));
  }
    for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float age = uT - 0.1 - fi * 0.11;
    if (age > 0.0) {
      float r = 0.35 + 2.7 * out3(age / 0.4);
      float rk = (1.0 - smoothstep(0.1, 0.4, age)) * (1.0 - 0.15 * fi);
      vec2 er = vec2(q.x, (q.y - 1.6) * 1.5);
      shine(strokeBow(er, vec2(0.0), vec2(r * 1.15), 1.5708, 1.57, 0.07), 0.07, rk * 1.1);
      shine(strokeBow(er, vec2(0.0), vec2(r * 1.15), -1.5708, 1.57, 0.07), 0.07, rk * 1.1);
    }
  }
  float dust = out3((uT - 0.03) / 0.3);
  float dk = (1.0 - smoothstep(0.3, 0.6, uT)) * on;
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(f) / 2.6)) * 0.3 * dk, 0.2);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float a = fi * 0.6283 + 0.3;
    vec2 d = vec2(cos(a), sin(a));
    shine(strokeBlade(f, d * 0.5, d * (0.5 + (0.8 + 1.4 * hash(fi + 1.0)) * dust), 0.05), 0.05, dk * 0.9);
  }
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 1.8;
    float y = 0.2 + mod(uT * (1.4 + hash(fi + 2.0)) + hash(fi + 3.0), 1.0) * 2.4;
    shine(strokeLens(q, vec2(x, y), vec2(x + 0.03, y + 0.26), 0.035), 0.035, k * on * 0.95);
  }
  float ts = uT - 0.58;
  shine(glintS(q, vec2(0.3, 1.0), 1.2, 0.06, 0.0), 0.06, exp(-pow(ts / 0.07, 2.0)));
}
`;

/** The breaker: a thick spear of gold light runs the whole line with a crescent wave in front of it and a mane of streamers behind it. */
const LION_SURGE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.93, 0.62); gVif = vec3(1.0, 0.5, 0.02); gVif2 = vec3(1.0, 0.76, 0.2); gDeep = vec3(0.5, 0.15, 0.0);
  float x = p.x + uLen * 0.5;
  vec2 q = vec2(x, p.y);
  float reach = uLen + 1.6;
  float head = reach * clamp(uT / 0.3, 0.0, 1.0);
  float tail = mix(0.2, reach - 0.5, smoothstep(0.24, 0.62, uT));
  float k = 1.0 - smoothstep(0.36, 0.7, uT);
  float wake = (1.0 - smoothstep(0.3, 0.7, uT));
  glowL(gVif, step(0.0, x) * step(x, head) * exp(-q.y * q.y / 0.3) * 0.3 * wake, 0.2);
  if (head - tail > 0.05) {
    shine(strokeBlade(q, vec2(tail, 0.0), vec2(head, 0.0), 0.34), 0.34, k * 1.7);
    shine(strokeBlade(q, vec2(tail + 0.3, 0.0), vec2(head - 0.1, 0.0), 0.11), 0.11, k * 1.1);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float yo = (fi - 2.5) * 0.19;
      float len = 1.2 + 1.8 * hash(fi + 3.0);
      float wob = 0.14 * sin(uT * 14.0 + fi * 1.7);
      shine(strokeBlade(q, vec2(head - len, yo * 3.2 + wob), vec2(head - 0.2, yo * 0.6), 0.05), 0.05, k * 0.95);
    }
    shine(strokeBow(q, vec2(head - 0.7, 0.0), vec2(0.9, 1.25), 0.0, 1.1, 0.2), 0.2, k * 1.5);
    shine(strokeBow(q, vec2(head - 1.5, 0.0), vec2(0.8, 1.0), 0.0, 1.0, 0.11), 0.11, k * 0.9);
    shine(glintS(q, vec2(head + 0.05, 0.0), 0.8, 0.05, 0.0), 0.05, k);
  }
  burstL(q, vec2(uLen, 0.0), uT - 0.3, 1.3, 1.0);
}
`;

/** What the surge does to one body: three claws drag across it, leave burning slits, and a hot burst throws gold sparks the way of the blow. */
const LION_CLAWS = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.93, 0.62); gVif = vec3(1.0, 0.5, 0.02); gVif2 = vec3(1.0, 0.76, 0.2); gDeep = vec3(0.5, 0.15, 0.0);
  float k = 1.0 - smoothstep(0.35, 0.78, uT);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float off = (fi - 1.0) * 0.8;
    vec2 a = vec2(-1.5 + off, 1.75), b = vec2(0.9 + off, -1.75);
    float start = fi * 0.045;
    float run = out3((uT - start) / 0.07);
    vec2 head = mix(a, b, run);
    if (run > 0.02) shine(strokeBlade(p, a, head, 0.2), 0.2, (1.0 - smoothstep(0.1 + start, 0.34 + start, uT)) * 1.6);
    vec2 dir = normalize(b - a), nrm = vec2(-dir.y, dir.x);
    vec2 sg = seg(p, a, head);
    float slit = exp(-pow(sg.x / (0.035 + 0.06 * sin(3.1416 * sg.y)), 2.0)) * sin(3.1416 * sg.y);
    float slitK = smoothstep(0.12 + start, 0.2 + start, uT) * (1.0 - smoothstep(0.5, 0.8, uT)) * step(0.02, run);
    glowL(vec3(0.06, 0.02, 0.0), slit * 1.5 * slitK, 0.9);
    shine(strokeLens(p - nrm * 0.1, a + dir * 0.3, head - dir * 0.3, 0.03), 0.03, slitK * 1.0 * step(0.3, run));
    shine(strokeLens(p + nrm * 0.1, a + dir * 0.3, head - dir * 0.3, 0.03), 0.03, slitK * 1.0 * step(0.3, run));
  }
  float ti = uT - 0.14;
  burstL(p, vec2(0.1, 0.0), ti, 1.7, 1.0);
  if (ti > 0.0) shine(glintS(p, vec2(0.1, 0.0), 1.5, 0.07, 0.35), 0.07, exp(-pow(ti / 0.08, 2.0)));
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float life = 0.24 + 0.2 * hash(fi + 3.0);
    if (ti > 0.0 && ti < life) {
      float ang = (hash(fi + 1.0) - 0.5) * 1.4, sp = 2.4 + 2.6 * hash(fi + 2.0);
      vec2 dir = vec2(cos(ang), sin(ang));
      vec2 pos = vec2(0.2, 0.0) + dir * sp * ti - vec2(0.0, 3.5) * ti * ti;
      vec2 vel = dir * sp - vec2(0.0, 7.0) * ti;
      shine(strokeBlade(p, pos - normalize(vel) * 0.34, pos, 0.025), 0.025, 1.0 - ti / life);
    }
  }
}
`;

/** The floor where the surge passed: a flare of gold, spikes of light thrown up, needles running out flat. */
const LION_RIFT = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.93, 0.62); gVif = vec3(1.0, 0.5, 0.02); gVif2 = vec3(1.0, 0.76, 0.2); gDeep = vec3(0.5, 0.15, 0.0);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float ti = uT - 0.04;
  if (ti < 0.0) return;
  float k = 1.0 - smoothstep(0.22, 0.6, uT);
  float up = out3(ti / 0.12);
  glowL(gVif, (1.0 - smoothstep(0.1, 1.0, length(f) / 1.3)) * 0.55 * k, 0.3);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float x = (fi - 2.0) * 0.36 + (hash(fi + 1.0) - 0.5) * 0.1;
    float h = (0.9 + 1.1 * hash(fi + 2.0)) * up * (1.0 - 0.3 * uReduced);
    if (h > 0.05) shine(strokeLens(q, vec2(x, -0.05), vec2(x + (hash(fi + 3.0) - 0.5) * 0.2, h), 0.1), 0.1, k * 1.4);
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = 0.3 + fi * 1.0472;
    vec2 d = vec2(cos(a), sin(a));
    shine(strokeBlade(f, d * 0.2, d * (0.3 + (0.7 + 0.5 * hash(fi + 4.0)) * up), 0.04), 0.04, k * 0.9);
  }
  burstL(q, vec2(0.0, 0.4), ti, 1.0, 1.0);
}
`;

// ------------------------------------------------------------------ Paladin: Radiant Judgement

const JUDGE_COLORS = /* glsl */ `gHot = vec3(1.0, 0.97, 0.78); gVif = vec3(1.0, 0.68, 0.1); gVif2 = vec3(1.0, 0.86, 0.42); gDeep = vec3(0.55, 0.3, 0.02);`;

/** The heavens open over the zone: a crown of light forms in the sky with a halo and short rays, seven shafts fall from it to the floor, the zone lights up. */
const JUDGE_CROWN = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  ${JUDGE_COLORS}
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.5);
  float k = smoothstep(0.0, 0.08, uT) * (1.0 - smoothstep(0.9, 1.12, uT));
  float H = 4.0;
  vec2 e = vec2(p.x, (g - H) * 2.6);
  float R = 2.3 * open;
  glowL(gVif2, exp(-dot(e, e) / 5.0) * 0.5 * k * open, 0.2);
  for (int j = 0; j < 2; j++) {
    float fj = float(j);
    float rr = R * (1.0 - 0.38 * fj);
    float tw = (fj < 0.5 ? 1.0 : -1.0) * uT * 0.5 * (1.0 - uReduced);
    shine(strokeBow(e, vec2(0.0), vec2(rr), 1.5708 + tw, 1.57, 0.15 - 0.06 * fj), 0.15 - 0.06 * fj, k * 1.4);
    shine(strokeBow(e, vec2(0.0), vec2(rr), -1.5708 + tw, 1.57, 0.15 - 0.06 * fj), 0.15 - 0.06 * fj, k * 1.4);
  }
  for (int i = 0; i < 16; i++) {
    float fi = float(i);
    float a = fi * 0.3927 + 0.1;
    vec2 d = vec2(cos(a), sin(a));
    float len = (0.35 + 0.5 * mod(fi, 2.0) + 0.15 * hash(fi + 3.0)) * open;
    shine(strokeLens(e, d * (R + 0.12), d * (R + 0.12 + len), 0.04), 0.04, k * 0.95);
  }
  shine(glintS(q, vec2(0.0, H), 1.3, 0.07, 0.0), 0.07, k * open * (0.7 + 0.3 * sin(uT * 14.0)));
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float x = (fi - 3.0) * 0.8;
    float reveal = out3((uT - 0.28 - 0.04 * abs(fi - 3.0)) / 0.32);
    float yEnd = mix(H, 0.2, reveal);
    float w = i == 3 ? 0.13 : 0.075;
    if (reveal > 0.02) shine(strokeBlade(q, vec2(x * 0.7, H - 0.1), vec2(x, yEnd), w), w, k * 1.2);
  }
  float zone = smoothstep(0.3, 0.6, uT);
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(f) / 2.6)) * 0.45 * zone * k, 0.3);
  float rr = 2.5 * out3((uT - 0.1) / 0.4);
  shine(strokeBow(f, vec2(0.0), vec2(rr), 1.5708, 1.57, 0.07), 0.07, k * 1.0 * step(0.1, uT));
  shine(strokeBow(f, vec2(0.0), vec2(rr), -1.5708, 1.57, 0.07), 0.07, k * 1.0 * step(0.1, uT));
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 3.8;
    float y = 0.3 + mod(uT * (0.8 + hash(fi + 2.0)) + hash(fi + 3.0) * 3.0, 1.0) * 4.2;
    shine(glintS(q, vec2(x, y), 0.1 + 0.1 * hash(fi + 3.0), 0.013, 0.0), 0.013, k * step(0.25, uT) * (0.5 + 0.5 * sin(uT * 12.0 + fi * 2.0)));
  }
}
`;

/** The judgement: a column of light drops from the sky onto the zone, a cross flares at its foot, needles run out on the floor, sparks and feathers rise. */
const JUDGE_COLUMN = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  ${JUDGE_COLORS}
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float ti = uT - 0.15;
  float fall = out3(uT / 0.15);
  float k = 1.0 - smoothstep(0.3, 0.7, uT);
  float tip = mix(10.4, 0.1, fall);
  shine(strokeBlade(q, vec2(0.0, 10.6), vec2(0.0, tip), 0.5), 0.5, k * 1.15);
  shine(strokeBlade(q, vec2(0.0, 10.4), vec2(0.0, tip + 0.1), 0.2), 0.2, k * 1.0);
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? -1.0 : 1.0;
    float t2 = mix(9.0, 0.1, out3((uT - 0.02) / 0.15));
    shine(strokeBlade(q, vec2(sg * 1.3, 9.4), vec2(sg * 1.3, t2), 0.16), 0.16, k * 0.9 * step(0.02, uT));
  }
  vec2 d0 = q - vec2(0.0, 0.8);
  glowL(gVif2, exp(-dot(d0, d0) / 1.0) * 0.3 * smoothstep(0.1, 0.17, uT) * k, 0.3);
  burstL(q, vec2(0.0, 0.9), ti, 1.5, 0.8);
  if (ti > 0.0) {
    float cx = exp(-pow(ti / 0.1, 2.0));
    shine(glintS(q, vec2(0.0, 0.9), 3.0, 0.09, 0.0), 0.09, cx * 1.2);
    float spread = out3(ti / 0.2);
    float rk = 1.0 - smoothstep(0.08, 0.42, ti);
    glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(f) / (0.6 + 2.6 * spread))) * 0.6 * rk, 0.3);
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float a = 0.2 + fi * 0.6283;
      vec2 d = vec2(cos(a), sin(a));
      shine(strokeBlade(f, d * 0.3, d * (0.3 + (1.8 + 1.4 * hash(fi + 4.0)) * spread), 0.05), 0.05, rk * 1.1);
    }
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      float x = (hash(fi + 1.0) - 0.5) * 3.2;
      float y = 0.3 + (ti - 0.04 * hash(fi + 8.0)) * (2.2 + 2.0 * hash(fi + 2.0)) * (1.0 - 0.4 * uReduced);
      float life = 1.0 - smoothstep(0.3, 0.6, ti);
      if (y > 0.3 && y < 5.5) shine(strokeLens(q, vec2(x, y), vec2(x + 0.12 * sin(y * 3.0 + fi), y + 0.4), 0.045), 0.045, life * 1.0);
    }
  }
}
`;

/** The blow on one foe: a lance of light through the body from above and a cross of flare. */
const JUDGE_SMITE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  ${JUDGE_COLORS}
  float k = 1.0 - smoothstep(0.2, 0.52, uT);
  float tip = mix(2.4, -0.9, out3(uT / 0.07));
  shine(strokeBlade(p, vec2(0.0, 2.4), vec2(0.0, tip), 0.28), 0.28, k * 1.5);
  float ti = uT - 0.05;
  burstL(p, vec2(0.0), ti, 1.4, 1.0);
  if (ti > 0.0) shine(glintS(p, vec2(0.0), 1.4, 0.07, 0.0), 0.07, exp(-pow(ti / 0.09, 2.0)));
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = 0.3 + fi * 1.0472;
    vec2 d = vec2(cos(a), sin(a));
    shine(strokeBlade(p, d * 0.2, d * (0.3 + (0.8 + 0.4 * hash(fi + 4.0)) * out3(ti / 0.1)), 0.05), 0.05, k * 1.1 * step(0.0, ti));
  }
}
`;

/** The mending on one ally: rings of green-gold light climb the body, fine filaments rise, a small halo crowns the head and the floor glows. */
const JUDGE_MEND = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 1.0, 0.85); gVif = vec3(0.45, 0.95, 0.4); gVif2 = vec3(0.8, 1.0, 0.55); gDeep = vec3(0.05, 0.35, 0.1);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float k = (1.0 - smoothstep(0.55, 0.95, uT)) * smoothstep(0.0, 0.06, uT);
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(f) / 1.3)) * 0.5 * k, 0.25);
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    float age = uT - fj * 0.1;
    float y = out3(age / 0.5) * 2.2;
    float rk = smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.35, 0.55, age)) * (1.0 - 0.2 * fj);
    vec2 e = vec2(p.x, (g - y) * 2.6);
    shine(strokeBow(e, vec2(0.0), vec2(0.95 - 0.1 * y), 1.5708, 1.57, 0.045), 0.045, rk);
    shine(strokeBow(e, vec2(0.0), vec2(0.95 - 0.1 * y), -1.5708, 1.57, 0.045), 0.045, rk);
  }
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float x = (fi - 3.0) * 0.26;
    float y0 = mod(uT * (0.9 + 0.5 * hash(fi + 1.0)) + hash(fi + 2.0), 1.0) * 2.0;
    shine(strokeBlade(q, vec2(x, y0), vec2(x + 0.03 * sin(fi), y0 + 0.65), 0.035), 0.035, k * 0.95 * smoothstep(0.04, 0.2, uT));
  }
  float hk = smoothstep(0.3, 0.5, uT) * k;
  vec2 e = vec2(p.x, (g - 2.5) * 3.0);
  shine(strokeBow(e, vec2(0.0), vec2(0.5), 1.5708, 1.57, 0.04), 0.04, hk);
  shine(strokeBow(e, vec2(0.0), vec2(0.5), -1.5708, 1.57, 0.04), 0.04, hk);
  shine(glintS(q, vec2(0.0, 2.5), 0.5, 0.03, 0.0), 0.03, hk * (0.7 + 0.3 * sin(uT * 12.0)));
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 1.4;
    float y = 0.4 + mod(uT * (0.7 + hash(fi + 2.0)) + hash(fi + 3.0), 1.0) * 2.2;
    shine(glintS(q, vec2(x, y), 0.1, 0.012, 0.0), 0.012, k * step(0.1, uT) * (0.5 + 0.5 * sin(uT * 11.0 + fi * 2.0)));
  }
}
`;

// ------------------------------------------------------------------ Dark Knight: Devouring Eclipse

const ECLIPSE_COLORS = /* glsl */ `gHot = vec3(0.97, 0.84, 1.0); gVif = vec3(0.55, 0.14, 0.92); gVif2 = vec3(0.8, 0.32, 1.0); gDeep = vec3(0.12, 0.0, 0.3);`;

/** The knight draws the dark to him: violet threads wind in from round him, two thin crescents orbit his body, a flare at the chest. */
const ECLIPSE_GATHER = /* glsl */ `${LIGHT}${STREAM}
void draw(vec2 p) {
  ${ECLIPSE_COLORS}
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  vec2 chest = vec2(0.0, 1.2);
  float k = (1.0 - smoothstep(0.95, 1.3, uT)) * smoothstep(0.0, 0.06, uT);
  float absorb = out3((uT - 0.6) / 0.3);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float a = fi * 0.8976 + 0.4;
    float rr = 2.0 + 0.4 * hash(fi + 1.0);
    vec2 from = vec2(rr * cos(a), clamp(1.2 + rr * sin(a) * 0.6, 0.3, 2.9));
    float u1 = out3((uT - 0.03 * fi) / 0.55);
    float u0 = mix(max(u1 - 0.55, 0.0), 0.97, absorb);
    if (u1 - u0 > 0.03) shine(streamIn(q, from, chest, mod(fi, 2.0) < 1.0 ? 2.2 : -2.2, u0, u1, 0.2), 0.2, k * 1.4);
  }
  float spin = uT * 5.0 * (1.0 - 0.7 * uReduced);
  for (int j = 0; j < 2; j++) {
    float fj = float(j);
    vec2 e = vec2(p.x, (g - 1.2) * (1.8 + 0.6 * fj));
    float dir = fj < 0.5 ? 1.0 : -1.0;
    float head = dir * spin + fj * 3.1416;
    shine(strokeArc(e, vec2(0.0), vec2(1.3 + 0.35 * fj), head - 2.4 * dir, head, 0.1), 0.1, k * 1.3 * smoothstep(0.1, 0.3, uT) * (1.0 - absorb));
  }
  glowL(vec3(0.02, 0.0, 0.05), (1.0 - smoothstep(0.3, 1.0, length(f) / 1.6)) * 0.7 * k * smoothstep(0.1, 0.4, uT), 0.8);
  float ts = uT - 0.78;
  burstL(q, chest, ts, 1.3, 1.0);
  if (ts > 0.0) shine(glintS(q, chest, 0.9, 0.05, 0.3), 0.05, exp(-pow(ts / 0.08, 2.0)));
}
`;

/** The black sun: it rises over the zone with a violet corona, drinks threads of light and shadow, then falls and shrinks to a point on the zone. */
const ECLIPSE_SUN = /* glsl */ `${LIGHT}${STREAM}
void draw(vec2 p) {
  ${ECLIPSE_COLORS}
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float rise = out3(uT / 0.75);
  float fall = out3((uT - 0.85) / 0.19);
  float k = smoothstep(0.0, 0.1, uT) * (1.0 - smoothstep(1.02, 1.12, uT));
  float yc = mix(1.3, 4.0, rise) * (1.0 - fall) + 1.0 * fall;
  float rs = (1.35 + 0.6 * out3(uT / 0.85)) * (1.0 - 0.8 * fall);
  vec2 c = vec2(0.0, yc);
  vec2 d = q - c;
  float pool = smoothstep(0.05, 0.45, uT);
  float pr = 2.6 * out3(uT / 0.5);
  glowL(vec3(0.02, 0.0, 0.05), (1.0 - smoothstep(0.55, 1.0, length(f) / pr)) * 0.8 * pool * k, 0.85);
  shine(strokeBow(f, vec2(0.0), vec2(pr), 1.5708, 1.57, 0.07), 0.07, k * pool * 1.1);
  shine(strokeBow(f, vec2(0.0), vec2(pr), -1.5708, 1.57, 0.07), 0.07, k * pool * 1.1);
  glowL(gVif, exp(-dot(d, d) / (rs * rs * 4.0)) * 0.55 * k, 0.2);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a = fi * 0.7854 + 0.3;
    vec2 from = c + vec2(4.6 * cos(a), 3.2 * sin(a));
    float u1 = out3((uT - 0.15 - 0.03 * fi) / 0.6);
    float u0 = mix(max(u1 - 0.5, 0.0), 0.97, out3((uT - 0.7) / 0.2));
    if (u1 - u0 > 0.03) shine(streamIn(q, from, c, mod(fi, 2.0) < 1.0 ? 1.6 : -1.6, u0, u1, 0.1), 0.1, k * 1.0);
  }
  glowL(vec3(0.0, 0.0, 0.02), discL(q, c, vec2(rs), 0.06) * k, 0.97);
  shine(strokeBow(q - c, vec2(0.0), vec2(rs * 1.02), 1.5708, 1.57, 0.1), 0.1, k * 1.5);
  shine(strokeBow(q - c, vec2(0.0), vec2(rs * 1.02), -1.5708, 1.57, 0.1), 0.1, k * 1.5);
  float pulse = 0.6 + 0.4 * sin(uT * 9.0 * (1.0 - 0.7 * uReduced));
  for (int i = 0; i < 22; i++) {
    float fi = float(i);
    float a = fi * 0.2856 + 0.08 * hash(fi);
    vec2 dir = vec2(cos(a), sin(a));
    float len = (0.28 + 0.55 * hash(fi + 2.0)) * (0.55 + 0.45 * pulse) * (1.0 - 0.5 * fall);
    shine(strokeLens(q - c, dir * (rs + 0.05), dir * (rs + 0.05 + len), 0.04), 0.045, k * 1.0);
  }
}
`;

/** The blow of the collapse: a white-violet point flares, long needles of violet fly out of it, the dark pool of the floor races outward and tears into black cracks. */
const ECLIPSE_BLAST = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  ${ECLIPSE_COLORS}
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float ti = uT - 0.05;
  if (ti < -0.04) return;
  float k = 1.0 - smoothstep(0.3, 0.75, uT);
  float spread = out3(max(ti, 0.0) / 0.18);
  float R = 0.6 + 2.6 * spread;
  glowL(vec3(0.02, 0.0, 0.05), (1.0 - smoothstep(0.5, 1.0, length(f) / R)) * 0.85 * (1.0 - smoothstep(0.3, 0.7, uT)), 0.9);
  shine(strokeBow(f, vec2(0.0), vec2(R), 1.5708, 1.57, 0.1), 0.1, k * 1.4);
  shine(strokeBow(f, vec2(0.0), vec2(R), -1.5708, 1.57, 0.1), 0.1, k * 1.4);
  burstL(q, vec2(0.0, 1.1), ti, 2.2, 1.0);
  if (ti > 0.0) shine(glintS(q, vec2(0.0, 1.1), 2.2, 0.08, 0.0), 0.08, exp(-pow(ti / 0.09, 2.0)));
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float a = fi * 0.5236 + 0.2 * hash(fi);
    vec2 dir = vec2(cos(a), sin(a));
    float len = (1.4 + 1.6 * hash(fi + 4.0)) * spread;
    if (ti > 0.0) shine(strokeBlade(q, vec2(0.0, 1.1) + dir * 0.2, vec2(0.0, 1.1) + dir * len, 0.07), 0.07, k * 1.3);
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = 0.4 + fi * 1.0472;
    vec2 dir = vec2(cos(a), sin(a));
    float len = (1.2 + 1.0 * hash(fi + 7.0)) * spread;
    float s = 1.0 - smoothstep(0.2, 0.6, uT);
    glowL(vec3(0.0, 0.0, 0.02), exp(-pow(seg(f, dir * 0.15, dir * len).x / 0.07, 2.0)) * s * step(0.0, ti), 0.9);
  }
}
`;

/** What the eclipse does to one victim: a small black hole closes on the chest with its rim of violet, threads wind into it, a needle of light is pulled up toward the sun. */
const ECLIPSE_BITE = /* glsl */ `${LIGHT}${STREAM}
void draw(vec2 p) {
  ${ECLIPSE_COLORS}
  float k = 1.0 - smoothstep(0.35, 0.7, uT);
  float grow = out3(uT / 0.1);
  float r = 0.62 * grow * (1.0 - 0.3 * smoothstep(0.2, 0.4, uT));
  glowL(vec3(0.0, 0.0, 0.02), discL(p, vec2(0.0), vec2(r), 0.08) * k, 0.95);
  shine(strokeBow(p, vec2(0.0), vec2(r * 1.05), 1.5708, 1.57, 0.09), 0.09, k * 1.5);
  shine(strokeBow(p, vec2(0.0), vec2(r * 1.05), -1.5708, 1.57, 0.09), 0.09, k * 1.5);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float a = fi * 1.2566 + 0.4;
    vec2 from = vec2(1.5 * cos(a), 1.5 * sin(a));
    float u1 = out3((uT - 0.02 * fi) / 0.2);
    float u0 = mix(max(u1 - 0.6, 0.0), 0.97, out3((uT - 0.22) / 0.14));
    if (u1 - u0 > 0.03) shine(streamIn(p, from, vec2(0.0), mod(fi, 2.0) < 1.0 ? 2.0 : -2.0, u0, u1, 0.07), 0.07, k * 1.2);
  }
  float lift = out3((uT - 0.08) / 0.2);
  if (lift > 0.02) shine(strokeBlade(p, vec2(0.0, 0.5), vec2(0.0, 0.5 + 3.2 * lift), 0.09), 0.09, k * 1.3);
  float ti = uT - 0.08;
  shine(glintS(p, vec2(0.0), 0.9, 0.05, 0.4), 0.05, exp(-pow(ti / 0.07, 2.0)));
}
`;

/** Life drawn out of a victim into the knight: three strands of blood-red light wind along the line, the head arrives as a flare. */
const ECLIPSE_DRAIN = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.6, 0.52); gVif = vec3(0.85, 0.0, 0.08); gVif2 = vec3(1.0, 0.18, 0.1); gDeep = vec3(0.35, 0.0, 0.02);
  float x = p.x + uLen * 0.5;
  float run = out3(uT / 0.4);
  float head = uLen * run;
  float tail = mix(0.0, uLen, smoothstep(0.25, 0.62, uT));
  float k = 1.0 - smoothstep(0.5, 0.8, uT);
  float env = sin(3.1416 * clamp(x / max(uLen, 0.1), 0.0, 1.0));
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float wob = (0.3 + 0.1 * fi) * env * sin(x * 2.4 - uT * 9.0 * (1.0 - 0.7 * uReduced) + fi * 2.1);
    vec2 q = vec2(x, p.y - wob + (fi - 1.0) * 0.1);
    float hd = head - 0.15 * fi;
    if (hd - tail > 0.05) shine(strokeBlade(q, vec2(tail, 0.0), vec2(hd, 0.0), 0.15 - 0.03 * fi), 0.15 - 0.03 * fi, k * (1.4 - 0.2 * fi));
  }
  vec2 q0 = vec2(x, p.y);
  float ts = uT - 0.4;
  burstL(q0, vec2(uLen, 0.0), ts, 1.2, 1.0);
  if (ts > 0.0) shine(glintS(q0, vec2(uLen, 0.0), 0.9, 0.05, 0.3), 0.05, exp(-pow(ts / 0.08, 2.0)));
  glowL(gVif, exp(-pow((x - uLen) / 0.9, 2.0) - q0.y * q0.y / 0.6) * 0.5 * smoothstep(0.36, 0.5, uT) * k, 0.3);
}
`;

// ------------------------------------------------------------------ Lancer: Firmament Lance

const LANCE_COLORS = /* glsl */ `gHot = vec3(0.78, 0.93, 1.0); gVif = vec3(0.04, 0.45, 1.0); gVif2 = vec3(0.35, 0.72, 1.0); gDeep = vec3(0.0, 0.1, 0.55);`;

/** The lancer raises his spear to the sky: a thin shaft of azure light falls from a constellation of five stars onto the point of the spear, and a spiral of light climbs it. */
const LANCE_RAISE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  ${LANCE_COLORS}
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 3.0);
  float k = smoothstep(0.0, 0.08, uT) * (1.0 - smoothstep(0.62, 0.84, uT));
  float fall = out3((uT - 0.04) / 0.34);
  float H = 6.2;
  float yEnd = mix(H, 2.2, fall);
  shine(strokeBlade(q, vec2(0.0, H), vec2(0.0, yEnd), 0.2), 0.2, k * 1.5);
  shine(strokeBlade(q, vec2(0.12, H - 0.4), vec2(0.12, yEnd + 0.3), 0.04), 0.04, k * 0.9);
  shine(strokeBlade(q, vec2(-0.12, H - 0.4), vec2(-0.12, yEnd + 0.3), 0.04), 0.04, k * 0.9);
  vec2 stars[5];
  stars[0] = vec2(-1.7, 4.2); stars[1] = vec2(-0.8, 5.3); stars[2] = vec2(0.0, 5.9); stars[3] = vec2(1.1, 5.2); stars[4] = vec2(1.9, 4.3);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float on = smoothstep(0.0, 0.2, uT - fi * 0.04);
    shine(glintS(q, stars[i], 0.45 + 0.15 * hash(fi), 0.03, 0.0), 0.03, k * on * (0.7 + 0.3 * sin(uT * 10.0 + fi * 2.0)) * 1.3);
    if (i < 4) shine(strokeLens(q, stars[i], stars[i + 1], 0.022), 0.022, k * on * 0.8 * smoothstep(0.1, 0.3, uT));
  }
  float spin = uT * 7.0 * (1.0 - 0.6 * uReduced);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float y = 0.8 + 1.6 * hash(fi + 1.0) + mod(uT * 2.2 + hash(fi + 2.0), 1.0) * 3.0;
    float ang = spin + fi * 1.9;
    float x = 0.5 * sin(ang) * (1.0 - 0.5 * smoothstep(3.0, 5.5, y));
    if (y < 5.6 && y > 1.2) shine(strokeLens(q, vec2(x, y), vec2(x + 0.04, y + 0.22), 0.03), 0.03, k * 0.95 * smoothstep(0.08, 0.2, uT));
  }
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(f) / 1.6)) * 0.35 * k, 0.25);
  float ts = uT - 0.5;
  vec2 tip = vec2(0.0, 2.2);
  burstL(q, tip, ts, 1.1, 1.0);
  shine(glintS(q, tip, 1.5, 0.06, 0.0), 0.06, exp(-pow(ts / 0.1, 2.0)));
}
`;

/** The thrust: one needle of azure light with a cross of light at its head runs the whole line, stars twinkle along it, lightning crackles round it afterwards. */
const LANCE_LINE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  ${LANCE_COLORS}
  float x = p.x + uLen * 0.5;
  vec2 q = vec2(x, p.y);
  float reach = uLen + 1.6;
  float head = reach * out3(uT / 0.08);
  float tail = mix(0.2, reach - 0.3, smoothstep(0.1, 0.4, uT));
  float k = 1.0 - smoothstep(0.24, 0.52, uT);
  float lk = 1.0 - smoothstep(0.35, 0.8, uT);
  if (head - tail > 0.05) {
    shine(strokeBlade(q, vec2(tail, 0.0), vec2(head, 0.0), 0.24), 0.24, k * 1.7);
    shine(strokeBlade(q, vec2(tail + 0.3, 0.0), vec2(head - 0.1, 0.0), 0.07), 0.07, k * 1.2);
    shine(strokeBlade(q, vec2(head - 1.4, 0.3), vec2(head - 0.35, 0.05), 0.04), 0.04, k * 0.9);
    shine(strokeBlade(q, vec2(head - 1.4, -0.3), vec2(head - 0.35, -0.05), 0.04), 0.04, k * 0.9);
  }
  shine(glintS(q, vec2(head + 0.04, 0.0), 1.1, 0.045, 0.0), 0.045, k * 1.2);
  float line = step(0.0, x) * step(x, head);
  glowL(gVif, line * exp(-q.y * q.y / 0.12) * 0.5 * lk, 0.3);
  shine(strokeLens(q, vec2(0.0, 0.0), vec2(max(head, 0.1), 0.0), 0.035), 0.035, lk * 1.0 * step(0.05, head));
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float sx = 0.5 + fi * (uLen - 0.2) / 5.0;
    float on = smoothstep(0.0, 0.08, head - sx) * lk;
    float tw = 0.5 + 0.5 * sin(uT * 14.0 + fi * 2.3);
    shine(glintS(q, vec2(sx, 0.0), 0.32 + 0.12 * hash(fi), 0.02, 0.0), 0.02, on * (0.5 + 0.7 * tw));
  }
  float ti = uT - 0.08;
  float zk = smoothstep(0.0, 0.05, ti) * (1.0 - smoothstep(0.18, 0.6, ti));
  float tt = floor(uT * 26.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float jag = (noise(vec2(x * 3.2 + fi * 4.0, tt)) - 0.5) * 0.9 * (0.6 + 0.4 * sin(x * 1.1 + fi));
    vec2 z = vec2(x, p.y - jag);
    float hz = head * (0.55 + 0.15 * fi);
    if (ti > 0.0) shine(strokeLens(z, vec2(0.3, 0.0), vec2(max(hz, 0.4), 0.0), 0.028), 0.028, zk * (1.1 - 0.2 * fi) * step(0.0, ti));
  }
  burstL(q, vec2(head - 0.4, 0.0), uT - 0.08, 1.0, 0.9);
}
`;

/** One star falls from the sky onto one cell of the line: a thin needle of azure, a flare of floor and two small shocks. */
const LANCE_FALL = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  ${LANCE_COLORS}
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 3.0);
  float k = 1.0 - smoothstep(0.18, 0.48, uT);
  float tip = mix(7.6, 0.1, out3(uT / 0.06));
  shine(strokeBlade(q, vec2(0.0, 7.6), vec2(0.0, tip), 0.14), 0.14, k * 1.4);
  float ti = uT - 0.05;
  burstL(q, vec2(0.0, 0.5), ti, 0.9, 1.0);
  if (ti > 0.0) {
    shine(glintS(q, vec2(0.0, 0.5), 0.9, 0.05, 0.0), 0.05, exp(-pow(ti / 0.07, 2.0)));
    float r = 0.3 + 1.0 * out3(ti / 0.2);
    float rk = 1.0 - smoothstep(0.08, 0.3, ti);
    shine(strokeBow(f, vec2(0.0), vec2(r), 1.5708, 1.57, 0.05), 0.05, rk * 1.1);
    shine(strokeBow(f, vec2(0.0), vec2(r), -1.5708, 1.57, 0.05), 0.05, rk * 1.1);
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float a = 0.5 + fi * 1.2566;
      vec2 d = vec2(cos(a), sin(a));
      shine(strokeBlade(q, d * 0.15 + vec2(0.0, 0.3), d * (0.25 + (0.5 + 0.3 * hash(fi + 4.0)) * out3(ti / 0.1)) + vec2(0.0, 0.3), 0.035), 0.035, k);
    }
  }
}
`;

/** What the lance does to one body: a cross of azure flare, a needle through the chest and sparks thrown the way of the blow. */
const LANCE_PIERCE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  ${LANCE_COLORS}
  float k = 1.0 - smoothstep(0.2, 0.5, uT);
  float run = out3(uT / 0.06);
  shine(strokeBlade(p, vec2(-1.6, 0.0), vec2(mix(-1.6, 1.7, run), 0.0), 0.14), 0.14, k * 1.4);
  burstL(p, vec2(0.0), uT - 0.03, 1.5, 1.0);
  float ti = uT - 0.03;
  if (ti > 0.0) {
    float cx = exp(-pow(ti / 0.1, 2.0));
    shine(glintS(p, vec2(0.0), 1.7, 0.06, 0.0), 0.06, cx * 1.2);
    shine(strokeLens(p, vec2(0.0, -1.2), vec2(0.0, 1.2), 0.05), 0.05, cx);
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float life = 0.22 + 0.2 * hash(fi + 3.0);
    if (ti > 0.0 && ti < life) {
      float ang = (hash(fi + 1.0) - 0.5) * 1.1, sp = 2.6 + 2.4 * hash(fi + 2.0);
      vec2 dir = vec2(cos(ang), sin(ang));
      vec2 pos = vec2(0.2, 0.0) + dir * sp * ti;
      shine(strokeBlade(p, pos - dir * 0.4, pos, 0.025), 0.025, 1.0 - ti / life);
    }
  }
}
`;

export const ULTIMATE_FRONTLINE_SHAPES: readonly DrawnShape[] = [
  { id: 'lionRoar', width: 6.4, height: 4.8, duration: 0.9, mode: 'flip', body: LION_ROAR },
  { id: 'lionSurge', width: 3.8, height: 3.6, duration: 0.85, mode: 'span', body: LION_SURGE },
  { id: 'lionClaws', width: 4.6, height: 4.2, duration: 0.85, mode: 'flip', body: LION_CLAWS },
  { id: 'lionRift', width: 3.2, height: 4.6, duration: 0.65, mode: 'upright', lift: 1.5, body: LION_RIFT },
  { id: 'judgeCrown', width: 9.0, height: 9.6, duration: 1.15, mode: 'upright', lift: 3.3, body: JUDGE_CROWN },
  { id: 'judgeColumn', width: 6.4, height: 12.0, duration: 0.95, mode: 'upright', lift: 5.1, body: JUDGE_COLUMN },
  { id: 'judgeSmite', width: 3.2, height: 4.4, duration: 0.6, mode: 'upright', body: JUDGE_SMITE },
  { id: 'judgeMend', width: 3.2, height: 5.0, duration: 1.0, mode: 'upright', lift: 1.7, body: JUDGE_MEND },
  { id: 'eclipseGather', width: 5.0, height: 5.0, duration: 1.3, mode: 'upright', lift: 1.6, body: ECLIPSE_GATHER },
  { id: 'eclipseSun', width: 10.0, height: 10.0, duration: 1.15, mode: 'upright', lift: 3.6, body: ECLIPSE_SUN },
  { id: 'eclipseBlast', width: 8.0, height: 8.0, duration: 0.85, mode: 'upright', lift: 3.2, body: ECLIPSE_BLAST },
  { id: 'eclipseBite', width: 3.6, height: 5.2, duration: 0.8, mode: 'upright', body: ECLIPSE_BITE },
  { id: 'eclipseDrain', width: 3.6, height: 3.0, duration: 0.95, mode: 'span', body: ECLIPSE_DRAIN },
  { id: 'lanceRaise', width: 5.0, height: 11.0, duration: 0.9, mode: 'upright', lift: 4.4, body: LANCE_RAISE },
  { id: 'lanceLine', width: 4.2, height: 3.2, duration: 0.85, mode: 'span', body: LANCE_LINE },
  { id: 'lanceFall', width: 2.6, height: 8.0, duration: 0.55, mode: 'upright', lift: 3.2, body: LANCE_FALL },
  { id: 'lancePierce', width: 3.8, height: 3.4, duration: 0.6, mode: 'flip', body: LANCE_PIERCE },
];
