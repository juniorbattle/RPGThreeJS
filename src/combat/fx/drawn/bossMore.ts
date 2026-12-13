import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * The other boss skills, drawn by hand (OD-2026-12-08-A): thrown daggers (Pin, Flurry), the roar's crescents, the red tongues
 * of Fortify, the leaves of Regeneration, a lightning bolt, the Inquisitor's sentence, the broken oath, the breach's grip and
 * the cut of the Execution.
 *
 * Colours are written dark: the output is encoded for the screen, so a value of 0.3 shows up much lighter.
 */
const COMMON = /* glsl */ `
vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
/** Pointed at both ends, half-width w at the middle. */
float lens(vec2 q, float len, float w) {
  float t = clamp(q.x / len, 0.0, 1.0);
  return max(abs(q.y) - w * 4.0 * t * (1.0 - t), max(-q.x, q.x - len));
}
`;

/** A thrown dagger that sticks and quivers. `main` 1 is the quick flight of the Flurry. */
const DAGGER = /* glsl */ `${COMMON}
const vec3 BL = vec3(0.32, 0.4, 0.55);
const vec3 BD = vec3(0.1, 0.13, 0.22);
const vec3 BHI = vec3(0.8, 0.86, 0.95);

void draw(vec2 p) {
  float flight = mix(0.2, 0.12, uMain);
  float f = clamp((uT - 0.02) / flight, 0.0, 1.0);
  float arrived = step(1.0, f);
  float yoff = (hash(uSeed * 3.1 + 1.0) - 0.5) * 0.55;
  float tilt = (hash(uSeed * 1.7 + 2.0) - 0.5) * 0.6;
  float tip = uLen * f + 0.22 * arrived;
  float since = max(uT - 0.02 - flight, 0.0);
  float quiver = 0.14 * sin(since * 70.0) * exp(-since * 9.0) * arrived;
  float ang = mix(yoff / max(uLen, 0.5), tilt * 0.6 + quiver, arrived);
  vec2 v = vec2(p.x + uLen * 0.5 - tip, p.y - yoff * clamp(tip / max(uLen, 0.5), 0.0, 1.0));
  vec2 u = rot(v, -ang);
  if (uT < 0.02) return;
  float tear = step(smoothstep(0.62, 0.85, uT), fbm(u * 5.0 + uSeed));
  float blade = triangle(u, vec2(0.0), vec2(-0.85, 0.085), vec2(-0.85, -0.085));
  vec2 gq = abs(u - vec2(-0.9, 0.0)) - vec2(0.03, 0.2);
  float guard = max(gq.x, gq.y);
  vec2 hq = abs(u - vec2(-1.08, 0.0)) - vec2(0.15, 0.035);
  float grip = max(hq.x, hq.y);
  float pommel = length(u - vec2(-1.26, 0.0)) - 0.065;
  float d = min(min(blade, guard), min(grip, pommel));
  paint(INK, (1.0 - smoothstep(0.012, 0.045, d)) * tear * 0.9);
  paint(u.y > 0.0 ? BL : BD, (1.0 - smoothstep(-0.005, 0.005, blade)) * tear);
  paint(BHI, (1.0 - smoothstep(-0.005, 0.005, blade)) * (1.0 - smoothstep(0.004, 0.012, abs(u.y))) * tear * 0.9);
  paint(vec3(0.3, 0.17, 0.04), (1.0 - smoothstep(-0.005, 0.005, guard)) * tear);
  paint(vec3(0.06, 0.035, 0.02), (1.0 - smoothstep(-0.005, 0.005, grip)) * tear);
  paint(vec3(0.5, 0.3, 0.08), (1.0 - smoothstep(-0.005, 0.005, pommel)) * tear);
  // speed needles behind it in flight
  for (int i = 0; i < 3; i++) {
    float side = float(i - 1);
    vec2 n = seg(u, vec2(-1.5 - 0.4 * abs(side), side * 0.15), vec2(-2.6 - 0.7 * abs(side), side * 0.1));
    float on = 1.0 - smoothstep(0.0, 0.006 + 0.025 * n.y, n.x);
    light(WHITE, on * n.y * 0.35 * (1.0 - arrived));
  }
  // sparks where it bites
  float burst = since;
  if (arrived > 0.5 && burst < 0.22) {
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float a = hash(fi + uSeed) * 6.28;
      vec2 dir = vec2(cos(a), sin(a));
      float len = out3(burst / 0.1) * (0.2 + 0.3 * hash(fi + 7.0));
      vec2 n = seg(v, dir * len * 0.3, dir * len);
      float on = 1.0 - smoothstep(0.0, 0.004 + 0.02 * (1.0 - n.y), n.x);
      light(AMBER, on * (1.0 - smoothstep(0.08, 0.22, burst)) * 1.2);
    }
  }
}
`;

/** Three waves of voice as light: arcs of filaments that leave the mouth and thin out. */
const ROAR = /* glsl */ `${LIGHT}
void wave(vec2 q, float start, float index) {
  float tau = uT - start;
  if (tau < 0.0 || tau > 0.6) return;
  float r = 0.45 + 0.8 * out3(tau / 0.4) + index * 0.18;
  float cx = mix(uLen * 0.5 * out3(tau / 0.45), index * 0.5, uReduced);
  float k = 1.0 - smoothstep(0.3, 0.6, tau);
  float w = 0.13 * (1.0 - 0.45 * smoothstep(0.1, 0.45, tau));
  vec2 c = vec2(cx - r * 0.55, 0.0);
  vec2 rad = vec2(r * 0.75, r * 1.25);
  shine(strokeBow(q, c, rad, 0.0, 0.85, w), w, k * 1.5);
  shine(strokeBow(q, c - vec2(0.2, 0.0), rad * vec2(1.0, 0.92), 0.0, 0.7, w * 0.45), w * 0.45, k * 0.8);
  for (int i = 0; i < 4; i++) {
    float fi = float(i) - 1.5;
    float lag = 0.12 + 0.05 * abs(fi);
    vec2 a = vec2(cx - r * 0.55 + rad.x * cos(fi * 0.45) - lag, rad.y * sin(fi * 0.45));
    shine(strokeBlade(q, a, a + vec2(0.6 + 0.25 * index, fi * 0.06), 0.035), 0.035, k);
  }
}

void draw(vec2 p) {
  gHot = vec3(1.0, 0.88, 0.75); gVif = vec3(1.0, 0.22, 0.08); gVif2 = vec3(0.95, 0.1, 0.18); gDeep = vec3(0.4, 0.02, 0.05);
  vec2 q = vec2(p.x + uLen * 0.5, p.y);
  wave(q, 0.12, 0.0);
  wave(q, 0.3, 1.0);
  wave(q, 0.46, 2.0);
  float flare = exp(-pow((uT - 0.14) / 0.07, 2.0));
  shine(glintS(q, vec2(0.05, 0.0), 0.7, 0.04, 0.0), 0.04, flare);
}
`;

/** Tongues of red and gold light that climb the body. */
const FORTIFY = /* glsl */ `${LIGHT}
void tongue(vec2 p, float g, float x0, float tall, float delay, float k) {
  float tt = uT - delay;
  if (tt < 0.0) return;
  float hgt = tall * mix(out3(tt / 0.3), 1.0, uReduced);
  float life = 1.0 - smoothstep(0.6, 1.05, uT);
  float w = 0.17 + 0.04 * hash(k);
  vec2 tip = vec2(x0 + 0.14 * sin(uT * 7.0 + k * 3.0) * (1.0 - uReduced), hgt);
  shine(strokeBlade(vec2(p.x, g), tip, vec2(x0, -0.1), w), w, life);
}

void draw(vec2 p) {
  gHot = vec3(1.0, 0.72, 0.3); gVif = vec3(1.0, 0.3, 0.02); gVif2 = vec3(0.95, 0.12, 0.02); gDeep = vec3(0.5, 0.02, 0.0);
  float g = p.y - uGround;
  float ring = out3(uT / 0.25);
  float fade = 1.0 - smoothstep(0.65, 1.0, uT);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(1.25 * ring), 1.57, 1.1, 0.05), 0.05, fade * 0.8);
  shine(strokeBow(vec2(p.x, g * 2.6), vec2(0.0), vec2(1.25 * ring), -1.57, 1.1, 0.05), 0.05, fade * 0.8);
  tongue(p, g, -0.95, 2.4, 0.1, 1.0);
  tongue(p, g, -0.45, 3.0, 0.04, 2.0);
  tongue(p, g, 0.0, 3.5, 0.0, 3.0);
  tongue(p, g, 0.5, 2.9, 0.06, 4.0);
  tongue(p, g, 0.95, 2.3, 0.12, 5.0);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float rise = (uT - 0.15) * (1.4 + hash(fi + 1.0)) + hash(fi + 2.0) * 0.4;
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 2.2, rise);
    if (rise > 0.0 && rise < 3.6) shine(strokeBlade(vec2(p.x, g), c - vec2(0.0, 0.22), c, 0.02), 0.02, fade);
  }
  float pulse = exp(-pow((uT - 0.3) / 0.07, 2.0));
  shine(glintS(vec2(p.x, g), vec2(0.0, 1.5), 0.9, 0.05, 0.0), 0.05, pulse);
}
`;

/** Green light that climbs the body: vines of filaments with leaves of light attached to them. */
const REGEN = /* glsl */ `${LIGHT}
vec2 vinePoint(float g, float x0, float k) { return vec2(x0 + 0.22 * sin(g * 2.4 + k * 2.0), g); }

vec3 vine(vec2 p, float x0, float k, float top, float w) {
  float best = 10.0, along = 0.0, across = 0.0;
  vec2 a = vinePoint(0.0, x0, k);
  for (int i = 0; i < 8; i++) {
    vec2 b = vinePoint(top * float(i + 1) / 8.0, x0, k);
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    float d = length(pa - ba * h);
    if (d < best) { best = d; along = (float(i) + h) / 8.0; across = (ba.x * pa.y - ba.y * pa.x) / (max(length(ba), 1e-4) * w); }
    a = b;
  }
  return vec3(best - w * (1.0 - 0.55 * along), along, across);
}

void draw(vec2 p) {
  gHot = vec3(0.9, 1.0, 0.8); gVif = vec3(0.22, 0.9, 0.28); gVif2 = vec3(0.5, 1.0, 0.35); gDeep = vec3(0.03, 0.3, 0.1);
  float g = p.y - uGround;
  float life = 1.0 - smoothstep(0.85, 1.25, uT);
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float x0 = (fk - 1.0) * 0.75;
    float top = 3.1 * mix(out3((uT - 0.02 - fk * 0.03) / 0.5), 1.0, uReduced);
    if (top < 0.1) continue;
    float w = 0.08;
    shine(vine(vec2(p.x, g), x0, fk, top, w), w, life);
    for (int j = 0; j < 4; j++) {
      float fj = float(j);
      float gj = 0.5 + 0.68 * fj + fk * 0.2;
      float grown = clamp((top - gj) / 0.4, 0.0, 1.0);
      if (grown <= 0.0) continue;
      float side = mod(fj + fk, 2.0) < 1.0 ? 1.0 : -1.0;
      vec2 base = vinePoint(gj, x0, fk);
      vec2 tip = base + vec2(side * 0.5, 0.42) * grown;
      float lw = 0.11 * grown;
      shine(strokeLens(vec2(p.x, g), base, tip, lw), lw, life * 0.95);
    }
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 5.0) - 0.5) * 2.0, (uT - 0.1) * (1.2 + hash(fi + 6.0)) + hash(fi + 7.0) * 0.8);
    float tw = 0.5 + 0.5 * sin(uT * 14.0 + fi * 2.0);
    shine(glintS(vec2(p.x, g), c, 0.16, 0.012, 0.0), 0.012, life * tw * step(0.0, c.y) * step(c.y, 3.3));
  }
  float pulse = exp(-pow((uT - 0.55) / 0.12, 2.0));
  glowL(gVif, exp(-length(vec2(p.x, g - 1.5)) * 1.5) * pulse * 0.6, 0.1);
}
`;

/** One white bolt out of the cloud, forked, ending in a star of needles and a scorched floor. */
const BOLT = /* glsl */ `${COMMON}
const vec3 STORM = vec3(0.3, 0.6, 1.0);

vec2 point(float k) {
  float f = k / 6.0;
  return vec2(0.35 * (1.0 - f) + (hash(k + uSeed * 2.0) - 0.5) * 0.7 * sin(3.14159 * f), 5.6 - 4.5 * f);
}

void draw(vec2 p) {
  float g = p.y - uGround;
  float tipG = mix(5.6, 1.1, out3((uT - 0.02) / 0.06));
  float flicker = 0.65 + 0.35 * step(0.0, sin(uT * 90.0));
  float life = step(0.02, uT) * (1.0 - smoothstep(0.18, 0.3, uT)) * flicker;
  if (life > 0.0 && g >= tipG - 0.05) {
    float best = 9.0;
    for (int k = 0; k < 6; k++) {
      best = min(best, seg(vec2(p.x, g), point(float(k)), point(float(k) + 1.0)).x);
    }
    for (int b = 0; b < 2; b++) {
      vec2 from = point(2.0 + 2.0 * float(b));
      vec2 to = from + vec2((float(b) - 0.5) * 1.5, -0.9 - 0.4 * float(b));
      best = min(best, seg(vec2(p.x, g), from, to).x + 0.03);
    }
    paint(INK, (1.0 - smoothstep(0.05, 0.1, best)) * life * 0.85);
    paint(vec3(0.85, 0.94, 1.0), (1.0 - smoothstep(0.012, 0.03, best)) * life);
    light(STORM, exp(-best * 12.0) * 0.55 * life);
  }
  // the star where it lands
  float since = uT - 0.08;
  if (since > 0.0) {
    vec2 c = vec2(p.x, g - 1.1);
    float life2 = 1.0 - smoothstep(0.12, 0.34, since);
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float a = fi * 0.785 + hash(fi) * 0.3;
      float len = out3(since / 0.08) * (0.5 + 0.6 * hash(fi + 3.0));
      vec2 n = seg(c, vec2(cos(a), sin(a)) * 0.1, vec2(cos(a), sin(a)) * len);
      float w = 0.05 * sin(n.y * 3.14159) + 0.004;
      paint(INK, (1.0 - smoothstep(w, w + 0.035, n.x)) * life2 * 0.8);
      paint(mod(fi, 2.0) < 1.0 ? vec3(0.85, 0.94, 1.0) : vec3(0.2, 0.5, 0.9), (1.0 - smoothstep(w * 0.4, w, n.x)) * life2);
    }
    light(WHITE, exp(-length(c) * 3.5) * exp(-since * 14.0) * 0.8);
  }
  // the scorched floor
  vec2 e = vec2(p.x, g * 2.6);
  float scorch = (1.0 - smoothstep(0.5, 0.95, length(e) + (noise(e * 4.0) - 0.5) * 0.4)) * step(0.08, uT) * (1.0 - smoothstep(0.6, 0.9, uT));
  paint(vec3(0.01, 0.012, 0.02), scorch * 0.6);
}
`;

/** Copper lines turning on the floor, then one lance of amber light and its dust. */
const SENTENCE = /* glsl */ `${COMMON}
const vec3 COPPER = vec3(0.38, 0.15, 0.03);
const vec3 GOLD = vec3(1.0, 0.74, 0.24);

void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 e = vec2(p.x, g * 2.6);
  float r = length(e);
  float a = atan(e.y, e.x);
  float shown = out3(uT / 0.15) * (1.0 - smoothstep(0.7, 0.95, uT));
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float radius = mix(1.25, 0.75, fk);
    float turn = (fk < 0.5 ? 1.0 : -1.0) * uT * 1.6 * (1.0 - uReduced);
    float window = smoothstep(0.35, 0.75, abs(sin(1.5 * (a + turn) + fk)));
    float line = abs(r - radius);
    paint(INK, (1.0 - smoothstep(0.06, 0.11, line)) * window * shown * 0.6);
    paint(COPPER, (1.0 - smoothstep(0.035, 0.07, line)) * window * shown);
    paint(GOLD, (1.0 - smoothstep(0.004, 0.014, abs(line - 0.012))) * window * shown * 0.8);
    float tick = step(fract((a + turn) * 12.0 / 6.28318), 0.12) * step(radius + 0.1, r) * step(r, radius + 0.24);
    paint(COPPER, tick * shown * 0.9 * (1.0 - fk));
  }
  // the lance of amber light, from above
  float tipG = mix(4.8, 1.1, out3((uT - 0.32) / 0.07));
  float lance = step(0.32, uT) * step(tipG, g) * step(g, 4.8) * (1.0 - smoothstep(0.5, 0.7, uT));
  float width = 0.22 * (g - tipG) / max(4.8 - tipG, 0.1) * (1.0 + 0.8 * smoothstep(0.4, 0.5, uT));
  float d = abs(p.x) - width;
  paint(INK, (1.0 - smoothstep(0.02, 0.07, d)) * lance * 0.7);
  paint(GOLD, (1.0 - smoothstep(-0.005, 0.005, d)) * lance);
  paint(WHITE, (1.0 - smoothstep(0.0, 0.02, abs(p.x))) * lance * 0.9);
  light(vec3(1.0, 0.7, 0.2), exp(-max(d, 0.0) * 8.0) * lance * 0.5);
  float flash = exp(-pow((uT - 0.4) / 0.05, 2.0));
  light(WHITE, flash * exp(-length(vec2(p.x, g - 1.1)) * 2.5));
  // amber dust settling
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float fall = (uT - 0.42) * (0.8 + hash(fi + 1.0));
    vec2 c = vec2((hash(fi + 2.0) - 0.5) * 1.6, 2.4 - fall - hash(fi + 3.0) * 0.5);
    vec2 n = seg(vec2(p.x, g), c, c + vec2(0.01, 0.14));
    float on = 1.0 - smoothstep(0.0, 0.006 + 0.016 * (1.0 - n.y), n.x);
    paint(GOLD, on * step(0.42, uT) * step(0.0, c.y) * (1.0 - smoothstep(0.7, 1.0, uT)) * 0.9);
  }
}
`;

/** A ribbon of black ink thrown from an open hand, with a cold white rim and drops that fly off it. */
const INKJET = /* glsl */ `${COMMON}
void draw(vec2 p) {
  float head = uLen * (-0.5 + 1.0 * out3((uT - 0.02) / 0.3));
  float tailLen = 1.5;
  float s = (head - p.x) / tailLen;
  if (s < 0.0 || s > 1.0 || uT < 0.02) return;
  float yc = 0.16 * sin(p.x * 5.0 - uT * 22.0) * (0.3 + s) + (hash(uSeed) - 0.5) * 0.25 * (1.0 - s);
  float w = 0.11 * (1.0 - s) * (0.6 + 0.4 * s) + 0.02;
  float d = abs(p.y - yc) - w;
  float tear = step(smoothstep(0.34, 0.6, uT), fbm(vec2(p.x * 6.0, p.y * 6.0) + uSeed));
  paint(vec3(0.5, 0.75, 0.95), (1.0 - smoothstep(0.0, 0.04, d)) * tear * 0.8);
  paint(vec3(0.012, 0.012, 0.03), (1.0 - smoothstep(-0.008, 0.004, d)) * tear);
  float drops = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 c = vec2(head - (0.3 + 0.35 * fi), yc + (hash(fi + 1.0) - 0.5) * 0.55);
    drops = max(drops, 1.0 - smoothstep(0.0, 0.02, length(p - c) - 0.03));
  }
  paint(vec3(0.012, 0.012, 0.03), drops * (1.0 - smoothstep(0.3, 0.45, uT)));
}
`;

/** Bonds of light that shatter, and ink that closes on the target. */
const OATH = /* glsl */ `${COMMON}
const vec3 BOND = vec3(0.6, 0.8, 1.0);

void draw(vec2 p) {
  float tau = uT - 0.06;
  for (int k = 0; k < 6; k++) {
    float fk = float(k);
    float a = fk * 1.0472 + 0.3;
    vec2 dir = vec2(cos(a), sin(a));
    vec2 off = dir * 1.8 * max(tau, 0.0) * (1.0 - uReduced);
    vec2 q = rot(p - off, -tau * (hash(fk + 1.0) - 0.5) * 8.0 * step(0.0, tau));
    float qa = atan(q.y, q.x);
    float diff = abs(mod(qa - a + 3.14159, 6.28318) - 3.14159);
    float d = abs(length(q) - 0.85) - 0.05;
    d = max(d, diff - 0.38);
    float life = (1.0 - smoothstep(0.2, 0.42, tau)) * smoothstep(0.0, 0.05, uT);
    paint(INK, (1.0 - smoothstep(0.012, 0.045, d)) * life * 0.9);
    paint(BOND, (1.0 - smoothstep(-0.006, 0.006, d)) * life);
  }
  // the ink closing in
  float R = mix(1.5, 0.3, out3((uT - 0.1) / 0.4));
  float blob = length(p) - R * (0.6 + 0.8 * fbm(p * 2.5 + uSeed));
  float life2 = smoothstep(0.08, 0.14, uT) * (1.0 - smoothstep(0.45, 0.7, uT));
  paint(vec3(0.5, 0.75, 0.95), (1.0 - smoothstep(0.0, 0.05, abs(blob))) * life2 * 0.7);
  paint(vec3(0.015, 0.015, 0.03), (1.0 - smoothstep(-0.01, 0.01, blob)) * life2);
}
`;

/** Ribbons of black ink winding up the body, tightening, then falling as drops. */
const GRIP = /* glsl */ `${COMMON}
void draw(vec2 p) {
  float g = p.y - uGround;
  float h = 3.3 * mix(out3((uT - 0.04) / 0.5), 1.0, uReduced);
  float squeeze = 1.0 - 0.55 * smoothstep(0.36, 0.55, uT);
  float melt = smoothstep(0.7, 1.0, uT);
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float turn = fk * 2.1 + uT * 2.0 * (1.0 - uReduced);
    float xc = 0.75 * squeeze * sin(g * 2.6 + turn);
    float slope = 0.75 * squeeze * 2.6 * cos(g * 2.6 + turn);
    float width = mix(0.15, 0.03, clamp(g / max(h, 0.01), 0.0, 1.0));
    float d = (abs(p.x - xc) - width) / sqrt(1.0 + slope * slope);
    float on = step(0.0, g) * step(g, h) * step(melt, fbm(vec2(p.x * 4.0, g * 3.0) + fk));
    paint(INK, (1.0 - smoothstep(-0.006, 0.006, d)) * on);
    float rim = abs(d + 0.035);
    paint(vec3(0.5, 0.75, 0.95), (1.0 - smoothstep(0.004, 0.014, rim)) * on * 0.8);
    light(vec3(0.2, 0.55, 0.9), (1.0 - smoothstep(0.0, 0.05, d)) * on * 0.08);
  }
  // drops falling when it lets go
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 1.0) - 0.5) * 1.6, 2.6 - (uT - 0.7) * (1.5 + hash(fi + 2.0)) * 1.2 - hash(fi + 3.0) * 0.6);
    paint(vec3(0.015, 0.015, 0.03), (1.0 - smoothstep(0.02, 0.05, length(vec2(p.x, g) - c) - 0.06)) * step(0.7, uT) * step(0.0, c.y) * 0.9);
  }
}
`;

/** One cut from top to bottom as a blade of light, a thin ghost behind it and blood sparks to both sides. */
const CUT = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.92, 0.88); gVif = vec3(1.0, 0.14, 0.1); gVif2 = vec3(0.85, 0.05, 0.2); gDeep = vec3(0.35, 0.0, 0.04);
  float head = out3(uT / 0.1);
  float k = 1.0 - smoothstep(0.35, 0.72, uT);
  float w = 0.14 * mix(1.0, 0.5, uReduced) * (1.0 - 0.55 * smoothstep(0.1, 0.5, uT));
  vec2 q = vec2(p.x - (noise(vec2(p.y * 6.0, uSeed)) - 0.5) * 0.12 * (1.0 - uReduced), p.y);
  vec2 a = vec2(0.0, 3.1);
  vec2 b = mix(a, vec2(0.0, -3.1), head);
  if (head > 0.01) shine(strokeLens(q, a, b, w), w, k * 1.3);
  float h2 = out3((uT - 0.05) / 0.12);
  if (h2 > 0.01) shine(strokeLens(q - vec2(0.16, 0.0), a, mix(a, vec2(0.0, -2.6), h2), w * 0.35), w * 0.35, k * 0.8);
  float hit = exp(-pow((uT - 0.12) / 0.08, 2.0));
  shine(glintS(q, vec2(0.0, 0.2), 1.1, 0.05, 0.0), 0.05, hit);
  float since = uT - 0.1;
  if (since > 0.0) {
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float side = mod(fi, 2.0) < 1.0 ? 1.0 : -1.0;
      float y = (hash(fi + 1.0) - 0.5) * 2.8;
      float len = out3(since / 0.12) * (0.5 + 0.9 * hash(fi + 3.0));
      vec2 s0 = vec2(side * 0.06, y);
      vec2 s1 = vec2(side * (0.06 + len), y + (hash(fi + 2.0) - 0.5) * 0.4);
      shine(strokeBlade(q, s0, s1, 0.022), 0.022, k * (1.0 - smoothstep(0.1, 0.4, since)));
    }
  }
}
`;

export const THROWN_DAGGER: DrawnShape = { id: 'dagger', width: 1.6, height: 1.6, duration: 0.85, mode: 'span', body: DAGGER };
export const BOSS_ROAR: DrawnShape = { id: 'roar', width: 1.6, height: 3.4, duration: 0.9, mode: 'span', body: ROAR };
export const BOSS_FORTIFY: DrawnShape = { id: 'fortify', width: 3.4, height: 5.6, duration: 1.2, mode: 'upright', lift: 2.4, body: FORTIFY };
export const BOSS_REGEN: DrawnShape = { id: 'regen', width: 3.4, height: 5.2, duration: 1.3, mode: 'upright', lift: 2.2, body: REGEN };
export const STORM_BOLT: DrawnShape = { id: 'bolt', width: 3.2, height: 6.0, duration: 0.95, mode: 'upright', lift: 2.75, body: BOLT };
export const BOSS_SENTENCE: DrawnShape = { id: 'sentence', width: 4.4, height: 5.2, duration: 1.05, mode: 'upright', lift: 2.3, body: SENTENCE };
export const INK_JET: DrawnShape = { id: 'inkjet', width: 1.6, height: 1.6, duration: 0.5, mode: 'span', body: INKJET };
export const BROKEN_OATH: DrawnShape = { id: 'oath', width: 3.4, height: 3.4, duration: 0.8, mode: 'upright', lift: 0, body: OATH };
export const BREACH_GRIP: DrawnShape = { id: 'grip', width: 3.0, height: 5.0, duration: 1.15, mode: 'upright', lift: 2.1, body: GRIP };
export const EXECUTION_CUT: DrawnShape = { id: 'cut', width: 2.6, height: 6.6, duration: 0.8, mode: 'upright', lift: 0, body: CUT };
