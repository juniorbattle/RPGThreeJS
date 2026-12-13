import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * The other boss skills, drawn by hand (OD-2026-12-08-A): thrown daggers (Pin, Flurry), the roar's crescents, the red tongues
 * of Fortify, the leaves of Regeneration, a lightning bolt, the Inquisitor's sentence, the broken oath, the breach's grip and
 * the cut of the Execution.
 *
 * Colours are written dark: the output is encoded for the screen, so a value of 0.3 shows up much lighter.
 */

/** A thrown dagger of light that bites and quivers. `main` 1 is the quick flight of the Flurry. */
const DAGGER = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0); gVif = vec3(0.55, 0.72, 1.0); gVif2 = vec3(0.8, 0.9, 1.0); gDeep = vec3(0.08, 0.12, 0.4);
  float flight = mix(0.2, 0.12, uMain);
  float f = clamp((uT - 0.02) / flight, 0.0, 1.0);
  float arrived = step(1.0, f);
  float yoff = (hash(uSeed * 3.1 + 1.0) - 0.5) * 0.55;
  float tilt = (hash(uSeed * 1.7 + 2.0) - 0.5) * 0.6;
  float tip = uLen * f + 0.22 * arrived;
  float since = max(uT - 0.02 - flight, 0.0);
  float quiver = 0.14 * sin(since * 70.0) * exp(-since * 9.0) * arrived;
  float ang = mix(yoff / max(uLen, 0.5), tilt * 0.6 + quiver, arrived);
  vec2 q = vec2(p.x + uLen * 0.5, p.y);
  vec2 b = vec2(tip, yoff * clamp(tip / max(uLen, 0.5), 0.0, 1.0));
  vec2 a = b - rotL(vec2(1.15, 0.0), ang);
  float k = (1.0 - smoothstep(0.55, 0.8, uT)) * step(0.02, uT);
  shine(strokeBlade(q, a, b, 0.1), 0.1, k * 1.3);
  shine(strokeBlade(q, a - rotL(vec2(1.4, 0.0), ang) * (1.0 - arrived), b - rotL(vec2(0.4, 0.0), ang), 0.045), 0.045, k * 0.6 * (1.0 - arrived));
  shine(strokeLens(q, b - rotL(vec2(0.95, 0.0), ang) + rotL(vec2(0.0, -0.16), ang), b - rotL(vec2(0.95, 0.0), ang) + rotL(vec2(0.0, 0.16), ang), 0.025), 0.025, k * arrived);
  shine(strokeLens(q, b - rotL(vec2(0.95, 0.0), ang) + rotL(vec2(0.0, -0.26), ang), b - rotL(vec2(0.95, 0.0), ang) + rotL(vec2(0.0, 0.26), ang), 0.04), 0.04, k);
  if (arrived > 0.5) {
    shine(glintS(q, b, 0.5, 0.03, 0.4), 0.03, exp(-pow(since / 0.06, 2.0)));
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float s = (hash(fi + uSeed) - 0.5) * 2.4;
      vec2 d = vec2(cos(s), sin(s));
      shine(strokeBlade(q, b + d * 0.05, b + d * out3(since / 0.1) * (0.2 + 0.3 * hash(fi + 7.0)), 0.02), 0.02, 1.0 - smoothstep(0.08, 0.22, since));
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

/** One forked bolt of white-blue light out of the cloud, a star of needles where it lands. */
const BOLT = /* glsl */ `${LIGHT}
vec2 bp(float k) {
  float f = k / 6.0;
  return vec2(0.35 * (1.0 - f) + (hash(k + uSeed * 2.0) - 0.5) * 0.7 * sin(3.14159 * f), 5.6 - 4.5 * f);
}

void draw(vec2 p) {
  gHot = vec3(1.0); gVif = vec3(0.5, 0.75, 1.0); gVif2 = vec3(0.7, 0.85, 1.0); gDeep = vec3(0.1, 0.25, 0.7);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float tipG = mix(5.6, 1.1, out3((uT - 0.02) / 0.06));
  float flicker = 0.65 + 0.35 * step(0.0, sin(uT * 90.0 * (1.0 - 0.8 * uReduced)));
  float life = step(0.02, uT) * (1.0 - smoothstep(0.18, 0.3, uT)) * flicker * step(tipG - 0.05, g);
  if (life > 0.0) {
    for (int i = 0; i < 6; i++) shine(strokeBlade(q, bp(float(i + 1)), bp(float(i)), 0.06), 0.06, life * 1.3);
    shine(strokeBlade(q, bp(2.0) + vec2(-0.75, -0.9), bp(2.0), 0.035), 0.035, life);
    shine(strokeBlade(q, bp(4.0) + vec2(0.75, -1.3), bp(4.0), 0.035), 0.035, life);
  }
  float since = uT - 0.08;
  if (since > 0.0) {
    vec2 c = vec2(0.0, 1.1);
    float k = 1.0 - smoothstep(0.12, 0.34, since);
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float a = fi * 0.785 + hash(fi) * 0.3;
      float len = out3(since / 0.08) * (0.5 + 0.6 * hash(fi + 3.0));
      vec2 d = vec2(cos(a), sin(a));
      shine(strokeBlade(q, c + d * 0.1, c + d * len, 0.04), 0.04, k);
    }
    shine(glintS(q, c, 0.9, 0.06, 0.0), 0.06, exp(-pow(since / 0.07, 2.0)));
  }
}
`;

/** Lines of light turning on the floor, then one lance of amber light and its dust. */
const SENTENCE = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.97, 0.8); gVif = vec3(1.0, 0.7, 0.2); gVif2 = vec3(1.0, 0.8, 0.4); gDeep = vec3(0.5, 0.25, 0.02);
  float g = p.y - uGround;
  vec2 e = vec2(p.x, g * 2.6);
  float shown = out3(uT / 0.15) * (1.0 - smoothstep(0.7, 0.95, uT));
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float radius = 1.45 - fk * 0.38;
    float turn = (mod(fk, 2.0) < 0.5 ? 1.0 : -1.0) * uT * 1.6 * (1.0 - uReduced);
    for (int j = 0; j < 3; j++) shine(strokeBow(e, vec2(0.0), vec2(radius), turn + fk + float(j) * 2.094, 0.7, 0.065), 0.065, shown);
    for (int j = 0; j < 8; j++) {
      float a = turn * 1.3 + float(j) * 0.785 + fk * 0.3;
      vec2 d = vec2(cos(a), sin(a));
      shine(strokeLens(e, d * (radius + 0.1), d * (radius + 0.3), 0.025), 0.025, shown * 0.8 * (1.0 - fk * 0.3));
    }
  }
  float tipG = mix(4.8, 1.1, out3((uT - 0.32) / 0.07));
  float lance = step(0.32, uT) * (1.0 - smoothstep(0.5, 0.7, uT));
  float width = 0.24 * (1.0 + 0.8 * smoothstep(0.4, 0.5, uT));
  if (lance > 0.0) {
    shine(strokeLens(vec2(p.x, g), vec2(0.0, 4.8), vec2(0.0, tipG), width), width, lance * 1.4);
    shine(strokeLens(vec2(p.x, g), vec2(0.0, 4.6), vec2(0.0, tipG + 0.1), width * 0.3), width * 0.3, lance * 1.5);
    shine(strokeBow(e, vec2(0.0), vec2(0.9 * out3((uT - 0.34) / 0.12)), 1.5708, 1.57, 0.09), 0.09, lance);
    shine(strokeBow(e, vec2(0.0), vec2(0.9 * out3((uT - 0.34) / 0.12)), -1.5708, 1.57, 0.09), 0.09, lance);
  }
  shine(glintS(vec2(p.x, g), vec2(0.0, 1.1), 1.3, 0.07, 0.0), 0.07, exp(-pow((uT - 0.4) / 0.05, 2.0)));
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float fall = (uT - 0.42) * (0.8 + hash(fi + 1.0));
    vec2 c = vec2((hash(fi + 2.0) - 0.5) * 1.6, 2.4 - fall - hash(fi + 3.0) * 0.5);
    if (uT > 0.42 && c.y > 0.0) shine(strokeBlade(vec2(p.x, g), c, c + vec2(0.01, 0.16), 0.02), 0.02, 1.0 - smoothstep(0.7, 1.0, uT));
  }
}
`;

/** A ribbon of cold light thrown from an open hand, with drops that fly off it. */
const INKJET = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.9, 0.97, 1.0); gVif = vec3(0.3, 0.5, 0.95); gVif2 = vec3(0.55, 0.75, 1.0); gDeep = vec3(0.05, 0.08, 0.4);
  float head = uLen * (-0.5 + out3((uT - 0.02) / 0.3));
  float yc = 0.16 * sin(p.x * 5.0 - uT * 22.0 * (1.0 - uReduced)) + (hash(uSeed) - 0.5) * 0.25;
  vec2 q = vec2(p.x, p.y - yc);
  float k = (1.0 - smoothstep(0.34, 0.5, uT)) * step(0.02, uT);
  shine(strokeBlade(q, vec2(head - 1.5, 0.0), vec2(head, 0.0), 0.1), 0.1, k * 1.2);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 c = vec2(head - (0.3 + 0.35 * fi), (hash(fi + 1.0) - 0.5) * 0.55);
    shine(glintS(vec2(p.x, p.y - yc), c, 0.1, 0.01, 0.0), 0.01, k);
  }
}
`;

/** Bonds of light that shatter, and a ring of cold light that closes on the target. */
const OATH = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.92, 0.97, 1.0); gVif = vec3(0.45, 0.7, 1.0); gVif2 = vec3(0.65, 0.85, 1.0); gDeep = vec3(0.08, 0.15, 0.5);
  float tau = uT - 0.06;
  float life = (1.0 - smoothstep(0.2, 0.42, tau)) * smoothstep(0.0, 0.05, uT);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = fi * 1.0472 + 0.3;
    vec2 off = vec2(cos(a), sin(a)) * 1.8 * max(tau, 0.0) * (1.0 - uReduced);
    shine(strokeArc(p - off, vec2(0.0), vec2(0.85), a - 0.38 - tau * (hash(fi + 1.0) - 0.5) * 4.0, a + 0.38 - tau * (hash(fi + 1.0) - 0.5) * 4.0, 0.05), 0.05, life);
  }
  float r = mix(1.5, 0.3, out3((uT - 0.1) / 0.4));
  float k2 = smoothstep(0.08, 0.14, uT) * (1.0 - smoothstep(0.45, 0.7, uT));
  shine(strokeBow(p, vec2(0.0), vec2(r), 0.0, 2.8, 0.07), 0.07, k2);
  shine(strokeBow(p, vec2(0.0), vec2(r), 3.14159, 2.8, 0.07), 0.07, k2);
}
`;

/** Ribbons of cold light winding up the body, tightening, then falling as drops. */
const GRIP = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(0.9, 0.97, 1.0); gVif = vec3(0.25, 0.5, 1.0); gVif2 = vec3(0.5, 0.75, 1.0); gDeep = vec3(0.05, 0.08, 0.45);
  float g = p.y - uGround;
  float h = 3.3 * mix(out3((uT - 0.04) / 0.5), 1.0, uReduced);
  float squeeze = 1.0 - 0.55 * smoothstep(0.36, 0.55, uT);
  float k = 1.0 - smoothstep(0.7, 1.0, uT);
  float open = out3(uT / 0.14);
  shine(strokeLens(vec2(p.x, g * 3.0), vec2(-1.1 * open, 0.0), vec2(1.1 * open, 0.0), 0.12), 0.12, k * 1.3);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = (hash(fi + 1.0) - 0.5) * 1.8;
    shine(strokeBlade(vec2(p.x, g * 3.0), vec2(x, 0.0), vec2(x + (hash(fi + 2.0) - 0.5) * 0.8, 0.5 + 0.6 * hash(fi + 3.0)), 0.04), 0.04, k * 0.8 * open);
  }
  for (int i = 0; i < 3; i++) {
    float fk = float(i);
    float ph = fk * 2.1 + uT * (1.2 + 0.5 * fk) * (1.0 - uReduced);
    float amp = (0.55 + 0.15 * mod(fk, 2.0)) * squeeze;
    float top = h * (1.0 - 0.12 * fk);
    shine(strokeWave(vec2(p.x, g), 0.0, ph, top, 0.15, amp, 2.0 + 0.6 * fk), 0.15, k * 1.1);
    vec2 tipP = vec2(amp * sin(top * (2.0 + 0.6 * fk) + ph), top);
    shine(glintS(vec2(p.x, g), tipP, 0.3, 0.025, 0.0), 0.025, k * smoothstep(0.3, 0.6, uT));
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    vec2 c = vec2((hash(fi + 1.0) - 0.5) * 1.6, 2.6 - (uT - 0.7) * (1.5 + hash(fi + 2.0)) * 1.2 - hash(fi + 3.0) * 0.6);
    if (uT > 0.7 && c.y > 0.0) shine(glintS(vec2(p.x, g), c, 0.1, 0.012, 0.0), 0.012, 1.0 - smoothstep(0.8, 1.1, uT));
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
