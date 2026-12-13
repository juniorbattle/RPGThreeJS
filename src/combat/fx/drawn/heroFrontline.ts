import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * The non-ultimate skills of the frontline heroes, drawn in the light style (OD-2026-12-08-A): Whirl (Warrior), Holy Strike and
 * Interpose (Paladin), Cursed Blade and Blood Pact (Dark Knight), Long Thrust, Haft Recoil and Griffon Jump (Lancer). Every shape
 * that draws on the floor has a plane with room below the ground: the room is half the plane's height minus its lift, and it must
 * hold the floor ellipse (radius / squash) plus the stroke.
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
`;

// ------------------------------------------------------------------ Warrior: Whirl

/** The whirl round the caster: three blades of gold light circling at the chest, three lower and counter-turning, a twisting funnel of wind, then one shock ring. */
const WHIRL = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.93, 0.62); gVif = vec3(1.0, 0.5, 0.02); gVif2 = vec3(1.0, 0.76, 0.2); gDeep = vec3(0.5, 0.15, 0.0);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float k = 1.0 - smoothstep(0.4, 0.82, uT);
  float on = smoothstep(0.0, 0.05, uT);
  float spin = TAU_L * mix(1.55, 0.8, uReduced) * out3(uT / 0.34);
  vec2 f = vec2(p.x, g * 2.8);
  glowL(gVif, (1.0 - smoothstep(0.3, 1.0, length(f) / 2.4)) * 0.3 * k * on, 0.25);
  vec2 e = vec2(p.x, (g - 1.1) * 2.2);
  for (int i = 0; i < 3; i++) {
    float head = spin + float(i) * 2.094;
    shine(strokeArc(e, vec2(0.0), vec2(1.85), head - 2.1, head, 0.38), 0.38, k * on * 1.6);
    vec2 tip = vec2(1.85 * cos(head), 1.1 + 1.85 * sin(head) / 2.2);
    shine(glintS(q, tip, 0.55, 0.035, 0.0), 0.035, k * on * (1.0 - smoothstep(0.28, 0.4, uT)));
  }
  vec2 e2 = vec2(p.x, (g - 0.15) * 2.8);
  for (int i = 0; i < 3; i++) {
    float head = -spin * 0.85 + float(i) * 2.094;
    shine(strokeArc(e2, vec2(0.0), vec2(2.4), head + 1.7, head, 0.28), 0.28, k * on * 1.2);
  }
  float funnel = out3(uT / 0.3) * 2.7;
  for (int i = 0; i < 2; i++) {
    shine(strokeWave(q, 0.0, spin * 1.3 + float(i) * 3.1416, funnel, 0.15, 1.1, 2.4), 0.15, k * on * 0.8);
  }
  float ts = uT - 0.26;
  if (ts > 0.0) {
    float r = 0.8 + 1.6 * out3(ts / 0.3);
    float rk = 1.0 - smoothstep(0.1, 0.36, ts);
    shine(strokeBow(f, vec2(0.0), vec2(r), 1.5708, 1.57, 0.08), 0.08, rk * 1.2);
    shine(strokeBow(f, vec2(0.0), vec2(r), -1.5708, 1.57, 0.08), 0.08, rk * 1.2);
  }
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float a = hash(fi + 1.0) * TAU_L;
    float rs = 1.2 + 1.0 * hash(fi + 2.0);
    float rise = 0.1 + (uT - 0.04) * (1.4 + 1.0 * hash(fi + 3.0)) * (1.0 - 0.5 * uReduced);
    vec2 c = vec2(rs * cos(a), rise + rs * sin(a) / 2.8);
    if (uT > 0.04 && rise < 2.6) shine(strokeLens(q, c, c + vec2(0.03, 0.26), 0.04), 0.04, k * 1.1);
  }
}
`;

/** What the whirl does to one foe: a wide crescent cut across the body, a white-hot contact burst, gold sparks thrown the way of the blow. */
const WHIRL_CUT = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.93, 0.62); gVif = vec3(1.0, 0.5, 0.02); gVif2 = vec3(1.0, 0.76, 0.2); gDeep = vec3(0.5, 0.15, 0.0);
  float k = 1.0 - smoothstep(0.2, 0.5, uT);
  float sweep = out3(uT / 0.07);
  vec2 c = vec2(0.0, -1.35);
  float a1 = mix(2.35, 0.8, sweep);
  if (sweep > 0.02) {
    shine(strokeArc(p, c, vec2(1.8), 2.35, a1, 0.2), 0.2, k * 1.5);
    shine(strokeArc(p, c, vec2(2.15), mix(2.35, a1, 0.4), a1, 0.06), 0.06, k);
  }
  float ti = uT - 0.04;
  burstL(p, vec2(0.15, 0.1), ti, 1.3, 1.0);
  if (ti > 0.0) shine(glintS(p, vec2(0.15, 0.1), 1.0, 0.05, 0.4), 0.05, exp(-pow(ti / 0.07, 2.0)));
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float life = 0.22 + 0.2 * hash(fi + 3.0);
    if (ti > 0.0 && ti < life) {
      float ang = (hash(fi + 1.0) - 0.5) * 1.8 + 0.2, sp = 2.0 + 2.2 * hash(fi + 2.0);
      vec2 dir = vec2(cos(ang), sin(ang));
      vec2 pos = vec2(0.2, 0.1) + dir * sp * ti - vec2(0.0, 3.5) * ti * ti;
      vec2 vel = dir * sp - vec2(0.0, 7.0) * ti;
      shine(strokeBlade(p, pos - normalize(vel) * 0.3, pos, 0.025), 0.025, 1.0 - ti / life);
    }
  }
}
`;

// ------------------------------------------------------------------ Paladin: Holy Strike and Interpose

/** A blade of light falls point down onto the target, a cross of light at the hit, two lighter blades beside it, rings and rays on the floor. */
const HOLY_STRIKE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.97, 0.78); gVif = vec3(1.0, 0.68, 0.1); gVif2 = vec3(1.0, 0.86, 0.42); gDeep = vec3(0.55, 0.3, 0.02);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float ti = uT - 0.1;
  float k = 1.0 - smoothstep(0.32, 0.66, uT);
  float tip = uT < 0.1 ? mix(5.2, 1.0, out3(uT / 0.1)) : mix(1.0, 0.06, out3(ti / 0.14));
  shine(strokeBlade(q, vec2(0.0, 5.2), vec2(0.0, tip), 0.34), 0.34, k * 1.5);
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? -1.0 : 1.0;
    float head = mix(4.4, 1.7, out3((uT - 0.03) / 0.1));
    shine(strokeBlade(q, vec2(sg * 0.62, 4.4), vec2(sg * 0.62, head), 0.1), 0.1, k * 0.95 * step(0.03, uT));
  }
  burstL(q, vec2(0.0, 1.0), ti, 1.5, 1.0);
  if (ti > 0.0) shine(glintS(q, vec2(0.0, 1.0), 1.3, 0.07, 0.0), 0.07, exp(-pow(ti / 0.09, 2.0)));
  glowL(gVif2, (1.0 - smoothstep(0.1, 1.0, length(f) / 1.6)) * 0.4 * smoothstep(0.0, 0.1, uT) * k, 0.3);
  for (int i = 0; i < 2; i++) {
    float age = ti - 0.02 - float(i) * 0.07;
    if (age > 0.0) {
      float r = 0.4 + 1.3 * out3(age / 0.3);
      float rk = (1.0 - smoothstep(0.1, 0.4, age)) * (1.0 - 0.25 * float(i));
      shine(strokeBow(f, vec2(0.0), vec2(r), 1.5708, 1.57, 0.07), 0.07, rk * 1.2);
      shine(strokeBow(f, vec2(0.0), vec2(r), -1.5708, 1.57, 0.07), 0.07, rk * 1.2);
    }
  }
  float spread = out3(ti / 0.14);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = 0.3 + fi * 1.0472;
    vec2 dir = vec2(cos(a), sin(a));
    float len = (0.9 + 0.5 * hash(fi + 4.0)) * spread;
    shine(strokeBlade(f, vec2(0.0), dir * len, 0.045), 0.045, k * 0.9 * step(0.0, ti));
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 1.5;
    float y = 0.3 + mod(uT * 1.7 + hash(fi + 2.0) * 3.0, 3.4);
    shine(glintS(q, vec2(x, y), 0.1 + 0.1 * hash(fi + 3.0), 0.014, 0.0), 0.014, k * step(0.1, uT) * (0.5 + 0.5 * sin(uT * 12.0 + fi * 2.0)));
  }
}
`;

/** The barrier closing on the caster: a halo of light drops from above the head down to the feet, a fine curtain falls from it, and it settles as a ring on the floor. */
const HOLY_HALO = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.97, 0.78); gVif = vec3(1.0, 0.68, 0.1); gVif2 = vec3(1.0, 0.86, 0.42); gDeep = vec3(0.55, 0.3, 0.02);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float k = 1.0 - smoothstep(0.55, 0.9, uT);
  float fall = out3(uT / 0.4);
  float R = mix(1.5, 1.2, fall);
  for (int j = 0; j < 2; j++) {
    float fj = float(j);
    float H = mix(3.2, 0.06, out3((uT - fj * 0.07) / 0.4)) + 0.5 * fj * (1.0 - fall);
    vec2 e = vec2(p.x, (g - H) * 2.6);
    float rk = k * smoothstep(0.0, 0.05, uT) * (1.0 - 0.35 * fj);
    shine(strokeBow(e, vec2(0.0), vec2(R), 1.5708, 1.57, 0.16), 0.16, rk * 1.3);
    shine(strokeBow(e, vec2(0.0), vec2(R), -1.5708, 1.57, 0.16), 0.16, rk * 1.3);
  }
  float H0 = mix(3.2, 0.06, fall);
  for (int i = 0; i < 9; i++) {
    float a = float(i) * 0.698 + 0.2;
    float x = R * cos(a), yb = H0 + R * sin(a) / 2.6;
    shine(strokeLens(q, vec2(x, yb), vec2(x, yb + 0.9 * (1.0 - 0.6 * fall)), 0.045), 0.045, k * 0.8 * smoothstep(0.03, 0.1, uT));
  }
  shine(glintS(q, vec2(0.0, H0 + 0.1), 0.7, 0.04, 0.0), 0.04, k * (1.0 - smoothstep(0.2, 0.45, uT)));
  vec2 f = vec2(p.x, g * 2.6);
  glowL(gVif2, (1.0 - smoothstep(0.2, 1.0, length(f) / 1.6)) * 0.3 * smoothstep(0.25, 0.45, uT) * k, 0.3);
}
`;

/** A dome of light over an ally: the outline, ribs and rings of a cage rise from the floor, pulses climb it, a seal flares at the top. */
const INTERPOSE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.97, 0.78); gVif = vec3(1.0, 0.68, 0.1); gVif2 = vec3(1.0, 0.86, 0.42); gDeep = vec3(0.55, 0.3, 0.02);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  float rise = mix(out3(uT / 0.26), 1.0, uReduced);
  float k = (1.0 - smoothstep(0.7, 1.0, uT)) * smoothstep(0.0, 0.04, uT);
  float R = 1.45, H = 2.7 * rise;
  float beat = 0.8 + 0.4 * sin(uT * 9.0 * (1.0 - 0.8 * uReduced));
  vec2 rr = vec2(R, max(H, 0.05));
  float ell = length(q / rr);
  float inside = step(0.0, q.y) * smoothstep(0.55, 1.0, ell) * (1.0 - smoothstep(1.0, 1.1, ell));
  glowL(gVif, inside * 0.25 * k, 0.1);
  shine(strokeBow(q, vec2(0.0), rr, 1.5708, 1.57, 0.17), 0.17, k * 1.6);
  shine(strokeBow(q, vec2(0.0), vec2(R * 0.62, rr.y), 1.5708, 1.57, 0.085), 0.085, k * beat);
  shine(strokeBow(q, vec2(0.0), vec2(R * 0.24, rr.y), 1.5708, 1.57, 0.045), 0.045, k * 0.8);
  for (int i = 0; i < 2; i++) {
    float y0 = (0.9 + 0.8 * float(i)) * rise;
    float s = sqrt(max(1.0 - pow(y0 / max(rr.y, 0.05), 2.0), 0.0));
    vec2 e = vec2(p.x, (g - y0) * 2.6);
    shine(strokeBow(e, vec2(0.0), vec2(R * s), -1.5708, 1.57, 0.06), 0.06, k * 0.9 * rise);
  }
  float rim = out3(uT / 0.18);
  shine(strokeBow(f, vec2(0.0), vec2(R * rim), 1.5708, 1.57, 0.08), 0.08, k * 1.2);
  shine(strokeBow(f, vec2(0.0), vec2(R * rim), -1.5708, 1.57, 0.08), 0.08, k * 1.2);
  float band = fract(uT * 1.3) * 2.6;
  glowL(gVif2, exp(-pow((q.y - band) / 0.18, 2.0)) * inside * 0.55 * k * (1.0 - uReduced), 0.2);
  float ts = uT - 0.2;
  shine(glintS(q, vec2(0.0, H), 0.9, 0.05, 0.0), 0.05, exp(-pow(ts / 0.1, 2.0)) * rise);
  burstL(q, vec2(0.0, 1.0), ts, 1.0, 1.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 1.8;
    float y = mod(uT * (0.9 + hash(fi + 2.0)) + hash(fi + 3.0), 1.0) * 2.4;
    shine(glintS(q, vec2(x, y), 0.1, 0.012, 0.0), 0.012, k * step(0.12, uT) * (0.5 + 0.5 * sin(uT * 11.0 + fi * 2.0)));
  }
}
`;

// ------------------------------------------------------------------ Dark Knight: Cursed Blade and Blood Pact

/** A rising diagonal cut that leaves a black slit with violet rims, and threads of curse winding in toward the wound. */
const CURSED_CUT = /* glsl */ `${LIGHT}${STREAM}
void draw(vec2 p) {
  gHot = vec3(0.97, 0.84, 1.0); gVif = vec3(0.55, 0.14, 0.92); gVif2 = vec3(0.8, 0.32, 1.0); gDeep = vec3(0.12, 0.0, 0.3);
  float k = 1.0 - smoothstep(0.5, 0.82, uT);
  vec2 a = vec2(-1.5, -1.1), b = vec2(1.5, 1.1);
  vec2 dir = normalize(b - a), nrm = vec2(-dir.y, dir.x);
  float run = out3(uT / 0.1);
  vec2 head = mix(a, b, run);
  if (run > 0.02) {
    shine(strokeBlade(p, a, head, 0.34), 0.34, (1.0 - smoothstep(0.12, 0.34, uT)) * 1.5);
    shine(strokeBlade(p + nrm * 0.2, a, head, 0.07), 0.07, (1.0 - smoothstep(0.12, 0.3, uT)) * 0.9);
  }
  vec2 sg = seg(p, a, head);
  float slit = exp(-pow(sg.x / (0.05 + 0.1 * sin(3.1416 * sg.y)), 2.0)) * sin(3.1416 * sg.y);
  float slitK = smoothstep(0.06, 0.14, uT) * (1.0 - smoothstep(0.5, 0.82, uT)) * step(0.02, run);
  glowL(vec3(0.02, 0.0, 0.06), slit * 1.7 * slitK, 0.95);
  for (int i = 0; i < 2; i++) {
    float sd = i == 0 ? -1.0 : 1.0;
    vec2 off = nrm * sd * 0.13;
    shine(strokeLens(p - off, a + dir * 0.2, head - dir * 0.2, 0.035), 0.035, slitK * 1.1 * step(0.3, run));
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float an = fi * 1.0472 + 0.5 + 0.3 * hash(fi);
    vec2 from = vec2(cos(an) * 1.45, sin(an) * 1.35);
    float u1 = out3((uT - 0.1 - 0.02 * fi) / 0.3);
    float u0 = max(u1 - 0.55, 0.0);
    u0 = mix(u0, 0.97, out3((uT - 0.34) / 0.22));
    if (u1 - u0 > 0.03) shine(streamIn(p, from, vec2(0.0), mod(fi, 2.0) < 1.0 ? 2.0 : -2.0, u0, u1, 0.1), 0.1, k * 1.3);
  }
  float ti = uT - 0.1;
  burstL(p, vec2(0.05, 0.0), ti, 1.2, 1.0);
  if (ti > 0.0) shine(glintS(p, vec2(0.05, 0.0), 0.85, 0.045, 0.6), 0.045, exp(-pow(ti / 0.07, 2.0)));
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 1.0) - 0.5) * 1.1, 0.5 - mod(uT * 0.8 + hash(fi + 2.0), 1.0) * 1.6);
    shine(glintS(p, c, 0.1, 0.012, 0.0), 0.012, k * step(0.2, uT) * (0.5 + 0.5 * sin(uT * 10.0 + fi * 2.0)));
  }
}
`;

/** Blood drawn out of the air into the chest: threads wind in from round the knight, the chest flares white-hot, the glow settles over the body. */
const BLOOD_PACT = /* glsl */ `${LIGHT}${STREAM}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.6, 0.52); gVif = vec3(0.85, 0.0, 0.06); gVif2 = vec3(1.0, 0.18, 0.1); gDeep = vec3(0.35, 0.0, 0.02);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 2.6);
  vec2 chest = vec2(0.0, 1.15);
  float k = 1.0 - smoothstep(0.85, 1.25, uT);
  float absorb = out3((uT - 0.45) / 0.25);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float a = fi * 0.8976 + 0.4;
    float rr = 2.0 + 0.5 * hash(fi + 1.0);
    vec2 from = vec2(rr * cos(a), clamp(1.2 + rr * sin(a) * 0.62 + (hash(fi + 5.0) - 0.5) * 0.4, 0.3, 2.9));
    float u1 = out3((uT - 0.025 * fi) / 0.42);
    float u0 = mix(max(u1 - 0.6, 0.0), 0.97, absorb);
    if (u1 - u0 > 0.03) shine(streamIn(q, from, chest, mod(fi, 2.0) < 1.0 ? 2.4 : -2.4, u0, u1, 0.26), 0.26, 1.5 * (1.0 - 0.5 * absorb));
  }
  for (int j = 0; j < 2; j++) {
    float age = uT - float(j) * 0.1;
    float r = mix(2.2, 0.8, out3(age / 0.4));
    float rk = smoothstep(0.0, 0.06, age) * (1.0 - smoothstep(0.38, 0.55, age)) * (1.0 - 0.3 * float(j));
    shine(strokeBow(f, vec2(0.0), vec2(r), 1.5708, 1.57, 0.07), 0.07, rk);
    shine(strokeBow(f, vec2(0.0), vec2(r), -1.5708, 1.57, 0.07), 0.07, rk);
  }
  float ts = uT - 0.48;
  burstL(q, chest, ts, 1.4, 1.0);
  if (ts > 0.0) shine(glintS(q, chest, 0.8, 0.05, 0.4), 0.05, exp(-pow(ts / 0.08, 2.0)));
  if (ts > 0.0) {
    float r = 0.3 + 1.1 * out3(ts / 0.22);
    float rk = 1.0 - smoothstep(0.04, 0.2, ts);
    shine(strokeBow(q - chest, vec2(0.0), vec2(r, r * 1.25), 1.5708, 2.4, 0.055), 0.055, rk * 1.2);
  }
  vec2 d = q - chest;
  glowL(gVif, exp(-dot(d, d) / 1.0) * 0.5 * smoothstep(0.4, 0.55, uT) * k, 0.3);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 1.4;
    float y = 0.7 + (uT - 0.5) * (1.1 + hash(fi + 2.0)) * (1.0 - 0.4 * uReduced) + hash(fi + 3.0) * 0.4;
    if (uT > 0.5 && y < 3.2) shine(glintS(q, vec2(x, y), 0.1, 0.012, 0.0), 0.012, k * (0.5 + 0.5 * sin(uT * 12.0 + fi * 2.0)));
  }
}
`;

// ------------------------------------------------------------------ Lancer: Long Thrust, Haft Recoil and Griffon Jump

/** One needle of azure light from the lancer's chest clean through the target and out the far side, ringed by the air it pushes. */
const THRUST = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.78, 0.93, 1.0); gVif = vec3(0.04, 0.45, 1.0); gVif2 = vec3(0.35, 0.72, 1.0); gDeep = vec3(0.0, 0.1, 0.55);
  float x = p.x + uLen * 0.5;
  vec2 q = vec2(x, p.y);
  float reach = uLen + 1.35;
  float head = reach * out3(uT / 0.07);
  float tail = mix(0.3, reach - 0.25, smoothstep(0.1, 0.34, uT));
  float k = 1.0 - smoothstep(0.2, 0.46, uT);
  if (head - tail > 0.05) {
    shine(strokeBlade(q, vec2(tail, 0.0), vec2(head, 0.0), 0.21), 0.21, k * 1.7);
    shine(strokeBlade(q, vec2(tail + 0.2, 0.17), vec2(head - 0.25, 0.04), 0.045), 0.045, k * 0.9);
    shine(strokeBlade(q, vec2(tail + 0.2, -0.17), vec2(head - 0.25, -0.04), 0.045), 0.045, k * 0.9);
  }
  for (int i = 0; i < 4; i++) {
    float xr = head - 0.5 - float(i) * 0.55;
    if (xr > 0.3) shine(strokeBow(q, vec2(xr, 0.0), vec2(0.1 + 0.05 * float(i), 0.34 + 0.08 * float(i)), 0.0, 3.0, 0.03), 0.03, k * (1.0 - 0.22 * float(i)));
  }
  shine(glintS(q, vec2(head + 0.04, 0.0), 0.55, 0.03, 0.0), 0.03, k);
  float ti = uT - 0.07;
  burstL(q, vec2(uLen, 0.0), ti, 1.3, 1.0);
  if (ti > 0.0) shine(glintS(q, vec2(uLen, 0.0), 0.95, 0.05, 0.0), 0.05, exp(-pow(ti / 0.07, 2.0)));
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float an = (fi - 2.0) * 0.2;
    vec2 dir = vec2(cos(an), sin(an));
    float len = (0.7 + 0.9 * hash(fi + 2.0)) * out3(ti / 0.1);
    if (ti > 0.0) shine(strokeBlade(q, vec2(uLen + 0.2, 0.0) + dir * 0.1, vec2(uLen + 0.2, 0.0) + dir * len, 0.04), 0.04, k * (1.0 - smoothstep(0.1, 0.3, ti)));
  }
}
`;

/** The butt of the spear: a short, heavy, blunt knock, a compact shock, steel sparks, and fine lines trailing as the lancer draws back. */
const HAFT_KNOCK = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.84, 0.92, 1.0); gVif = vec3(0.3, 0.5, 0.95); gVif2 = vec3(0.55, 0.72, 1.0); gDeep = vec3(0.06, 0.12, 0.5);
  float k = 1.0 - smoothstep(0.16, 0.4, uT);
  float run = out3(uT / 0.05);
  vec2 headP = mix(vec2(-1.5, -0.12), vec2(0.15, 0.0), run);
  if (run > 0.02) {
    shine(strokeBlade(p, vec2(-1.5, -0.12), headP, 0.3), 0.3, k * 1.6);
    shine(strokeLens(p - vec2(0.0, 0.2), vec2(-1.1, 0.0), headP + vec2(-0.1, 0.0), 0.04), 0.04, k * 0.8);
  }
  float ti = uT - 0.06;
  burstL(p, vec2(0.25, 0.0), ti, 0.85, 1.0);
  if (ti > 0.0) shine(glintS(p, vec2(0.25, 0.0), 0.75, 0.05, 0.0), 0.05, exp(-pow(ti / 0.07, 2.0)));
  for (int i = 0; i < 2; i++) {
    float age = ti - float(i) * 0.05;
    if (age > 0.0) {
      float r = 0.25 + 0.65 * out3(age / 0.14);
      shine(strokeBow(p, vec2(0.25 - r * 0.5, 0.0), vec2(r * 0.55, r * 1.2), 0.0, 1.0, 0.07), 0.07, (1.0 - age / 0.22) * (1.0 - 0.3 * float(i)) * step(age, 0.22));
    }
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float life = 0.2 + 0.18 * hash(fi + 3.0);
    if (ti > 0.0 && ti < life) {
      float an = (hash(fi + 1.0) - 0.3) * 1.8, sp = 1.5 + 1.8 * hash(fi + 2.0);
      vec2 dir = vec2(cos(an), sin(an));
      vec2 pos = vec2(0.3, 0.0) + dir * sp * ti - vec2(0.0, 4.5) * ti * ti;
      vec2 vel = dir * sp - vec2(0.0, 9.0) * ti;
      shine(strokeBlade(p, pos - normalize(vel) * 0.24, pos, 0.022), 0.022, 1.0 - ti / life);
    }
  }
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float y = (fi - 1.0) * 0.32;
    float grow = out3((uT - 0.04) / 0.14);
    shine(strokeBlade(p, vec2(0.2, y), vec2(mix(0.0, -1.5 - 0.15 * fi, grow), y * 1.3), 0.03), 0.03, (1.0 - smoothstep(0.12, 0.3, uT)) * step(0.05, uT));
  }
}
`;

/** The griffon's dive: a blade of azure light drops from the sky onto the lancer's feet, two wings of feathers open, a ring runs out on the floor. */
const GRIFFON_DIVE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.78, 0.93, 1.0); gVif = vec3(0.04, 0.45, 1.0); gVif2 = vec3(0.35, 0.72, 1.0); gDeep = vec3(0.0, 0.1, 0.55);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 f = vec2(p.x, g * 3.0);
  float k = 1.0 - smoothstep(0.42, 0.85, uT);
  float tip = mix(7.0, 0.4, out3(uT / 0.08));
  float dk = 1.0 - smoothstep(0.1, 0.3, uT);
  shine(strokeBlade(q, vec2(0.0, 7.0), vec2(0.0, tip), 0.3), 0.3, dk * 1.5);
  shine(strokeBlade(q + vec2(0.0, 0.0), vec2(0.0, 6.0), vec2(0.0, tip + 0.3), 0.1), 0.1, dk * 0.9);
  float ti = uT - 0.07;
  float open = out3(ti / 0.16);
  float wk = step(0.0, ti) * k;
  for (int s = 0; s < 2; s++) {
    float sg = s == 0 ? -1.0 : 1.0;
    vec2 root = vec2(sg * 0.3, 0.95);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float ang = 0.18 + fi * 0.27;
      float len = (2.4 - 0.22 * fi) * open;
      vec2 dir = vec2(sg * cos(ang), sin(ang));
      if (len > 0.1) shine(strokeBlade(q, root + dir * 0.2, root + dir * len, 0.1 - 0.008 * fi), 0.1 - 0.008 * fi, wk * 1.3);
    }
    float a0 = sg > 0.0 ? 0.1 : 3.0416, a1 = sg > 0.0 ? 1.45 : 1.6916;
    if (open > 0.05) shine(strokeArc(q, root, vec2(2.5 * open), a0, mix(a0, a1, open), 0.07), 0.07, wk);
  }
  burstL(q, vec2(0.0, 0.5), ti, 1.5, 1.0);
  if (ti > 0.0) shine(glintS(q, vec2(0.0, 0.5), 1.2, 0.06, 0.0), 0.06, exp(-pow(ti / 0.08, 2.0)));
  if (ti > 0.0) {
    float r = 0.5 + 2.4 * out3(ti / 0.3);
    float rk = 1.0 - smoothstep(0.12, 0.42, ti);
    shine(strokeBow(f, vec2(0.0), vec2(r), 1.5708, 1.57, 0.1), 0.1, rk * 1.3);
    shine(strokeBow(f, vec2(0.0), vec2(r), -1.5708, 1.57, 0.1), 0.1, rk * 1.3);
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a = hash(fi + 1.0) * TAU_L;
    float rs = (0.5 + 2.4 * out3(ti / 0.3)) * (0.5 + 0.5 * hash(fi + 2.0));
    float rise = sin(clamp(ti / 0.4, 0.0, 1.0) * 3.1416) * (0.3 + 0.4 * hash(fi + 3.0)) * (1.0 - 0.4 * uReduced);
    vec2 c = vec2(rs * cos(a), rs * sin(a) / 3.0 + rise);
    if (ti > 0.0) shine(strokeLens(q, c - vec2(0.0, 0.1), c + vec2(0.03, 0.12), 0.05), 0.05, k);
  }
}
`;

/** What the dive does to one target: a white-hot burst at the chest with azure feathers thrown out of it. */
const GRIFFON_HIT = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.78, 0.93, 1.0); gVif = vec3(0.04, 0.45, 1.0); gVif2 = vec3(0.35, 0.72, 1.0); gDeep = vec3(0.0, 0.1, 0.55);
  float k = 1.0 - smoothstep(0.2, 0.46, uT);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = fi * 1.0472 + 0.4 + 0.2 * hash(fi);
    vec2 dir = vec2(cos(a), sin(a));
    float len = (0.8 + 0.5 * mod(fi, 2.0)) * out3(uT / 0.1);
    shine(strokeBlade(p, dir * 0.2, dir * len, 0.07), 0.07, k * 1.3);
  }
  burstL(p, vec2(0.0), uT, 1.3, 1.0);
  shine(glintS(p, vec2(0.0), 0.95, 0.05, 0.3), 0.05, exp(-pow(uT / 0.07, 2.0)));
}
`;

export const HERO_FRONTLINE_SHAPES: readonly DrawnShape[] = [
  { id: 'whirl', width: 7.0, height: 4.6, duration: 0.95, mode: 'upright', lift: 1.1, body: WHIRL },
  { id: 'whirlCut', width: 3.6, height: 3.4, duration: 0.6, mode: 'flip', body: WHIRL_CUT },
  { id: 'holyStrike', width: 4.4, height: 7.0, duration: 0.95, mode: 'upright', lift: 2.6, body: HOLY_STRIKE },
  { id: 'holyHalo', width: 4.4, height: 5.6, duration: 0.95, mode: 'upright', lift: 2.0, body: HOLY_HALO },
  { id: 'interposeDome', width: 4.6, height: 6.2, duration: 1.05, mode: 'upright', lift: 2.3, body: INTERPOSE },
  { id: 'cursedCut', width: 4.4, height: 4.4, duration: 0.85, mode: 'flip', body: CURSED_CUT },
  { id: 'bloodPact', width: 6.4, height: 5.4, duration: 1.3, mode: 'upright', lift: 1.5, body: BLOOD_PACT },
  { id: 'thrustLine', width: 3.4, height: 2.6, duration: 0.55, mode: 'span', body: THRUST },
  { id: 'haftKnock', width: 4.0, height: 3.0, duration: 0.5, mode: 'flip', body: HAFT_KNOCK },
  { id: 'griffonDive', width: 8.4, height: 10.0, duration: 0.95, mode: 'upright', lift: 3.6, body: GRIFFON_DIVE },
  { id: 'griffonHit', width: 3.2, height: 3.2, duration: 0.55, mode: 'upright', body: GRIFFON_HIT },
];
