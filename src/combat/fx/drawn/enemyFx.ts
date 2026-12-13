import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * The seven ordinary enemy skills, drawn in the light style (OD-2026-12-08-A): Heavy Strike, Crush, Dark Bolt, Hex, Venom Strike,
 * Binding Shot and Dragon Breath. Every shape that draws on the floor has a plane with room below the ground: the room is half the
 * plane's height minus its lift, and it must hold the floor ellipse (radius / 2.6).
 */

/** An overhead blow: one heavy arc, a burst at the contact, a short shock ring and a dark scorch on the floor, stones thrown. */
const HEAVY = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.88, 0.6); gVif = vec3(0.95, 0.5, 0.12); gVif2 = vec3(1.0, 0.7, 0.3); gDeep = vec3(0.45, 0.12, 0.02);
  float ti = uT - 0.1;
  float g = p.y - uGround;
  float head = mix(1.5, -0.35, out3(uT / 0.1));
  float tail = mix(1.5, -0.35, out3((uT - 0.06) / 0.3));
  float k = 1.0 - smoothstep(0.35, 0.65, uT);
  vec2 c = vec2(-0.9, 1.0);
  vec2 hit = vec2(0.8, 0.3);
  if (tail - head > 0.02) {
    shine(strokeArc(p, c, vec2(1.9), tail, head, 0.3), 0.3, k * 1.4);
    shine(strokeArc(p, c, vec2(2.25), mix(tail, head, 0.4), head, 0.07), 0.07, k);
  }
  vec2 fr = vec2(p.x - 0.6, g * 2.6);
  float spread = out3(ti / 0.14);
  glowL(vec3(0.16, 0.05, 0.0), (1.0 - smoothstep(0.2, 1.0, length(fr) / (0.5 + 1.0 * spread))) * 0.8 * (1.0 - smoothstep(0.4, 0.8, ti)) * step(0.0, ti), 0.9);
  float radius = 0.4 + 1.3 * out3(ti / 0.3);
  float rk = (1.0 - smoothstep(0.2, 0.5, ti)) * step(0.0, ti);
  shine(strokeBow(fr, vec2(0.0), vec2(radius), 1.5708, 1.57, 0.08), 0.08, rk * 1.2);
  shine(strokeBow(fr, vec2(0.0), vec2(radius), -1.5708, 1.57, 0.08), 0.08, rk * 1.2);
  burstL(p, hit, ti, 1.4, 1.0);
  if (ti > 0.0) shine(glintS(p, hit, 1.2, 0.06, 0.4), 0.06, exp(-pow(ti / 0.07, 2.0)));
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float life = 0.3 + 0.2 * hash(fi + 3.0);
    if (ti > 0.0 && ti < life) {
      float a = (hash(fi + 1.0) - 0.5) * 2.2, sp = 2.0 + 2.4 * hash(fi + 2.0);
      vec2 v0 = vec2(cos(a) * sp * 0.8 + 0.5, 1.8 + abs(sin(a)) * sp * 0.5);
      vec2 pos = vec2(0.7, 0.05) + v0 * ti - vec2(0.0, 5.0) * ti * ti;
      vec2 vel = v0 - vec2(0.0, 10.0) * ti;
      if (pos.y > -0.05) shine(strokeLens(vec2(p.x, g), pos - normalize(vel) * 0.2, pos, 0.07), 0.07, 1.1 * (1.0 - ti / life));
    }
  }
}
`;

/** A blow on the caster's own floor: three rings that run out, stones that rise with them, cracks, and the dark scorch. */
const CRUSH = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.85, 0.55); gVif = vec3(0.85, 0.46, 0.12); gVif2 = vec3(0.95, 0.65, 0.3); gDeep = vec3(0.35, 0.1, 0.02);
  float g = p.y - uGround;
  float ti = uT;
  vec2 f = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.55, 0.95, ti);
  float spread = out3(ti / 0.2);
  glowL(vec3(0.14, 0.04, 0.0), (1.0 - smoothstep(0.2, 1.0, length(vec2(p.x, g * 2.4)) / (0.6 + 2.0 * spread))) * 0.8 * (1.0 - smoothstep(0.5, 1.0, ti)), 0.9);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float age = ti - fi * 0.07;
    if (age > 0.0) {
      float r = 0.4 + 3.3 * out3(age / 0.4);
      float rk = (1.0 - smoothstep(0.15, 0.5, age)) * (1.0 - fi * 0.2);
      float w = 0.12 - 0.02 * fi;
      shine(strokeBow(f, vec2(0.0), vec2(r), 1.5708, 1.57, w), w, rk * 1.3);
      shine(strokeBow(f, vec2(0.0), vec2(r), -1.5708, 1.57, w), w, rk * 1.3);
    }
  }
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float a = 0.4 + fi * 1.257 + 0.3 * hash(fi);
    vec2 dir = vec2(cos(a), sin(a));
    float len = (1.3 + 0.9 * hash(fi + 4.0)) * spread;
    shine(strokeBlade(f, vec2(0.0), dir * len, 0.09), 0.09, k * 1.3 * (1.0 - smoothstep(0.4, 0.9, ti)));
  }
  float run = out3(ti / 0.4);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float a = hash(fi + 1.0) * 6.2832;
    float rs = (0.5 + 3.3 * run) * (0.45 + 0.55 * hash(fi + 2.0));
    float x = rs * cos(a), yf = rs * sin(a) / 2.6;
    float rise = sin(clamp(ti / 0.5, 0.0, 1.0) * 3.14159) * (0.45 + 0.5 * hash(fi + 3.0)) * (1.0 - 0.4 * uReduced);
    if (rise > 0.02) shine(strokeLens(vec2(p.x, g), vec2(x, yf + rise - 0.14), vec2(x + 0.04, yf + rise + 0.14), 0.1), 0.1, k * 1.2);
  }
  burstL(vec2(p.x, g), vec2(0.0, 0.5), ti, 1.3, 1.0);
}
`;

/** The dark bolt in flight: an orb with a dark heart, a violet rim and tendrils behind it. The engine only keeps the timing. */
const VOID_FLIGHT = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.95, 0.85, 1.0); gVif = vec3(0.5, 0.15, 0.85); gVif2 = vec3(0.7, 0.35, 1.0); gDeep = vec3(0.12, 0.02, 0.3);
  float x = p.x + uLen * 0.5;
  float head = uT * 16.0;
  if (head > uLen) return;
  vec2 q = vec2(x, p.y);
  vec2 d = q - vec2(head, 0.0);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float off = (fi - 2.0) * 0.11;
    float wob = sin(head * 5.0 + fi * 1.7) * 0.09;
    shine(strokeBlade(q, vec2(max(head - 1.7, 0.0), off * 0.4 + wob * 0.5), vec2(head - 0.1, off + wob), 0.07), 0.07, 0.9);
  }
  glowL(gVif, exp(-dot(d, d) / 0.12) * 0.9, 0.5);
  glowL(vec3(0.04, 0.0, 0.09), (1.0 - smoothstep(0.1, 0.22, length(d))) * 1.4, 0.95);
  shine(strokeBow(q, vec2(head, 0.0), vec2(0.27), 0.0, 3.0, 0.05), 0.05, 1.2);
}
`;

/** The bolt's end: a dark core that swells and dissolves, a ring, needles and a burst. Centred on the target's chest. */
const VOID_BURST = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.95, 0.85, 1.0); gVif = vec3(0.5, 0.15, 0.85); gVif2 = vec3(0.7, 0.35, 1.0); gDeep = vec3(0.12, 0.02, 0.3);
  float ti = uT;
  float k = 1.0 - smoothstep(0.25, 0.5, ti);
  float r = length(p);
  float core = 1.0 - smoothstep(0.0, 0.5, r / (0.25 + 0.9 * out3(ti / 0.18)));
  glowL(vec3(0.05, 0.0, 0.1), core * 1.3 * (1.0 - smoothstep(0.1, 0.4, ti)), 0.9);
  shine(strokeBow(p, vec2(0.0), vec2(0.2 + 1.1 * out3(ti / 0.2)), 0.0, 3.0, 0.07), 0.07, k * 1.3);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a = fi * 0.785 + 0.3 * hash(fi);
    vec2 dir = vec2(cos(a), sin(a));
    float len = (0.7 + 0.6 * mod(fi, 2.0) + 0.3 * hash(fi + 2.0)) * out3(ti / 0.12);
    shine(strokeLens(p, dir * 0.15, dir * len, 0.06), 0.06, k * 1.2);
  }
  burstL(p, vec2(0.0), ti, 1.2, 1.0);
}
`;

/** A curse: a hexagram turning on the floor, crimson wisps rising round the target, then drawn into the chest and released. */
const HEX = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.3, 0.32); gVif = vec3(0.78, 0.0, 0.18); gVif2 = vec3(0.5, 0.04, 0.5); gDeep = vec3(0.2, 0.0, 0.12);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float open = out3(uT / 0.15);
  float k = 1.0 - smoothstep(0.85, 1.1, uT);
  float spin = -uT * 2.4 * (1.0 - 0.8 * uReduced);
  glowL(gVif2, (1.0 - smoothstep(0.3, 1.0, length(e) / 1.2)) * 0.35 * open * k, 0.3);
  for (int t = 0; t < 2; t++) {
    float ft = float(t);
    for (int j = 0; j < 3; j++) {
      float a0 = spin + ft * 1.0472 + float(j) * 2.0944;
      float a1 = a0 + 2.0944;
      vec2 v0 = vec2(cos(a0), sin(a0)) * open, v1 = vec2(cos(a1), sin(a1)) * open;
      shine(strokeLens(e, v0, v1, 0.07), 0.07, k * 1.2);
    }
  }
  shine(strokeBow(e, vec2(0.0), vec2(1.15 * open), 1.5708, 1.57, 0.06), 0.06, k);
  shine(strokeBow(e, vec2(0.0), vec2(1.15 * open), -1.5708, 1.57, 0.06), 0.06, k);
  float conv = smoothstep(0.18, 0.36, uT);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float h = mod(uT * 1.3 + fi * 0.31, 1.7);
    float ph = uT * -5.0 * (1.0 - 0.7 * uReduced) + fi * 1.047 + h * 3.0;
    float rad = 0.62 * (1.0 - conv);
    vec2 a = vec2(rad * sin(ph), mix(h, 1.1, conv));
    vec2 b = vec2(rad * sin(ph + 1.05), mix(h + 0.35, 1.1, conv));
    shine(strokeBlade(q, a, b, 0.11), 0.11, k * (1.0 - 0.6 * conv) * 1.4 * open);
  }
  vec2 d = q - vec2(0.0, 1.1);
  float dk = smoothstep(0.15, 0.36, uT) * (1.0 - smoothstep(0.36, 0.5, uT));
  glowL(vec3(0.1, 0.0, 0.06), exp(-dot(d, d) / 0.15) * 1.4 * dk, 0.9);
  burstL(q, vec2(0.0, 1.1), uT - 0.36, 0.95, 1.0);
}
`;

/** A venomous bite: two fangs strike from above, venom runs down and pools on the floor, bubbles rise out of it. */
const VENOM = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.9, 1.0, 0.55); gVif = vec3(0.35, 0.85, 0.05); gVif2 = vec3(0.6, 0.95, 0.2); gDeep = vec3(0.05, 0.28, 0.0);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  vec2 e = vec2(p.x, g * 2.6);
  float k = 1.0 - smoothstep(0.7, 1.0, uT);
  vec2 chest = vec2(0.0, 1.1);
  float strike = out3(uT / 0.07);
  float fk = (1.0 - smoothstep(0.12, 0.3, uT)) * step(0.0, uT);
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? -1.0 : 1.0;
    vec2 base = vec2(sg * 1.0, 2.6 - (1.0 - strike) * 0.7);
    vec2 tip = chest + vec2(sg * 0.12, 0.05);
    shine(strokeBlade(q, tip, base, 0.16), 0.16, fk * 1.3);
  }
  float ti = uT - 0.08;
  burstL(q, chest, ti, 1.0, 1.0);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 0.7;
    float fall = ti - 0.04 - fi * 0.04;
    float y = chest.y - 4.0 * fall * fall;
    if (fall > 0.0 && y > 0.05) shine(strokeLens(q, vec2(x, y), vec2(x, y + 0.22), 0.05), 0.05, k * 1.1);
  }
  float pu = out3((ti - 0.2) / 0.3);
  if (pu > 0.0) {
    glowL(gVif, (1.0 - smoothstep(0.35, 1.0, length(e) / (1.05 * pu))) * 0.6 * k, 0.4);
    shine(strokeBow(e, vec2(0.0), vec2(1.0 * pu), 1.5708, 1.57, 0.05), 0.05, k);
    shine(strokeBow(e, vec2(0.0), vec2(1.0 * pu), -1.5708, 1.57, 0.05), 0.05, k);
  }
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 1.0) - 0.5) * 1.4, 0.1 + mod(uT * 0.8 + hash(fi + 2.0), 1.0) * 0.8);
    shine(strokeBow(q, c, vec2(0.07), 0.0, 3.0, 0.015), 0.015, k * step(0.3, uT));
  }
  vec2 dm = q - chest;
  glowL(gVif2, exp(-dot(dm, dm) / 0.5) * 0.35 * k * smoothstep(0.1, 0.3, uT), 0.3);
}
`;

/** A binding shot: three steel bands close round the target one above the other, their links turning, then a lock glint. */
const BIND = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.85, 0.93, 1.0); gVif = vec3(0.28, 0.45, 0.9); gVif2 = vec3(0.55, 0.72, 1.0); gDeep = vec3(0.05, 0.1, 0.4);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float tight = out3(uT / 0.22);
  float k = 1.0 - smoothstep(0.65, 0.95, uT);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float h = 0.45 + fi * 0.7;
    float r = mix(1.5, 0.55, tight) * (1.0 - 0.08 * fi);
    vec2 e = vec2(p.x, (g - h) * 3.2);
    shine(strokeBow(e, vec2(0.0), vec2(r), 1.5708, 1.57, 0.12), 0.12, k * 1.4);
    shine(strokeBow(e, vec2(0.0), vec2(r), -1.5708, 1.57, 0.12), 0.12, k * 1.4);
    float turn = uT * (mod(fi, 2.0) < 0.5 ? 4.0 : -4.0) * (1.0 - uReduced);
    for (int j = 0; j < 8; j++) {
      float a = float(j) * 0.785 + turn;
      vec2 pos = vec2(r * cos(a), r * sin(a) / 3.2 + h);
      vec2 tang = normalize(vec2(-r * sin(a), r * cos(a) / 3.2));
      shine(strokeLens(q, pos - tang * 0.12, pos + tang * 0.12, 0.05), 0.05, k * 1.1);
    }
  }
  vec2 f = vec2(p.x, g * 2.6);
  shine(strokeBow(f, vec2(0.0), vec2(1.1 * tight), 1.5708, 1.57, 0.06), 0.06, k * 0.9);
  shine(strokeBow(f, vec2(0.0), vec2(1.1 * tight), -1.5708, 1.57, 0.06), 0.06, k * 0.9);
  shine(glintS(q, vec2(0.0, 1.2), 0.9, 0.04, 0.0), 0.04, exp(-pow((uT - 0.22) / 0.06, 2.0)));
}
`;

/** The dragon's breath: a wide turbulent cone of five tongues from the mouth to the far target, with a heat glow and embers. */
const BREATH = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.8, 0.4); gVif = vec3(1.0, 0.3, 0.02); gVif2 = vec3(1.0, 0.55, 0.1); gDeep = vec3(0.45, 0.04, 0.0);
  float len = max(uLen, 0.5);
  float x = p.x + len * 0.5;
  float head = len * out3(uT / 0.3) * 1.1;
  float tail = len * smoothstep(0.26, 0.62, uT) * 1.1;
  float k = 1.0 - smoothstep(0.55, 0.85, uT);
  if (head - tail > 0.05) {
    for (int i = 0; i < 5; i++) {
      float fi = float(i) - 2.0;
      float sway = (fbm(vec2(x * 1.3 - uT * 7.0 * (1.0 - 0.7 * uReduced) + fi * 3.0, uSeed)) - 0.5) * 0.7;
      vec2 q = vec2(x, p.y - sway);
      float w = i == 2 ? 0.36 : (i == 1 || i == 3 ? 0.24 : 0.16);
      shine(strokeBlade(q, vec2(tail, fi * 0.42 * tail / len), vec2(head, fi * 0.42 * head / len), w), w, k * 1.2);
    }
    float inCone = step(tail, x) * step(x, head);
    glowL(gVif, inCone * exp(-pow(p.y / (0.25 + 0.5 * x / len), 2.0)) * 0.25 * k, 0.3);
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float ex = tail + (head - tail) * hash(fi + 1.0);
      float ey = (hash(fi + 2.0) - 0.5) * 1.8 * ex / len + sin(uT * 9.0 + fi) * 0.1 + uT * 0.3;
      shine(glintS(vec2(x, p.y), vec2(ex, ey), 0.1, 0.01, 0.0), 0.01, k * (0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0)));
    }
  }
  shine(glintS(vec2(x, p.y), vec2(head, 0.0), 0.6, 0.04, 0.0), 0.04, 1.0 - smoothstep(0.16, 0.3, uT));
}
`;

export const HEAVY_BLOW: DrawnShape = { id: 'heavyBlow', width: 5, height: 4.4, duration: 0.8, mode: 'flip', body: HEAVY };
export const CRUSH_WAVE: DrawnShape = { id: 'crushWave', width: 8.4, height: 5.6, duration: 1.1, mode: 'upright', lift: 0.8, body: CRUSH };
export const VOID_BOLT: DrawnShape = { id: 'voidBolt', width: 1.6, height: 1.6, duration: 0.9, mode: 'span', body: VOID_FLIGHT };
export const VOID_END: DrawnShape = { id: 'voidBurst', width: 3.2, height: 3.2, duration: 0.55, mode: 'upright', lift: 0, body: VOID_BURST };
export const HEX_SIGIL: DrawnShape = { id: 'hex', width: 3.2, height: 5.0, duration: 1.1, mode: 'upright', lift: 1.8, body: HEX };
export const VENOM_FANGS: DrawnShape = { id: 'venomFang', width: 3.2, height: 4.0, duration: 1.0, mode: 'upright', lift: 1.2, body: VENOM };
export const BIND_BANDS: DrawnShape = { id: 'bind', width: 3.2, height: 4.2, duration: 1.0, mode: 'upright', lift: 1.3, body: BIND };
export const DRAGON_BREATH: DrawnShape = { id: 'breath', width: 1.6, height: 4.0, duration: 0.95, mode: 'span', body: BREATH };
