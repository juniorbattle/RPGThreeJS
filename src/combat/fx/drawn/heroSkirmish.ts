import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Non-ultimate skills of the skirmishers (Archer, Ninja, Rogue, Artillerist), drawn in the light style (OD-2026-12-08-A).
 * Every shape id starts with a short word of its skill so that it never meets another chantier's.
 *
 * Planes: a shape that draws on the floor has room below the ground (half its height minus its lift) for the floor ellipse
 * (radius / 2.6 plus the stroke), and keeps its light off the border.
 */

/** A thrown or lobbed body: its height above the chord between the two ends, a parabola. */
const ARC = /* glsl */ `
float arcY(float x, float len, float top) { float s = clamp(x / max(len, 0.01), 0.0, 1.0); return top * 4.0 * s * (1.0 - s); }
`;

// ------------------------------------------------------------------------------------------------ archer

const SKY = /* glsl */ `${LIGHT}
void sky() { gHot = vec3(0.85, 0.96, 1.0); gVif = vec3(0.15, 0.58, 1.0); gVif2 = vec3(0.45, 0.82, 1.0); gDeep = vec3(0.02, 0.15, 0.6); }
`;

/** The hawk comes down onto its landing in three streaks, spreads two wings of feathers, and the floor answers with a ring of wind. */
const HAWK = /* glsl */ `${SKY}
void draw(vec2 p) {
  sky();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float ti = uT - 0.1;
  float k = 1.0 - smoothstep(0.42, 0.78, uT);
  float dive = 1.0 - smoothstep(0.07, 0.14, uT);
  float fall = out3(uT / 0.1);
  for (int i = 0; i < 3; i++) {
    float fi = float(i) - 1.0;
    float top = mix(2.7, 0.5, fall);
    vec2 head = vec2(fi * 0.3, top);
    vec2 tail = vec2(fi * 0.7, top + 1.25);
    shine(strokeBlade(q, tail, head, 0.12 - 0.03 * abs(fi)), 0.12, dive * 1.3);
  }
  if (ti > -0.02) {
    float open = out3(max(ti, 0.0) / 0.16);
    vec2 w = vec2(abs(q.x), q.y);
    float wk = k * smoothstep(-0.02, 0.02, ti);
    for (int j = 0; j < 5; j++) {
      float fj = float(j);
      float ang = 0.08 + fj * 0.2 + 0.14 * (1.0 - open);
      float len = (2.05 - 0.14 * fj) * open;
      vec2 base = vec2(0.14, 0.85);
      vec2 tip = base + vec2(cos(ang), sin(ang)) * len;
      shine(strokeLens(w, base, tip, 0.07), 0.07, wk * 1.3);
    }
    shine(strokeArc(w, vec2(0.1, 0.5), vec2(2.0, 0.9), -0.05, 0.95 * open, 0.12), 0.12, wk * 1.3);
  }
  float rr = 0.35 + 1.2 * out3(ti / 0.3);
  float rk = (1.0 - smoothstep(0.1, 0.42, ti)) * step(0.0, ti);
  shine(strokeBow(e, vec2(0.0), vec2(rr), 1.5708, 1.57, 0.09), 0.09, rk * 1.2);
  shine(strokeBow(e, vec2(0.0), vec2(rr), -1.5708, 1.57, 0.09), 0.09, rk * 1.2);
  burstL(q, vec2(0.0, 0.5), ti, 1.1, 1.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 2.2;
    float life = 0.4 + 0.2 * hash(fi + 2.0);
    if (ti > 0.0 && ti < life) {
      float y = 0.2 + (1.2 + 1.4 * hash(fi + 3.0)) * ti;
      shine(strokeBlade(q, vec2(x, y - 0.4), vec2(x * 1.05, y), 0.035), 0.035, 1.0 - ti / life);
    }
  }
}
`;

const LIME = /* glsl */ `${LIGHT}
void lime() { gHot = vec3(0.88, 1.0, 0.5); gVif = vec3(0.55, 0.95, 0.08); gVif2 = vec3(0.8, 1.0, 0.2); gDeep = vec3(0.14, 0.4, 0.02); }
`;

/** Three arrows leave the bow straight up, one after the other, thin and long. */
const RAIN_UP = /* glsl */ `${LIME}
void draw(vec2 p) {
  lime();
  float k = 1.0 - smoothstep(0.3, 0.46, uT);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float ti = uT - fi * 0.06;
    if (ti < 0.0) continue;
    float ox = (fi - 1.0) * 0.28;
    float head = 0.3 + 2.2 * out3(ti / 0.2);
    float tail = max(head - 1.6, 0.0) + 0.3 * smoothstep(0.1, 0.3, ti);
    vec2 a = vec2(ox * 0.6, tail), b = vec2(ox * 1.6, head);
    shine(strokeBlade(p, a, b, 0.075), 0.075, k * 1.35);
    shine(glintS(p, b, 0.22, 0.02, 0.0), 0.02, k);
  }
  shine(glintS(p, vec2(0.0, 0.05), 0.55, 0.05, 0.0), 0.05, exp(-pow(uT / 0.06, 2.0)));
}
`;

/** One cell of the volley: seven arrows slant down onto it, stand in the floor and quiver; each landing is a small ring and a glint. */
const RAIN_FALL = /* glsl */ `${LIME}
void draw(vec2 p) {
  lime();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float life = 1.0 - smoothstep(0.5, 0.82, uT);
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(e) / 1.3)) * 0.3 * smoothstep(0.08, 0.3, uT) * life, 0.3);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 1.9;
    float land = 0.15 + 0.17 * hash(fi + 5.0);
    float rel = land - 0.1;
    if (uT < rel) continue;
    float f = clamp((uT - rel) / 0.1, 0.0, 1.0);
    float since = uT - land;
    if (f < 1.0) {
      float yh = mix(3.4, 0.0, f);
      vec2 head = vec2(x - 0.28 * yh, yh);
      vec2 tail = head + normalize(vec2(-0.28, 1.0)) * 1.0;
      shine(strokeBlade(q, tail, head, 0.1), 0.1, 1.35);
    } else {
      float quiver = 0.07 * sin(since * 60.0) * exp(-since * 7.0) * (1.0 - 0.8 * uReduced);
      vec2 base = vec2(x, 0.0), top = vec2(x - 0.12 + quiver, 0.9);
      shine(strokeBlade(q, top, base, 0.065), 0.065, life * 1.2);
      float rk = (1.0 - smoothstep(0.05, 0.24, since));
      float r = 0.15 + 0.55 * out3(since / 0.12);
      vec2 er = vec2(e.x - x, e.y);
      shine(strokeBow(er, vec2(0.0), vec2(r), 1.5708, 1.57, 0.045), 0.045, rk);
      shine(strokeBow(er, vec2(0.0), vec2(r), -1.5708, 1.57, 0.045), 0.045, rk);
      vec2 d = q - vec2(x, 0.12);
      glowL(gHot, exp(-dot(d, d) / 0.04) * 1.2 * (1.0 - smoothstep(0.0, 0.14, since)), 0.5);
    }
  }
}
`;

/** What the volley leaves in a body: three arrows stuck in the chest and a hot burst. */
const RAIN_HIT = /* glsl */ `${LIME}
void draw(vec2 p) {
  lime();
  float k = 1.0 - smoothstep(0.28, 0.58, uT);
  burstL(p, vec2(0.0), uT, 1.15, 1.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float quiver = 0.12 * sin(uT * 70.0 + fi) * exp(-uT * 9.0) * (1.0 - 0.8 * uReduced);
    vec2 base = vec2((fi - 1.0) * 0.28, -0.08 + 0.1 * fi);
    vec2 dir = normalize(vec2(-0.4 + quiver, 1.0));
    shine(strokeBlade(p, base + dir * 1.15, base, 0.06), 0.06, k * 1.3);
  }
  shine(glintS(p, vec2(0.0), 0.8, 0.045, 0.0), 0.045, exp(-pow(uT / 0.06, 2.0)));
}
`;

// ------------------------------------------------------------------------------------------------ ninja

const TOX = /* glsl */ `${LIGHT}
void tox() { gHot = vec3(0.95, 1.0, 0.7); gVif = vec3(0.4, 0.95, 0.08); gVif2 = vec3(0.7, 1.0, 0.25); gDeep = vec3(0.1, 0.3, 0.04); }
`;

/** Two crossing cuts, then the venom: a dark wound, drops that fall to the floor and bubbles that rise out of it. */
const VENOM_CUT = /* glsl */ `${TOX}
void draw(vec2 p) {
  tox();
  float g = p.y - uGround;
  vec2 e = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.55, 0.92, uT);
  vec2 a1 = vec2(-1.3, 1.0), b1 = vec2(1.2, -0.9);
  vec2 a2 = vec2(1.3, 0.95), b2 = vec2(-1.2, -0.85);
  vec2 h1 = mix(a1, b1, out3(uT / 0.09)), t1 = mix(a1, b1, 0.8 * smoothstep(0.12, 0.5, uT));
  vec2 h2 = mix(a2, b2, out3((uT - 0.05) / 0.09)), t2 = mix(a2, b2, 0.8 * smoothstep(0.16, 0.55, uT));
  if (distance(h1, t1) > 0.02) shine(strokeBlade(p, t1, h1, 0.14), 0.14, k * 1.4);
  if (uT > 0.05 && distance(h2, t2) > 0.02) shine(strokeBlade(p, t2, h2, 0.14), 0.14, k * 1.4);
  float ti = uT - 0.1;
  glowL(vec3(0.02, 0.09, 0.0), exp(-dot(p, p) / 0.2) * 1.3 * smoothstep(0.08, 0.2, uT) * k, 0.9);
  burstL(p, vec2(0.0), ti, 0.8, 0.9);
  float z = ti / 0.07;
  shine(glintS(p, vec2(0.0), 0.9, 0.05, 0.785), 0.05, exp(-z * z) * step(0.0, ti));
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    vec2 from = mix(i < 4 ? a1 : a2, i < 4 ? b1 : b2, 0.2 + 0.18 * mod(fi, 4.0));
    float tt = uT - 0.14 - fi * 0.035;
    float y = from.y - 2.6 * tt * tt;
    if (tt > 0.0 && y > uGround + 0.05) shine(strokeLens(p, vec2(from.x, y), vec2(from.x, y + 0.34), 0.085), 0.085, k * 1.4);
  }
  float pu = out3((uT - 0.3) / 0.3);
  if (pu > 0.0) {
    glowL(gVif, (1.0 - smoothstep(0.3, 1.0, length(e) / (0.95 * pu))) * 0.5 * k, 0.4);
    shine(strokeBow(e, vec2(0.0), vec2(0.9 * pu), 1.5708, 1.57, 0.045), 0.045, k * 0.9);
    shine(strokeBow(e, vec2(0.0), vec2(0.9 * pu), -1.5708, 1.57, 0.045), 0.045, k * 0.9);
  }
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 1.0) - 0.5) * 1.0, mod(uT * 0.9 + hash(fi + 2.0), 1.0) * 1.1 + 0.1);
    shine(strokeBow(p, c, vec2(0.07), 0.0, 3.0, 0.016), 0.016, k * step(0.22, uT));
  }
}
`;

const BLOOD = /* glsl */ `${LIGHT}
void shade() { gHot = vec3(1.0, 0.5, 0.3); gVif = vec3(0.8, 0.0, 0.02); gVif2 = vec3(0.95, 0.12, 0.02); gDeep = vec3(0.22, 0.0, 0.0); }
`;

/** Cut from behind, thin and dark: a long red line with a dark smear following it, a second line against it, blood flung forward. */
const SHADOW_CUT = /* glsl */ `${BLOOD}
void slash(vec2 p, vec2 a, vec2 b, float start, float w, float k) {
  float t0 = uT - start;
  if (t0 < 0.0) return;
  vec2 h = mix(a, b, out3(t0 / 0.08)), t = mix(a, b, 0.85 * smoothstep(0.03, 0.18, t0));
  if (distance(h, t) < 0.02) return;
  vec3 sm = strokeLens(p, t - (b - a) * 0.04, h, w * 4.0);
  glowL(vec3(0.01, 0.0, 0.04), (1.0 - smoothstep(-0.25, 0.05, sm.x)) * 1.1 * k, 1.0);
  shine(strokeBlade(p, t, h, w), w, k * 1.4);
  vec2 off = vec2(0.0, 0.34 * sign(b.y - a.y + 0.01));
  shine(strokeBlade(p, t + off, h + off, 0.03), 0.03, k * 0.8);
}
void draw(vec2 p) {
  shade();
  float k = 1.0 - smoothstep(0.32, 0.55, uT);
  slash(p, vec2(-2.1, 0.75), vec2(2.0, -0.55), 0.0, 0.1, k);
  slash(p, vec2(1.9, 0.55), vec2(-1.7, -0.7), 0.06, 0.08, k);
  float ti = uT - 0.12;
  gHot = vec3(1.0, 0.35, 0.12);
  burstL(p, vec2(0.1, 0.0), ti, 1.0, 1.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (ti > 0.0 && ti < 0.3) {
      vec2 v = vec2(2.0 + 2.0 * hash(fi + 1.0), (hash(fi + 2.0) - 0.4) * 2.0);
      vec2 pos = vec2(0.1, 0.0) + v * ti - vec2(0.0, 3.0) * ti * ti;
      shine(strokeBlade(p, pos - normalize(v) * 0.3, pos, 0.025), 0.025, 1.0 - ti / 0.3);
    }
  }
}
`;

const STEELL = /* glsl */ `${LIGHT}
void steel() { gHot = vec3(0.92, 0.96, 1.0); gVif = vec3(0.6, 0.76, 1.0); gVif2 = vec3(0.85, 0.92, 1.0); gDeep = vec3(0.08, 0.18, 0.5); }
`;

/** A flask spinning through the air on its arc. The engine only keeps the timing. */
const SMOKE_FLASK = /* glsl */ `${STEELL}${ARC}
void draw(vec2 p) {
  steel();
  float len = max(uLen, 0.5);
  float x = p.x + len * 0.5;
  float head = uT * 10.0;
  if (head > len) return;
  float top = clamp(0.3 * len + 0.4, 0.7, 1.7);
  vec2 q = vec2(x, p.y);
  vec2 pos = vec2(head, arcY(head, len, top));
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float h0 = max(head - 0.35 * (fi + 1.0), 0.0), h1 = max(head - 0.35 * fi, 0.0);
    shine(strokeBlade(q, vec2(h0, arcY(h0, len, top)), vec2(h1, arcY(h1, len, top)), 0.065 - 0.01 * fi), 0.065, 1.2 - 0.25 * fi);
  }
  shine(glintS(q, pos, 0.22, 0.035, uT * 22.0), 0.035, 1.3);
  vec2 d = q - pos;
  glowL(gVif, exp(-dot(d, d) / 0.05) * 0.8, 0.5);
}
`;

/** The flask breaks: grey billows swell on the cell, lit at their edges, with slow threads of steel turning in them. */
const SMOKE_CLOUD = /* glsl */ `${STEELL}
void draw(vec2 p) {
  gHot = vec3(0.85, 0.88, 0.95); gVif = vec3(0.55, 0.6, 0.75); gVif2 = vec3(0.75, 0.8, 0.92); gDeep = vec3(0.1, 0.12, 0.25);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float life = 1.0 - smoothstep(0.95, 1.3, uT);
  float grow = out3(uT / 0.35);
  float drift = uT * (1.0 - 0.8 * uReduced);
  for (int i = 0; i < 11; i++) {
    float fi = float(i);
    float ang = hash(fi + 1.0) * 6.2832;
    vec2 c = vec2(cos(ang) * 0.85 * hash(fi + 2.0) * grow, 0.35 + 0.95 * hash(fi + 3.0) * grow + 0.1 * sin(drift * 1.2 + fi));
    float r = (0.36 + 0.32 * hash(fi + 4.0)) * (0.3 + 0.7 * grow);
    vec2 d = q - c;
    float n = fbm(d * 3.0 + fi * 3.0 + drift * 0.5);
    float m = 1.0 - smoothstep(0.45, 1.0, length(d) / (r * (0.55 + 0.9 * n)));
    float top = smoothstep(-0.6, 0.7, d.y / r + (n - 0.5));
    paint(mix(vec3(0.03, 0.04, 0.08), vec3(0.26, 0.29, 0.42), top), m * 0.8 * life);
  }
  shine(strokeBow(q, vec2(0.0, 0.85), vec2(1.1, 0.75), drift * 1.4, 1.1, 0.04), 0.04, life * 0.8 * grow);
  float z = (uT - 0.04) / 0.07;
  shine(glintS(q, vec2(0.0, 0.7), 0.9, 0.05, 0.0), 0.05, exp(-z * z));
}
`;

/** The veil on the caster: a ring on the floor and a dome of steel meridians turning round it. */
const SMOKE_VEIL = /* glsl */ `${STEELL}
void draw(vec2 p) {
  steel();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.18);
  float k = 1.0 - smoothstep(0.55, 0.8, uT);
  float spin = uT * 2.0 * (1.0 - 0.8 * uReduced);
  shine(strokeBow(e, vec2(0.0), vec2(1.05 * open), 1.5708, 1.57, 0.07), 0.07, k * 1.2);
  shine(strokeBow(e, vec2(0.0), vec2(1.05 * open), -1.5708, 1.57, 0.07), 0.07, k * 1.2);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float rx = 1.0 * abs(cos(spin + fi * 1.047)) * open + 0.04;
    shine(strokeBow(q, vec2(0.0), vec2(rx, 1.7 * open), 1.5708, 1.57, 0.045), 0.045, k * 0.9);
  }
  glowL(gVif2, (1.0 - smoothstep(0.3, 1.0, length(e) / 1.1)) * 0.3 * open * k, 0.3);
}
`;

// ------------------------------------------------------------------------------------------------ rogue

/** One jab at the vital point: a ring closes, a long needle goes in, the red comes out behind. */
const SNEAK_JAB = /* glsl */ `${STEELL}
void draw(vec2 p) {
  steel();
  float k = 1.0 - smoothstep(0.28, 0.5, uT);
  vec2 hit = vec2(0.1, 0.0);
  float lockk = 1.0 - smoothstep(0.03, 0.08, uT);
  float rl = mix(0.95, 0.22, out3(uT / 0.05));
  shine(strokeBow(p, hit, vec2(rl), 0.0, 3.1, 0.035), 0.035, lockk);
  shine(strokeBow(p, hit, vec2(rl), 3.14159, 3.1, 0.035), 0.035, lockk);
  float jab = out3((uT - 0.02) / 0.04);
  vec2 from = vec2(-2.0, -0.7);
  vec2 head = mix(from, hit, jab);
  float quiver = 0.04 * sin(uT * 90.0) * exp(-max(uT - 0.06, 0.0) * 12.0) * (1.0 - 0.8 * uReduced);
  if (uT > 0.02) {
    shine(strokeBlade(p, from + vec2(0.0, quiver), head, 0.1), 0.1, k * 1.4);
    shine(strokeBlade(p, from + vec2(0.4, 0.45), head + vec2(-0.1, 0.1), 0.035), 0.035, k * 0.8);
  }
  gVif = vec3(0.9, 0.02, 0.05); gVif2 = vec3(1.0, 0.2, 0.12); gHot = vec3(1.0, 0.4, 0.2); gDeep = vec3(0.25, 0.0, 0.0);
  float ti = uT - 0.06;
  burstL(p, hit, ti, 1.05, 1.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float a = (fi - 1.5) * 0.4;
    vec2 dir = vec2(cos(a), sin(a));
    shine(strokeBlade(p, hit + dir * 0.1, hit + dir * out3(ti / 0.1) * (0.8 + 0.3 * hash(fi + 2.0)), 0.035), 0.035, k * step(0.0, ti));
  }
  float z = ti / 0.07;
  shine(glintS(p, hit, 1.0, 0.05, 0.0), 0.05, exp(-z * z) * step(0.0, ti));
}
`;

const AMBERS = /* glsl */ `${LIGHT}
void ironJaw() { gHot = vec3(0.9, 0.95, 1.0); gVif = vec3(0.45, 0.65, 1.0); gVif2 = vec3(0.75, 0.88, 1.0); gDeep = vec3(0.06, 0.14, 0.5); }
void amber() { gHot = vec3(1.0, 0.92, 0.7); gVif = vec3(1.0, 0.6, 0.08); gVif2 = vec3(1.0, 0.8, 0.3); gDeep = vec3(0.45, 0.15, 0.0); }
`;

/** The trap is thrown: a spinning knot of steel on a short arc. */
const TRAP_FLIGHT = /* glsl */ `${AMBERS}${ARC}
void draw(vec2 p) {
  ironJaw();
  float len = max(uLen, 0.5);
  float x = p.x + len * 0.5;
  float f = clamp(uT / 0.16, 0.0, 1.0);
  if (uT > 0.17) return;
  float head = len * f;
  float top = clamp(0.28 * len + 0.4, 0.6, 1.5);
  vec2 q = vec2(x, p.y);
  vec2 pos = vec2(head, arcY(head, len, top));
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float h0 = max(head - 0.4 * (fi + 1.0), 0.0), h1 = max(head - 0.4 * fi, 0.0);
    shine(strokeBlade(q, vec2(h0, arcY(h0, len, top)), vec2(h1, arcY(h1, len, top)), 0.07 - 0.015 * fi), 0.07, 1.2 - 0.3 * fi);
  }
  shine(glintS(q, pos, 0.3, 0.05, uT * 28.0), 0.05, 1.3);
  shine(glintS(q, pos, 0.2, 0.04, uT * 28.0 + 0.8), 0.04, 1.1);
}
`;

/** A toothed mouth: the lower jaw springs up and the upper one drops, the teeth interlock; the floor cracks, splinters fly and an amber shackle stays round the ankles. */
const TRAP_JAWS = /* glsl */ `${AMBERS}
void draw(vec2 p) {
  ironJaw();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.5, 0.82, uT);
  float close = smoothstep(0.0, 0.085, uT);
  float sep = mix(1.05, 0.04, close * close);
  float jk = k * smoothstep(0.0, 0.02, uT);
  float yc = 1.15;
  for (int s = 0; s < 2; s++) {
    vec2 m = vec2(q.x, s == 0 ? q.y : 2.0 * yc - q.y);
    float rim = yc - sep;
    shine(strokeBow(m, vec2(0.0, rim), vec2(1.0, 0.55), -1.5708, 1.2, 0.065), 0.065, jk * 1.3);
    for (int j = 0; j < 6; j++) {
      float x = -0.78 + 0.31 * float(j) + (s == 1 ? 0.155 : 0.0);
      float gum = rim - 0.55 * sqrt(max(1.0 - x * x / 1.0, 0.0));
      shine(strokeBlade(m, vec2(x + 0.02, gum + 0.72), vec2(x, gum), 0.06), 0.06, jk * 1.3);
    }
  }
  float ti = uT - 0.085;
  if (ti > 0.0) {
    amber();
    float ck = k * (1.0 - smoothstep(0.3, 0.6, ti));
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float a = 0.3 + fi * 1.257 + 0.3 * hash(fi);
      vec2 dir = vec2(cos(a), sin(a));
      shine(strokeBlade(e, vec2(0.0), dir * (1.0 + 0.3 * hash(fi + 4.0)) * out3(ti / 0.12), 0.07), 0.07, ck * 1.3);
    }
    float rk = k * smoothstep(0.03, 0.12, ti);
    vec2 sh = vec2(p.x, (g - 0.28) * 3.0);
    shine(strokeBow(sh, vec2(0.0), vec2(0.62), 1.5708, 1.57, 0.06), 0.06, rk);
    shine(strokeBow(sh, vec2(0.0), vec2(0.62), -1.5708, 1.57, 0.06), 0.06, rk);
    burstL(q, vec2(0.0, yc), ti, 0.8, 0.8);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life = 0.3 + 0.2 * hash(fi + 3.0);
      if (ti < life) {
        vec2 v = vec2((hash(fi + 1.0) - 0.5) * 3.0, 2.2 + 1.8 * hash(fi + 2.0));
        vec2 pos = vec2(0.0, 0.2) + v * ti - vec2(0.0, 7.0) * ti * ti;
        vec2 vel = v - vec2(0.0, 14.0) * ti;
        shine(strokeLens(q, pos - normalize(vel) * 0.18, pos, 0.04), 0.04, 1.0 - ti / life);
      }
    }
  }
}
`;

// ------------------------------------------------------------------------------------------------ artillerist

const FIREL = /* glsl */ `${LIGHT}
void fire() { gHot = vec3(1.0, 0.72, 0.3); gVif = vec3(1.0, 0.32, 0.0); gVif2 = vec3(1.0, 0.55, 0.08); gDeep = vec3(0.5, 0.04, 0.0); }
`;

/** Muzzle flare at the gun, then a hot tracer to the target. The engine only keeps the flight time. */
const CAL_SHOT = /* glsl */ `${FIREL}
void draw(vec2 p) {
  fire();
  float len = max(uLen, 0.5);
  float x = p.x + len * 0.5;
  vec2 q = vec2(x, p.y);
  float mk = 1.0 - smoothstep(0.05, 0.16, uT);
  if (mk > 0.0) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i) - 1.0;
      vec2 dir = vec2(cos(fi * 0.28), sin(fi * 0.28));
      float reach = i == 1 ? 1.25 : 0.75;
      shine(strokeLens(q, dir * 0.05, dir * reach * out3(uT / 0.04), 0.12), 0.12, mk * 1.3);
    }
    shine(glintS(q, vec2(0.05, 0.0), 0.7, 0.07, 0.0), 0.07, mk);
    glowL(mix(gVif2, gHot, 0.4), exp(-dot(q, q) / 0.06) * 1.5 * mk, 0.5);
  }
  float head = uT * 36.0;
  if (head > len) return;
  shine(strokeBlade(q, vec2(max(head - 1.5, 0.0), 0.0), vec2(head, 0.0), 0.05), 0.05, 1.4);
  shine(strokeBlade(q, vec2(max(head - 0.7, 0.0), 0.0), vec2(head + 0.05, 0.0), 0.095), 0.095, 1.0);
  shine(glintS(q, vec2(head + 0.05, 0.0), 0.2, 0.014, 0.0), 0.014, 1.0);
}
`;

/** A heavy round lands: a bloom of white that blinds, a hot burst, a flare across, embers that fall. */
const CAL_IMPACT = /* glsl */ `${FIREL}
void draw(vec2 p) {
  fire();
  float k = 1.0 - smoothstep(0.3, 0.6, uT);
  burstL(p, vec2(0.0), uT, 1.0, 1.0);
  float bk = 1.0 - smoothstep(0.0, 0.34, uT);
  glowL(mix(gVif, gHot, 0.2), exp(-dot(p, p) / 0.22) * 1.3 * bk, 0.6);
  glowL(gHot, exp(-dot(p, p) / 0.04) * 1.4 * bk, 0.7);
  float z = uT / 0.07;
  shine(glintS(p, vec2(0.0), 1.35, 0.06, 0.0), 0.06, exp(-z * z));
  float r = 0.15 + 0.95 * out3(uT / 0.13);
  shine(strokeBow(p, vec2(0.0), vec2(r), 0.0, 3.1, 0.06), 0.06, (1.0 - smoothstep(0.08, 0.26, uT)));
  shine(strokeBow(p, vec2(0.0), vec2(r), 3.14159, 3.1, 0.06), 0.06, (1.0 - smoothstep(0.08, 0.26, uT)));
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float life = 0.35 + 0.2 * hash(fi + 1.0);
    if (uT < life) {
      float a = hash(fi + 2.0) * 6.2832;
      vec2 v = vec2(cos(a), sin(a) + 0.6) * (1.6 + 1.8 * hash(fi + 3.0));
      vec2 pos = v * uT - vec2(0.0, 5.0) * uT * uT;
      vec2 vel = v - vec2(0.0, 10.0) * uT;
      shine(strokeLens(p, pos - normalize(vel) * 0.18, pos, 0.04), 0.04, k * (1.0 - uT / life));
    }
  }
}
`;

/** The charge left behind goes off: a ball of fire on the cell, rays, a double shock ring on the floor, debris, dark smoke and a scorch. */
const RETREAT_BLAST = /* glsl */ `${FIREL}
void draw(vec2 p) {
  fire();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.45, 0.85, uT);
  vec2 c = vec2(0.0, 0.7);
  float R = 0.35 + 0.8 * out3(uT / 0.12);
  float fb = 1.0 - smoothstep(0.1, 0.5, uT);
  vec2 d = q - c;
  float n = fbm(d * 3.0 + uSeed);
  float ball = 1.0 - smoothstep(0.55, 1.0, length(d) / (R * (0.8 + 0.4 * n)));
  glowL(vec3(0.05, 0.02, 0.01), (1.0 - smoothstep(0.2, 1.0, length(e) / (1.1 + 0.8 * out3(uT / 0.2)))) * 0.8 * smoothstep(0.05, 0.2, uT) * (1.0 - smoothstep(0.6, 1.0, uT)), 0.9);
  glowL(mix(gVif, gHot, 0.08), ball * 1.5 * fb, 0.65);
  glowL(gHot, (1.0 - smoothstep(0.0, 1.0, length(d) / (R * 0.3))) * 1.2 * fb, 0.7);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float age = uT - 0.02 - fi * 0.07;
    if (age > 0.0) {
      float r = 0.4 + (1.7 - 0.3 * fi) * out3(age / 0.3);
      float rk = (1.0 - smoothstep(0.1, 0.4, age)) * (1.0 - 0.2 * fi);
      shine(strokeBow(e, vec2(0.0), vec2(r), 1.5708, 1.57, 0.1), 0.1, rk * 1.3);
      shine(strokeBow(e, vec2(0.0), vec2(r), -1.5708, 1.57, 0.1), 0.1, rk * 1.3);
    }
  }
  float grow = out3(uT / 0.1);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float a = fi * 0.698 + 0.3 * hash(fi);
    vec2 dir = vec2(cos(a), sin(a));
    float len = (1.5 + 0.8 * mod(fi, 2.0) + 0.3 * hash(fi + 2.0)) * grow;
    shine(strokeLens(q, c + dir * 0.35, c + dir * len, 0.1), 0.1, (1.0 - smoothstep(0.14, 0.4, uT)) * 1.3);
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float life = 0.4 + 0.25 * hash(fi + 3.0);
    if (uT < life) {
      float a = (hash(fi + 1.0) - 0.5) * 3.0;
      vec2 v = vec2(sin(a), cos(a) * 0.6 + 0.8) * (2.2 + 2.2 * hash(fi + 2.0));
      vec2 pos = c + v * uT - vec2(0.0, 6.0) * uT * uT;
      vec2 vel = v - vec2(0.0, 12.0) * uT;
      shine(strokeLens(q, pos - normalize(vel) * 0.2, pos, 0.06), 0.06, 1.2 * (1.0 - uT / life));
    }
  }
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float tt = uT - 0.12;
    if (tt > 0.0) {
      vec2 sc = vec2((hash(fi + 1.0) - 0.5) * 1.6, 0.6 + tt * (0.7 + 0.5 * hash(fi + 2.0)));
      vec2 dd = q - sc;
      glowL(vec3(0.03, 0.025, 0.03), exp(-dot(dd, dd) / (0.14 + 0.2 * tt)) * 0.9 * (1.0 - smoothstep(0.3, 0.9, uT)), 0.6);
    }
  }
  burstL(q, c, uT - 0.02, 1.1, 0.8);
}
`;

/** The shell spins over its high arc, trailing embers. The engine only keeps the timing. */
const GREN_ARC = /* glsl */ `${FIREL}${ARC}
void draw(vec2 p) {
  fire();
  float len = max(uLen, 0.5);
  float x = p.x + len * 0.5;
  float head = uT * 11.0;
  if (head > len) return;
  float top = clamp(0.3 * len + 0.5, 0.8, 1.9);
  vec2 q = vec2(x, p.y);
  vec2 pos = vec2(head, arcY(head, len, top));
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float h0 = max(head - 0.4 * (fi + 1.0), 0.0), h1 = max(head - 0.4 * fi, 0.0);
    shine(strokeBlade(q, vec2(h0, arcY(h0, len, top)), vec2(h1, arcY(h1, len, top)), 0.075 - 0.014 * fi), 0.075, 1.2 - 0.25 * fi);
  }
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float hh = max(head - 0.25 - 0.3 * fi, 0.0);
    vec2 c = vec2(hh, arcY(hh, len, top) + 0.1 * sin(uT * 30.0 + fi * 2.0) - 0.05 * fi);
    shine(glintS(q, c, 0.09, 0.012, 0.0), 0.012, 0.9 - 0.15 * fi);
  }
  shine(glintS(q, pos, 0.28, 0.045, uT * 18.0), 0.045, 1.3);
  vec2 d = q - pos;
  glowL(gVif, exp(-dot(d, d) / 0.06) * 0.9, 0.5);
}
`;

/** The grenade bursts on its point: a white flash, a shock ring, ember arcs and a grey puff. */
const GREN_POP = /* glsl */ `${FIREL}
void draw(vec2 p) {
  fire();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.3, 0.55, uT);
  vec2 c = vec2(0.0, 0.6);
  float R = 0.3 + 0.75 * out3(uT / 0.1);
  vec2 d = q - c;
  float fb = 1.0 - smoothstep(0.06, 0.3, uT);
  glowL(mix(gVif, gHot, 0.12), (1.0 - smoothstep(0.5, 1.0, length(d) / R)) * 1.5 * fb, 0.7);
  glowL(gHot, (1.0 - smoothstep(0.0, 1.0, length(d) / (R * 0.4))) * 1.3 * fb, 0.8);
  float r = 0.3 + 1.2 * out3(uT / 0.22);
  float rk = 1.0 - smoothstep(0.08, 0.34, uT);
  shine(strokeBow(e, vec2(0.0), vec2(r), 1.5708, 1.57, 0.09), 0.09, rk * 1.2);
  shine(strokeBow(e, vec2(0.0), vec2(r), -1.5708, 1.57, 0.09), 0.09, rk * 1.2);
  burstL(q, c, uT, 1.0, 0.9);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float life = 0.35 + 0.2 * hash(fi + 1.0);
    if (uT < life) {
      float a = (hash(fi + 2.0) - 0.5) * 2.6;
      vec2 v = vec2(sin(a), cos(a) * 0.7 + 0.7) * (2.0 + 2.2 * hash(fi + 3.0));
      vec2 pos = c + v * uT - vec2(0.0, 6.0) * uT * uT;
      vec2 vel = v - vec2(0.0, 12.0) * uT;
      if (pos.y > 0.0) shine(strokeLens(q, pos - normalize(vel) * 0.18, pos, 0.05), 0.05, 1.2 * (1.0 - uT / life));
    }
  }
  vec2 sm = q - vec2(0.0, 0.5 + uT * 0.9);
  glowL(vec3(0.05, 0.045, 0.05), exp(-dot(sm, sm) / 0.2) * 0.8 * smoothstep(0.05, 0.15, uT) * (1.0 - smoothstep(0.35, 0.55, uT)), 0.6);
}
`;

/** The fire spreads on the cell: a carpet of low licking tongues that sway, a puddle of heat on the floor and rising embers. */
const GREN_BLAZE = /* glsl */ `${FIREL}
void draw(vec2 p) {
  fire();
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.6, 0.95, uT);
  float wake = out3(uT / 0.12);
  glowL(gVif, (1.0 - smoothstep(0.2, 1.0, length(e) / 1.15)) * 0.45 * wake * k, 0.4);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float x = (fi - 3.5) * 0.24 + (hash(fi + 1.0) - 0.5) * 0.14;
    float base = (hash(fi + 7.0) - 0.5) * 0.3;
    float flick = 0.75 + 0.25 * sin(uT * (11.0 + 5.0 * hash(fi + 2.0)) * (1.0 - 0.8 * uReduced) + fi * 1.7);
    float hgt = (0.7 + 0.85 * hash(fi + 3.0)) * wake * flick;
    float lean = 0.24 * sin(uT * 4.0 * (1.0 - 0.8 * uReduced) + fi * 1.3) + (x < 0.0 ? -0.1 : 0.1);
    shine(strokeBlade(q, vec2(x + lean, base + hgt), vec2(x, base - 0.05), 0.14), 0.14, k * 1.3);
  }
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float rise = (uT - 0.08) * (1.0 + hash(fi + 1.0)) + 0.1 + hash(fi + 2.0) * 0.2;
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 1.3 + 0.1 * sin(uT * 6.0 + fi), rise);
    if (uT > 0.08 && rise < 1.9) shine(strokeBlade(q, c - vec2(0.0, 0.18), c, 0.016), 0.016, k);
  }
}
`;

export const HAWK_LEAP: DrawnShape = { id: 'hawkLeap', width: 5.2, height: 5.2, duration: 0.85, mode: 'upright', lift: 1.5, body: HAWK };
export const RAIN_LAUNCH: DrawnShape = { id: 'rainUp', width: 2.4, height: 4.4, duration: 0.5, mode: 'upright', lift: 1.2, body: RAIN_UP };
export const RAIN_VOLLEY: DrawnShape = { id: 'rainFall', width: 3.4, height: 6.4, duration: 0.85, mode: 'upright', lift: 2.4, body: RAIN_FALL };
export const RAIN_STUCK: DrawnShape = { id: 'rainHit', width: 3.0, height: 3.0, duration: 0.6, mode: 'upright', body: RAIN_HIT };
export const VENOM_X: DrawnShape = { id: 'venomCut', width: 3.6, height: 4.4, duration: 1.0, mode: 'upright', body: VENOM_CUT };
export const SHADOW_SLASH: DrawnShape = { id: 'shadowCut', width: 5.0, height: 3.0, duration: 0.55, mode: 'flip', body: SHADOW_CUT };
export const SMOKE_FLASK_FLIGHT: DrawnShape = { id: 'smokeFlask', width: 1.6, height: 4.0, duration: 0.9, mode: 'span', body: SMOKE_FLASK };
export const SMOKE_BILLOWS: DrawnShape = { id: 'smokeCloud', width: 3.6, height: 4.2, duration: 1.35, mode: 'upright', lift: 1.5, body: SMOKE_CLOUD };
export const SMOKE_DOME: DrawnShape = { id: 'smokeVeil', width: 3.2, height: 4.2, duration: 0.85, mode: 'upright', lift: 1.5, body: SMOKE_VEIL };
export const SNEAK_STAB: DrawnShape = { id: 'sneakJab', width: 4.4, height: 2.8, duration: 0.5, mode: 'flip', body: SNEAK_JAB };
export const TRAP_THROWN: DrawnShape = { id: 'trapFlight', width: 1.6, height: 4.0, duration: 0.2, mode: 'span', body: TRAP_FLIGHT };
export const TRAP_SNAP: DrawnShape = { id: 'trapJaws', width: 3.6, height: 4.4, duration: 0.9, mode: 'upright', lift: 1.3, body: TRAP_JAWS };
export const CAL_TRACER: DrawnShape = { id: 'calShot', width: 2.0, height: 1.6, duration: 0.4, mode: 'span', body: CAL_SHOT };
export const CAL_HIT: DrawnShape = { id: 'calImpact', width: 3.4, height: 3.4, duration: 0.65, mode: 'upright', body: CAL_IMPACT };
export const RETREAT_BOOM: DrawnShape = { id: 'retreatBlast', width: 6.0, height: 5.6, duration: 1.0, mode: 'upright', lift: 1.6, body: RETREAT_BLAST };
export const GRENADE_FLIGHT: DrawnShape = { id: 'grenadeArc', width: 1.6, height: 4.4, duration: 0.9, mode: 'span', body: GREN_ARC };
export const GRENADE_BURST: DrawnShape = { id: 'grenadePop', width: 4.0, height: 4.4, duration: 0.6, mode: 'upright', lift: 1.4, body: GREN_POP };
export const GRENADE_FIRE: DrawnShape = { id: 'grenadeBlaze', width: 2.8, height: 3.4, duration: 1.0, mode: 'upright', lift: 1.1, body: GREN_BLAZE };

export const HERO_SKIRMISH_SHAPES: readonly DrawnShape[] = [
  HAWK_LEAP, RAIN_LAUNCH, RAIN_VOLLEY, RAIN_STUCK, VENOM_X, SHADOW_SLASH, SMOKE_FLASK_FLIGHT, SMOKE_BILLOWS, SMOKE_DOME, SNEAK_STAB,
  TRAP_THROWN, TRAP_SNAP, CAL_TRACER, CAL_HIT, RETREAT_BOOM, GRENADE_FLIGHT, GRENADE_BURST, GRENADE_FIRE,
];
