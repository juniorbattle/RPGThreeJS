import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Ultimates of the skirmishers (Archer, Ninja, Rogue, Artillerist), drawn in the light style (OD-2026-12-08-A). Presentation only:
 * the Ultimates stay closed in the campaign. Every shape id starts with a short word of its skill (zen, sil, fb, ar).
 *
 * Planes: a shape that draws on the floor has room below the ground (half its height minus its lift, for an anchor on the floor)
 * for the floor ellipse (radius / 2.6 plus the stroke); floor strokes use `vec2(p.x, g * 2.6)`. Edges feather over the outer 0.4.
 */

/** Pieces shared by the four skills: the nearest of several strokes (so one `shine` call draws them all) and a closed ellipse. */
const KIT = /* glsl */ `${LIGHT}
vec3 near_(vec3 a, vec3 b) { return a.x < b.x ? a : b; }
vec3 ringE(vec2 p, vec2 c, vec2 r, float w) {
  float k = (length((p - c) / r) - 1.0) * min(r.x, r.y);
  return vec3(abs(k) - w, 0.6, k / max(w, 1e-4));
}
/** A smooth turn of a helix round the vertical, from the floor to the height top (a polyline of strokeWave would show its corners). */
vec3 helixS(vec2 p, float ph, float top, float amp, float freq, float w) {
  float xc = amp * sin(p.y * freq + ph);
  float slope = amp * freq * cos(p.y * freq + ph);
  float along = clamp(p.y / max(top, 0.01), 0.0, 1.0);
  float d = abs(p.x - xc) / sqrt(1.0 + slope * slope) - w * (1.2 - 0.6 * along);
  float over = max(max(-p.y, p.y - top), 0.0);
  return vec3(max(d, over), along, (p.x - xc) / max(w, 1e-4));
}
`;

// ------------------------------------------------------------------------------------------------ Zenith Arrow

/** The archer draws on the floor and in the air (a ring closes, needles rise), looses, and the arrow climbs out of the picture in two turns of wind. */
const ZEN_RISE = /* glsl */ `${KIT}
void draw(vec2 p) {
  gHot = vec3(0.97, 1.0, 0.9); gVif = vec3(0.45, 1.0, 0.78); gVif2 = vec3(0.8, 1.0, 0.9); gDeep = vec3(0.04, 0.3, 0.26);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float CH = 0.95;
  float draw_ = smoothstep(0.0, 0.46, uT);
  float pre = draw_ * (1.0 - smoothstep(0.47, 0.53, uT));
  float rr = mix(1.2, 0.3, out3(uT / 0.46));
  shine(ringE(e, vec2(0.0), vec2(rr), 0.035), 0.035, pre * 0.9);
  vec3 best = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = cos(fi * 1.0472 + 0.4) * rr * 0.75;
    float top = 0.25 + (0.9 + 0.6 * hash(fi + 1.0)) * draw_;
    best = near_(best, strokeBlade(q, vec2(x, 0.05), vec2(x * 0.55, 0.05 + top), 0.03));
  }
  shine(best, 0.03, pre * 0.8);
  float nk = pre * smoothstep(0.08, 0.4, uT);
  float nock = CH + 0.35 + 0.95 * draw_;
  shine(strokeBlade(q, vec2(0.0, CH - 0.1), vec2(0.0, nock), 0.05), 0.05, nk * 1.3);
  shine(glintS(q, vec2(0.0, nock), 0.3, 0.02, 0.0), 0.02, nk);
  vec2 dc = q - vec2(0.0, CH);
  glowL(gVif, exp(-dot(dc, dc) / 0.2) * draw_ * draw_ * (1.0 - smoothstep(0.5, 0.62, uT)), 0.3);
  float rel = uT - 0.5;
  if (rel > 0.0) {
    float f = clamp(rel / 0.16, 0.0, 1.0);
    float headY = CH + 6.6 * pow(f, 1.7);
    float tailY = CH + 7.0 * pow(clamp((rel - 0.045) / 0.2, 0.0, 1.0), 1.5);
    float sk = 1.0 - smoothstep(0.12, 0.3, rel);
    if (headY - tailY > 0.08) {
      shine(strokeBlade(q, vec2(0.0, tailY), vec2(0.0, headY), 0.09), 0.09, sk * 1.5);
      float top = max(min(headY, 5.6) - CH, 0.01);
      float ph = uT * 16.0 * (1.0 - 0.8 * uReduced);
      shine(helixS(vec2(q.x, q.y - CH), ph, top, 0.3, 3.2, 0.04), 0.04, sk * 0.9);
      shine(helixS(vec2(q.x, q.y - CH), ph + 3.1416, top, 0.3, 3.2, 0.04), 0.04, sk * 0.9);
    }
    shine(glintS(q, vec2(0.0, CH), 1.1, 0.06, 0.0), 0.06, exp(-pow(rel / 0.05, 2.0)));
    float sr = 0.25 + 1.2 * out3(rel / 0.2);
    shine(ringE(q - vec2(0.0, CH), vec2(0.0), vec2(sr), 0.045), 0.045, 1.0 - smoothstep(0.04, 0.22, rel));
    float fr2 = 0.3 + 0.95 * out3(rel / 0.28);
    shine(ringE(e, vec2(0.0), vec2(fr2), 0.05), 0.05, 1.0 - smoothstep(0.06, 0.3, rel));
    float th = smoothstep(0.14, 0.2, rel) * (1.0 - smoothstep(0.38, 0.5, rel));
    shine(strokeBlade(q, vec2(0.0, CH + 0.3), vec2(0.0, 5.7), 0.015), 0.015, th * 0.9);
  }
}
`;

/** A star lights high above the target, a lance of light falls out of it, rings of pressure round its head, then it stands in the target as a column. */
const ZEN_FALL = /* glsl */ `${KIT}
void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 S = vec2(-0.45, 4.0), C = vec2(0.0, 0.95);
  float fade = 1.0 - smoothstep(0.95, 1.4, uT);
  float sk = smoothstep(0.0, 0.22, uT) * fade;
  float pulse = 0.88 + 0.12 * sin(uT * 16.0 * (1.0 - 0.8 * uReduced));
  vec2 d = q - S;
  gHot = vec3(1.0, 0.99, 0.88); gVif = vec3(1.0, 0.9, 0.5); gDeep = vec3(0.45, 0.3, 0.02);
  glowL(gVif, exp(-dot(d, d) / 0.1) * 0.9 * sk, 0.3);
  shine(glintS(q, S, 0.9 * pulse, 0.05, 0.0), 0.05, sk * 1.4);
  shine(glintS(q, S, 0.5 * pulse, 0.03, 0.785), 0.03, sk);
  gHot = vec3(1.0, 0.99, 0.88); gVif = vec3(0.55, 1.0, 0.82); gDeep = vec3(0.04, 0.3, 0.3);
  float f = clamp((uT - 0.2) / 0.25, 0.0, 1.0);
  vec2 head = mix(S, C, f * f);
  vec2 tail = mix(S, vec2(0.0, 2.6), smoothstep(0.42, 0.72, uT));
  tail.x += 0.05 * sin(uT * 70.0) * exp(-max(uT - 0.45, 0.0) * 9.0) * (1.0 - 0.8 * uReduced) * step(0.45, uT);
  float on = smoothstep(0.2, 0.215, uT) * fade;
  float flare = 1.0 + 1.4 * exp(-pow((uT - 0.45) / 0.06, 2.0));
  if (on > 0.0 && distance(head, tail) > 0.05) {
    shine(strokeBlade(q, tail, head, 0.2), 0.2, on * 1.8 * flare);
    shine(strokeBlade(q + vec2(0.1, 0.0), tail, head, 0.035), 0.035, on * 0.8);
  }
  if (uT > 0.2 && uT < 0.5) shine(glintS(q, head, 0.45, 0.04, 0.0), 0.04, 1.2);
  float rk = smoothstep(0.22, 0.28, uT) * (1.0 - smoothstep(0.42, 0.5, uT));
  if (rk > 0.0) {
    vec3 rb = vec3(10.0, 0.0, 0.0);
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      rb = near_(rb, ringE(q, mix(head, S, 0.05 + 0.1 * fi), vec2(0.6 - 0.1 * fi, 0.2 - 0.03 * fi), 0.03));
    }
    shine(rb, 0.03, rk * 1.1);
  }
  float ck = smoothstep(0.44, 0.47, uT) * (1.0 - smoothstep(0.5, 0.95, uT));
  float wc = 0.06 + 0.32 * (1.0 - smoothstep(0.46, 0.9, uT));
  shine(strokeLens(q, vec2(0.0, -0.1), vec2(-0.2, 6.2), wc), wc, ck * 1.3);
  float dk = smoothstep(0.5, 0.6, uT) * fade;
  if (dk > 0.0) {
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      float x = (hash(fi + 1.0) - 0.5) * 0.9;
      float y = 5.0 - fract((uT - 0.5) * (0.25 + 0.2 * hash(fi + 2.0)) + hash(fi + 3.0)) * 4.6;
      shine(glintS(q, vec2(x, y), 0.09 + 0.06 * hash(fi + 4.0), 0.012, 0.0), 0.012, dk * 0.9);
    }
  }
}
`;

/** The arrow lands: a white cross, a burst, two shocks on the floor, needles over the floor, a crown of lances and splinters. */
const ZEN_BLOW = /* glsl */ `${KIT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.99, 0.88); gVif = vec3(0.55, 1.0, 0.82); gVif2 = vec3(1.0, 0.95, 0.6); gDeep = vec3(0.04, 0.3, 0.3);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  vec2 C = vec2(0.0, 0.95);
  float ti = uT - 0.02;
  if (ti < 0.0) return;
  float life = 1.0 - smoothstep(0.35, 0.8, ti);
  vec2 sc = vec2(e.x, e.y);
  glowL(vec3(0.02, 0.05, 0.04), exp(-dot(sc, sc) / 1.6) * 1.0 * smoothstep(0.0, 0.1, ti) * life, 0.8);
  burstL(q, C, ti, 2.0, 1.0);
  shine(glintS(q, C, 2.4, 0.075, 0.0), 0.075, exp(-pow(ti / 0.07, 2.0)));
  float r1 = 0.4 + 2.3 * out3(ti / 0.3);
  shine(ringE(e, vec2(0.0), vec2(r1), 0.09), 0.09, (1.0 - smoothstep(0.1, 0.42, ti)) * 1.3);
  float r2 = 0.3 + 1.6 * out3((ti - 0.05) / 0.3);
  shine(ringE(e, vec2(0.0), vec2(r2), 0.05), 0.05, (1.0 - smoothstep(0.15, 0.45, ti)) * step(0.05, ti));
  float fk = 1.0 - smoothstep(0.1, 0.5, ti);
  vec3 nd = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float a = fi * 0.5236 + 0.3 * hash(fi + uSeed);
    vec2 dir = vec2(cos(a), sin(a));
    float len = (0.9 + 1.3 * hash(fi + 2.0)) * out3(ti / 0.2);
    nd = near_(nd, strokeBlade(e, dir * (0.45 + len), dir * 0.45, 0.04));
  }
  shine(nd, 0.04, fk);
  float ck = 1.0 - smoothstep(0.05, 0.36, ti);
  vec3 cr = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float a = 1.5708 + (fi - 3.0) * 0.2 + (hash(fi + uSeed) - 0.5) * 0.08;
    vec2 dir = vec2(cos(a), sin(a));
    float len = (1.2 + 1.2 * hash(fi + 4.0) + (fi == 3.0 ? 0.9 : 0.0)) * out3(ti / 0.12);
    cr = near_(cr, strokeLens(q, C + dir * 0.15, C + dir * len, 0.07));
  }
  shine(cr, 0.07, ck * 1.3);
  vec3 sp = vec3(10.0, 0.0, 0.0);
  float spk = 0.0;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float life2 = 0.25 + 0.2 * hash(fi + 1.0);
    if (ti < life2) {
      float a = hash(fi + 2.0) * 6.2832, sp0 = 2.0 + 3.0 * hash(fi + 3.0);
      vec2 v = vec2(cos(a), sin(a) * 0.7 + 0.5) * sp0;
      vec2 pos = C + v * ti - vec2(0.0, 5.0) * ti * ti;
      vec2 tl = pos - normalize(v) * 0.3;
      sp = near_(sp, strokeBlade(q, tl, pos, 0.02));
      spk = max(spk, 1.0 - ti / life2);
    }
  }
  shine(sp, 0.02, spk);
}
`;

// ------------------------------------------------------------------------------------------------ Silent Assassination

const SIL_PAL = /* glsl */ `
void night() { gHot = vec3(0.96, 0.97, 1.0); gVif = vec3(0.62, 0.45, 1.0); gVif2 = vec3(0.8, 0.7, 1.0); gDeep = vec3(0.12, 0.04, 0.35); }
void blood() { gHot = vec3(1.0, 0.7, 0.55); gVif = vec3(0.95, 0.08, 0.1); gVif2 = vec3(1.0, 0.3, 0.2); gDeep = vec3(0.3, 0.0, 0.03); }
`;

/** The body of the ninja is shredded: dark strips, violet needles rising out of it, a ring on the floor. */
const SIL_DEPART = /* glsl */ `${KIT}${SIL_PAL}
void draw(vec2 p) {
  night();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.28, 0.55, uT);
  vec2 d = (q - vec2(0.0, 0.95)) / vec2(0.6, 1.0);
  glowL(vec3(0.02, 0.01, 0.05), (1.0 - smoothstep(0.4, 1.0, length(d))) * 1.2 * smoothstep(0.0, 0.08, uT) * k, 0.8);
  vec3 best = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float x = (fi - 3.0) * 0.17 + (hash(fi + 1.0) - 0.5) * 0.1;
    float rise = out3((uT - 0.02 * fi) / 0.3);
    best = near_(best, strokeBlade(q, vec2(x, 0.3 + 0.5 * hash(fi + 2.0)), vec2(x * 1.6, 0.6 + (0.8 + 1.0 * hash(fi + 3.0)) * rise), 0.04));
  }
  shine(best, 0.04, k * 1.2);
  float rr = 0.3 + 0.7 * out3(uT / 0.3);
  shine(ringE(e, vec2(0.0), vec2(rr), 0.05), 0.05, (1.0 - smoothstep(0.1, 0.4, uT)) * 0.9);
  shine(glintS(q, vec2(0.0, 0.95), 0.8, 0.04, 0.0), 0.04, exp(-pow(uT / 0.05, 2.0)));
}
`;

/** The ninja is back: needles of violet close on the body from both sides and a pale cross snaps on it. */
const SIL_ARRIVE = /* glsl */ `${KIT}${SIL_PAL}
void draw(vec2 p) {
  night();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.2, 0.46, uT);
  float close_ = out3(uT / 0.12);
  vec3 best = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float side = mod(fi, 2.0) < 1.0 ? 1.0 : -1.0;
    float y = 0.3 + 1.3 * hash(fi + 1.0);
    float x0 = side * (1.3 + 0.4 * hash(fi + 2.0));
    vec2 head = vec2(mix(x0, side * 0.12, close_), y);
    best = near_(best, strokeBlade(q, vec2(x0, y), head, 0.035));
  }
  shine(best, 0.035, k * 1.2);
  shine(glintS(q, vec2(0.0, 0.95), 1.0, 0.05, 0.0), 0.05, exp(-pow((uT - 0.1) / 0.05, 2.0)));
  float rr = 0.3 + 0.8 * out3((uT - 0.08) / 0.25);
  shine(ringE(e, vec2(0.0), vec2(rr), 0.05), 0.05, (1.0 - smoothstep(0.12, 0.4, uT)) * step(0.08, uT));
  glowL(vec3(0.02, 0.01, 0.05), exp(-dot(q - vec2(0.0, 0.95), q - vec2(0.0, 0.95)) / 0.35) * 0.8 * (1.0 - smoothstep(0.0, 0.2, uT)), 0.7);
}
`;

/** The world closes in: a dark tunnel narrows on the target, an iris of violet filaments at its edge, cold stars in the dark. */
const SIL_DARK = /* glsl */ `${KIT}${SIL_PAL}
void draw(vec2 p) {
  night();
  vec2 c = vec2(0.0, -0.4);
  vec2 d = (p - c) / vec2(1.0, 0.8);
  float closeT = out3((uT - 0.04) / 0.46);
  float inner = mix(3.0, 1.35, closeT);
  float fade = (1.0 - smoothstep(0.98, 1.28, uT)) * smoothstep(0.0, 0.1, uT);
  float n = fbm(vec2(atan(d.y, d.x) * 1.6, uT * 0.8 * (1.0 - uReduced)) + uSeed);
  float r = length(d) + (n - 0.5) * 0.35;
  float m = smoothstep(inner - 0.25, inner + 0.9, r);
  glowL(vec3(0.015, 0.008, 0.04), m * (1.0 - smoothstep(2.7, 3.8, length(d))) * 1.5 * fade, 0.62);
  float ring = inner + 0.05;
  float rk = fade * smoothstep(0.1, 0.4, uT);
  float turn = uT * 0.7 * (1.0 - uReduced);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    shine(strokeBow(p - c, vec2(0.0), vec2(ring, ring * 0.8), turn + fi * 1.5708, 0.55, 0.035), 0.035, rk * 1.1);
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a = hash(fi + 1.0) * 6.2832;
    float rad = (inner + 0.2 + 0.9 * hash(fi + 2.0));
    vec2 pos = c + vec2(cos(a) * rad, sin(a) * rad * 0.8);
    float tw = 0.5 + 0.5 * sin(uT * 9.0 * (1.0 - 0.8 * uReduced) + fi * 2.1);
    shine(glintS(p, pos, 0.1 + 0.06 * hash(fi + 3.0), 0.01, 0.0), 0.01, fade * smoothstep(0.15, 0.4, uT) * tw);
  }
}
`;

/** Six cuts nobody sees (each only a pale after-image), a hairline that crosses the whole field, then the seam opens and bleeds light. */
const SIL_CUTS = /* glsl */ `${KIT}${SIL_PAL}
void draw(vec2 p) {
  night();
  vec2 q = p;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float age = uT - fi * 0.065;
    if (age >= 0.0) {
      float ang = mod(fi * 1.31, 3.1) - 1.5;
      vec2 dir = vec2(cos(ang), sin(ang));
      vec2 o = vec2((hash(fi + 1.0) - 0.5) * 0.5, (hash(fi + 2.0) - 0.5) * 0.4);
      float len = 1.5 + 0.8 * hash(fi + 3.0);
      if (mod(fi, 2.0) > 0.5) blood(); else night();
      shine(strokeLens(q, o - dir * len, o + dir * len, 0.035), 0.035, (1.0 - smoothstep(0.0, 0.3, age)) * 1.4);
    }
  }
  night();
  float FA = 0.42;
  vec2 dir = vec2(cos(FA), sin(FA)), perp = vec2(-dir.y, dir.x);
  float hair = smoothstep(0.34, 0.42, uT) * (1.0 - smoothstep(0.49, 0.53, uT));
  shine(strokeLens(q, -dir * 3.2, dir * 3.2, 0.012), 0.012, hair * 1.5);
  float ts = uT - 0.49;
  if (ts > 0.0) {
    float open = out3(ts / 0.1);
    float k = 1.0 - smoothstep(0.55, 1.1, uT);
    float w = (0.02 + 0.2 * open) * (1.0 - 0.5 * uReduced) * (1.0 - smoothstep(0.1, 0.5, ts) * 0.7);
    shine(strokeLens(q, -dir * 3.2, dir * 3.2, w), w, k * 1.4);
    float sh = (0.06 + 0.28 * open) * (1.0 + 0.0);
    shine(strokeLens(q - perp * sh, -dir * 2.8, dir * 2.8, 0.03), 0.03, k * 0.9);
    shine(strokeLens(q + perp * sh, -dir * 2.4, dir * 2.4, 0.03), 0.03, k * 0.9);
    shine(glintS(q, vec2(0.0), 2.3, 0.06, FA), 0.06, exp(-pow(ts / 0.06, 2.0)));
    blood();
    float sp = out3(ts / 0.16);
    vec3 best = vec3(10.0, 0.0, 0.0);
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float s = (hash(fi + 4.0) - 0.5) * 2.6;
      float side = mod(fi, 2.0) < 1.0 ? 1.0 : -1.0;
      vec2 b0 = dir * s;
      vec2 b1 = b0 + (perp * side + dir * (hash(fi + 5.0) - 0.5) * 0.7) * (0.45 + 1.0 * hash(fi + 6.0)) * sp;
      best = near_(best, strokeBlade(q, b1, b0, 0.03));
    }
    shine(best, 0.03, (1.0 - smoothstep(0.1, 0.55, ts)) * 1.2);
    burstL(q, vec2(0.0), ts, 1.5, 1.0);
  }
}
`;

// ------------------------------------------------------------------------------------------------ Fault Breaker

const AMBER = /* glsl */ `
void amber() { gHot = vec3(1.0, 0.96, 0.82); gVif = vec3(1.0, 0.62, 0.06); gVif2 = vec3(1.0, 0.8, 0.3); gDeep = vec3(0.5, 0.12, 0.0); }
/** A jagged crack: three chained segments, hot and thick at the centre, thin and dim at its tip. */
vec3 segS(vec2 p, vec2 a, vec2 b, float r0, float r1, float total, float w) {
  vec2 pa = p - a, ba = b - a;
  float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  float rad = mix(r0, r1, t);
  float h = clamp(1.0 - rad / max(total, 0.01), 0.0, 1.0);
  float d = length(pa - ba * t) - w * (0.35 + 0.65 * h) * 1.4;
  return vec3(d, 0.55 + 0.45 * h, clamp((ba.x * pa.y - ba.y * pa.x) / (max(length(ba), 1e-4) * w), -1.0, 1.0));
}
vec3 crackNet(vec2 e, float grow, float seed, float count) {
  vec3 best = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    if (fi >= count) break;
    float dir = fi * 0.698 + (hash(fi + seed) - 0.5) * 0.5;
    float total = (1.3 + 1.6 * hash(fi + 11.0 + seed)) * grow;
    vec2 pos = vec2(0.0);
    float rad = 0.0;
    for (int j = 0; j < 3; j++) {
      float fj = float(j);
      float sl = total * 0.34;
      float turn = (hash(fi * 3.1 + fj + seed) - 0.5) * 1.1;
      vec2 nxt = pos + vec2(cos(dir + turn), sin(dir + turn)) * sl;
      best = near_(best, segS(e, pos, nxt, rad, rad + sl, total, 0.3));
      pos = nxt;
      rad += sl;
      dir += turn * 0.6;
    }
  }
  return best;
}
`;

/** The rogue gathers the earth in itself: cracks creep from the feet, needles of amber close on the hands. */
const FB_GATHER = /* glsl */ `${KIT}${AMBER}
void draw(vec2 p) {
  amber();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float k = smoothstep(0.04, 0.3, uT) * (1.0 - smoothstep(0.46, 0.6, uT));
  float grow = out3(uT / 0.4);
  vec3 cn = crackNet(e, grow * 0.8, uSeed + 3.0, 6.0);
  glowL(vec3(0.03, 0.01, 0.0), (1.0 - smoothstep(-0.05, 0.2, cn.x)) * 0.9 * k, 0.9);
  shine(cn, 0.16, k * 1.3);
  float conv = out3(uT / 0.46);
  vec3 best = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a = fi * 0.785 + 0.3 * hash(fi + 1.0);
    vec2 far = vec2(cos(a) * 1.4, 1.0 + sin(a) * 0.9);
    vec2 head = mix(far, vec2(0.25, 1.0), conv);
    vec2 tl = mix(far, vec2(0.25, 1.0), max(conv - 0.35, 0.0));
    best = near_(best, strokeBlade(q, tl, head, 0.035));
  }
  shine(best, 0.035, k * 1.1);
  shine(glintS(q, vec2(0.25, 1.0), 0.15 + 0.5 * conv, 0.03, 0.0), 0.03, k * conv);
}
`;

/** The overhead chop: an arc of amber light cocks behind the target, then comes down through it. */
const FB_SWING = /* glsl */ `${KIT}${AMBER}
void draw(vec2 p) {
  amber();
  vec2 C = vec2(-1.5, -0.1);
  float charge = smoothstep(0.0, 0.3, uT);
  float swing = out3((uT - 0.3) / 0.15);
  float aHead = mix(1.15, 0.0, swing);
  float aTail = mix(2.0, 0.0, smoothstep(0.36, 0.66, uT));
  float k = charge * (1.0 - smoothstep(0.5, 0.68, uT));
  if (abs(aHead - aTail) > 0.02) {
    shine(strokeArc(p, C, vec2(1.5), aTail, aHead, 0.13), 0.13, k * (1.0 + 0.5 * swing) * 1.4);
    shine(strokeArc(p, C, vec2(1.85), aTail, aHead, 0.04), 0.04, k * 0.8);
  }
  float tip = 1.0 - smoothstep(0.3, 0.34, uT);
  vec2 hp = C + vec2(cos(1.15), sin(1.15)) * 1.5;
  shine(glintS(p, hp, 0.3, 0.025, 0.0), 0.025, charge * tip);
  float ti = uT - 0.45;
  shine(glintS(p, vec2(0.0), 1.9, 0.07, 0.0), 0.07, exp(-pow(ti / 0.05, 2.0)));
  burstL(p, vec2(0.05, 0.0), ti, 1.2, 1.0);
}
`;

/** The ground gives way: amber cracks run over the floor and stay lit, slabs of light rise, the guard of the target shatters. */
const FB_BREAK = /* glsl */ `${KIT}${AMBER}
void draw(vec2 p) {
  amber();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float ti = uT - 0.03;
  if (ti < 0.0) return;
  float life = 1.0 - smoothstep(0.5, 1.4, ti);
  float grow = out3(ti / 0.22);
  vec3 cn = crackNet(e, grow, uSeed, 9.0);
  glowL(vec3(0.03, 0.01, 0.0), (1.0 - smoothstep(-0.1, 0.25, cn.x)) * 1.2 * life, 0.9);
  glowL(gVif, (1.0 - smoothstep(0.3, 1.0, length(e) / (1.6 * grow + 0.3))) * 0.45 * life, 0.3);
  glowL(gVif, exp(-max(cn.x, 0.0) * 4.5) * 0.5 * life * smoothstep(0.0, 0.05, ti), 0.4);
  shine(cn, 0.16, life * 1.4);
  float rise = out3(ti / 0.1) * (1.0 - smoothstep(0.25, 0.6, ti)) * (1.0 - 0.4 * uReduced);
  if (rise > 0.05) {
    float sb = 10.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float x = (fi - 3.0) * 0.62 + (hash(fi + 1.0) - 0.5) * 0.2;
      float hw = 0.14 + 0.12 * hash(fi + 4.0);
      vec2 tip = vec2(x + (hash(fi + 3.0) - 0.5) * 0.3, (1.0 + 1.1 * hash(fi + 2.0)) * rise);
      sb = min(sb, triangle(q, vec2(x - hw, -0.05), vec2(x + hw, -0.05), tip));
    }
    shine(vec3(sb, 0.7, 0.0), 0.08, 1.1);
  }
  vec2 C = vec2(0.0, 0.95);
  shine(ringE(q, C, vec2(0.72, 1.05), 0.03), 0.03, (1.0 - smoothstep(0.0, 0.12, ti)) * 1.1);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a = fi * 0.785 + 0.4 * hash(fi + 1.0);
    vec2 pos = C + vec2(cos(a), sin(a) * 1.2) * (0.5 + (1.6 + 1.2 * hash(fi + 2.0)) * ti) - vec2(0.0, 2.2) * ti * ti;
    float ks = 1.0 - smoothstep(0.2, 0.55, ti);
    shine(glintS(q, pos, 0.13, 0.018, ti * (8.0 + 6.0 * hash(fi + 3.0))), 0.018, ks);
  }
  burstL(q, C, ti, 1.7, 1.0);
  float r1 = 0.4 + 2.0 * out3(ti / 0.3);
  shine(ringE(e, vec2(0.0), vec2(r1), 0.08), 0.08, (1.0 - smoothstep(0.1, 0.4, ti)) * 1.2);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    vec2 pos = vec2((hash(fi + 5.0) - 0.5) * 3.6 * grow, 0.1 + mod(ti * (0.5 + 0.4 * hash(fi + 6.0)) + hash(fi + 7.0), 1.0) * 1.3);
    float tw = mix(1.0, 0.5 + 0.5 * sin(ti * 14.0 + fi * 2.0), 1.0 - uReduced);
    shine(glintS(q, pos, 0.07, 0.01, 0.0), 0.01, life * tw * smoothstep(0.15, 0.4, ti));
  }
}
`;

// ------------------------------------------------------------------------------------------------ Artillery Barrage

const FIRE = /* glsl */ `
void fire() { gHot = vec3(1.0, 0.93, 0.75); gVif = vec3(1.0, 0.42, 0.06); gVif2 = vec3(1.0, 0.65, 0.2); gDeep = vec3(0.45, 0.04, 0.0); }
`;

/** The muzzle: a flare thrown up and forward, a blinding cross, smoke thrown back, and the shell itself climbing out of the picture. */
const AR_MUZZLE = /* glsl */ `${KIT}${FIRE}
void draw(vec2 p) {
  fire();
  vec2 o = vec2(0.2, -1.4);
  float k = 1.0 - smoothstep(0.08, 0.28, uT);
  vec3 best = vec3(10.0, 0.0, 0.0);
  best = near_(best, strokeLens(p, o, o + vec2(cos(0.55), sin(0.55)) * 2.0, 0.13));
  best = near_(best, strokeLens(p, o, o + vec2(cos(0.85), sin(0.85)) * 1.4, 0.09));
  best = near_(best, strokeLens(p, o, o + vec2(cos(0.28), sin(0.28)) * 1.5, 0.09));
  shine(best, 0.13, k * 1.4 * smoothstep(0.0, 0.015, uT));
  shine(glintS(p, o, 0.9, 0.06, 0.55), 0.06, exp(-pow(uT / 0.04, 2.0)));
  vec3 back = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float a = 3.14159 + (fi - 2.0) * 0.32 + 0.1 * hash(fi + 1.0);
    float len = (0.5 + 0.6 * hash(fi + 2.0)) * out3(uT / 0.12);
    back = near_(back, strokeBlade(p, o + vec2(cos(a), sin(a)) * len, o + vec2(cos(a), sin(a)) * 0.1, 0.05));
  }
  shine(back, 0.05, k * 0.9);
  vec2 dir = vec2(cos(1.25), sin(1.25));
  float rise = out3(uT / 0.24);
  float s1 = 6.0 * rise, s0 = max(s1 - 2.4, 0.0);
  if (s1 > 0.05 && uT > 0.02) {
    shine(strokeBlade(p, o + dir * s0, o + dir * s1, 0.06), 0.06, (1.0 - smoothstep(0.2, 0.3, uT)) * 1.3);
    shine(glintS(p, o + dir * s1, 0.14, 0.02, 0.0), 0.02, 1.0 - smoothstep(0.2, 0.3, uT));
  }
}
`;

/** A shell falls on a cell from the caster's side, a mark closes on the floor, then the blast: fire, shock, debris, smoke and a scorch. */
const AR_SHELL = /* glsl */ `${KIT}${FIRE}
vec2 pathS(float f) { return vec2(mix(-2.8, 0.0, f), 0.4 + 4.7 * pow(1.0 - f, 1.5)); }
void draw(vec2 p) {
  fire();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float DESC = 0.36;
  float f = clamp(uT / DESC, 0.0, 1.0);
  float ti = uT - DESC;
  float rk = smoothstep(0.0, 0.2, uT) * (1.0 - smoothstep(DESC - 0.02, DESC + 0.04, uT));
  float rr = mix(1.5, 0.85, out3(uT / DESC));
  shine(ringE(e, vec2(0.0), vec2(rr), 0.03), 0.03, rk * 0.9);
  if (uT < DESC + 0.02) {
    vec2 head = pathS(f), mid = pathS(max(f - 0.12, 0.0)), tl = pathS(max(f - 0.3, 0.0));
    shine(strokeBlade(q, mid, head, 0.1), 0.1, 1.4);
    shine(strokeBlade(q, tl, mid, 0.06), 0.06, 0.9);
    shine(glintS(q, head, 0.2, 0.03, uT * 20.0), 0.03, 1.2);
  }
  if (ti >= 0.0) {
    float life = 1.0 - smoothstep(0.3, 0.9, ti);
    vec2 c0 = vec2(0.0, 0.5);
    glowL(vec3(0.03, 0.01, 0.0), exp(-dot(e, e) / 1.5) * 1.0 * smoothstep(0.0, 0.08, ti), 0.9);
    burstL(q, c0, ti, 2.0, 1.0);
    float up = out3(ti / 0.15) * (1.0 - 0.5 * smoothstep(0.2, 0.6, ti));
    vec3 tg = vec3(10.0, 0.0, 0.0);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float x = (fi - 2.5) * 0.3 + (hash(fi + uSeed) - 0.5) * 0.15;
      float fl = 0.06 * sin(uT * 30.0 + fi * 2.0) * (1.0 - 0.8 * uReduced);
      vec2 tip = vec2(x * 0.8 + fl, (1.3 + 1.4 * hash(fi + 2.0)) * up);
      tg = near_(tg, strokeLens(q, vec2(x, -0.05), tip, 0.22));
    }
    shine(tg, 0.22, life * 1.3);
    float r1 = 0.4 + 2.1 * out3(ti / 0.3);
    shine(ringE(e, vec2(0.0), vec2(r1), 0.09), 0.09, (1.0 - smoothstep(0.1, 0.42, ti)) * 1.3);
    float r2 = 0.3 + 1.5 * out3((ti - 0.06) / 0.3);
    shine(ringE(e, vec2(0.0), vec2(r2), 0.05), 0.05, (1.0 - smoothstep(0.15, 0.45, ti)) * step(0.06, ti));
    vec3 db = vec3(10.0, 0.0, 0.0);
    float dk = 0.0;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float lf = 0.3 + 0.25 * hash(fi + 1.0);
      if (ti < lf) {
        float a = (hash(fi + 2.0) - 0.5) * 2.6 + 1.5708, sp0 = 2.5 + 3.0 * hash(fi + 3.0);
        vec2 v = vec2(cos(a), sin(a)) * sp0;
        vec2 pos = c0 + v * ti - vec2(0.0, 6.0) * ti * ti;
        db = near_(db, strokeBlade(q, pos - normalize(v) * 0.25, pos, 0.025));
        dk = max(dk, 1.0 - ti / lf);
      }
    }
    shine(db, 0.025, dk);
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 c = vec2((fi - 1.0) * 0.5, 0.9 + (1.0 + 0.5 * fi) * ti * 1.6);
      float r = (0.4 + 0.3 * hash(fi + 3.0)) * (0.5 + 1.2 * out3(ti / 0.5));
      vec2 d = q - c;
      float n = fbm(d * 3.0 + fi * 3.0 + uT * 0.4 * (1.0 - uReduced));
      float m = 1.0 - smoothstep(0.45, 1.0, length(d) / (r * (0.6 + 0.8 * n)));
      float sm = smoothstep(0.04, 0.2, ti) * (1.0 - smoothstep(0.4, 0.95, ti));
      paint(mix(vec3(0.05, 0.03, 0.03), vec3(0.32, 0.17, 0.1), smoothstep(-0.5, 0.6, d.y / r)), m * 0.65 * sm);
    }
  }
}
`;

/** The finale on a cell of the field: a carpet of low fire with tongues that rise and embers that leave it. */
const AR_PYRE = /* glsl */ `${KIT}${FIRE}
void draw(vec2 p) {
  fire();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float grow = out3(uT / 0.18);
  float life = 1.0 - smoothstep(0.55, 0.95, uT);
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(e) / 1.25)) * 0.35 * grow * life, 0.3);
  vec3 tg = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float x = (fi - 3.0) * 0.24 + (hash(fi + uSeed) - 0.5) * 0.1;
    float fl = 0.7 + 0.3 * sin(uT * 14.0 * (1.0 - 0.8 * uReduced) + fi * 2.0);
    vec2 tip = vec2(x * 0.7, (0.7 + 1.0 * hash(fi + 2.0)) * grow * fl);
    tg = near_(tg, strokeLens(q, vec2(x, -0.05), tip, 0.15));
  }
  shine(tg, 0.15, life * 1.3);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 pos = vec2((hash(fi + 1.0) - 0.5) * 1.5, 0.3 + mod(uT * (0.7 + 0.5 * hash(fi + 2.0)) + hash(fi + 3.0), 1.0) * 1.8);
    shine(glintS(q, pos, 0.07, 0.01, 0.0), 0.01, life * smoothstep(0.1, 0.3, uT));
  }
}
`;

export const ULTIMATE_SKIRMISH_SHAPES: readonly DrawnShape[] = [
  { id: 'zenRise', width: 3.6, height: 6.8, duration: 1.0, mode: 'upright', lift: 2.7, body: ZEN_RISE },
  { id: 'zenFall', width: 3.6, height: 7.2, duration: 1.5, mode: 'upright', lift: 2.7, body: ZEN_FALL },
  { id: 'zenBlow', width: 6.8, height: 5.0, duration: 0.95, mode: 'upright', lift: 1.3, body: ZEN_BLOW },
  { id: 'silDepart', width: 2.8, height: 4.0, duration: 0.6, mode: 'upright', lift: 1.2, body: SIL_DEPART },
  { id: 'silArrive', width: 2.8, height: 4.0, duration: 0.5, mode: 'upright', lift: 1.2, body: SIL_ARRIVE },
  { id: 'silDark', width: 9.2, height: 6.6, duration: 1.3, mode: 'upright', lift: 0.4, body: SIL_DARK },
  { id: 'silCuts', width: 7.2, height: 3.8, duration: 1.2, mode: 'upright', lift: 0, body: SIL_CUTS },
  { id: 'fbGather', width: 3.6, height: 4.0, duration: 0.6, mode: 'upright', lift: 1.3, body: FB_GATHER },
  { id: 'fbSwing', width: 6.2, height: 4.4, duration: 0.7, mode: 'flip', lift: 0, body: FB_SWING },
  { id: 'fbBreak', width: 7.2, height: 5.2, duration: 1.5, mode: 'upright', lift: 1.0, body: FB_BREAK },
  { id: 'arMuzzle', width: 4.4, height: 4.6, duration: 0.5, mode: 'flip', lift: 1.4, body: AR_MUZZLE },
  { id: 'arShell', width: 6.6, height: 6.4, duration: 1.1, mode: 'flip', lift: 2.3, body: AR_SHELL },
  { id: 'arPyre', width: 3.4, height: 4.2, duration: 1.0, mode: 'upright', lift: 1.4, body: AR_PYRE },
];
