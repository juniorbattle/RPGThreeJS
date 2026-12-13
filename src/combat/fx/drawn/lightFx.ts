/**
 * The light style of the drawn effects (OD-2026-12-08-A, following the operator's other game, "L'éclat"): light added over the
 * scene instead of flat paint with an ink outline. A stroke is a vec3 (signed distance, how far along it, how far across it);
 * `shine` draws it as filaments of light with frayed edges, a thin tail and a white-hot core, and no outline.
 *
 * A shape sets `gHot`, `gVif`, `gVif2` and `gDeep` first, then calls `shine(stroke..., halfWidth, strength)`.
 */
export const LIGHT = /* glsl */ `
#define TAU_L 6.28318530718
vec3 gHot = vec3(1.0, 0.95, 0.85), gVif = vec3(1.0, 0.5, 0.1), gVif2 = vec3(1.0, 0.3, 0.05), gDeep = vec3(0.4, 0.05, 0.0);
float gSeed = 0.0;
const float EXPO = 0.62;
float satL(float x) { return clamp(x, 0.0, 1.0); }
float angL(vec2 d) { return dot(d, d) < 1e-10 ? 0.0 : atan(d.y, d.x); }
vec2 rotL(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float needleL(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float h = satL(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  return length(pa - ba * h) - w * 1.8 * pow(max(h, 1e-4), 0.8) * pow(max(1.0 - h, 0.0), 0.35);
}
/** Light that holds a little of what is behind it, so it keeps its colour by day. */
void glowL(vec3 c, float i, float hold) {
  i = max(i, 0.0);
  float a = satL(i * hold);
  col = col * (1.0 - a) + c * i * EXPO;
  cover = a + cover * (1.0 - a);
}
void shine(vec3 s, float w, float k) {
  gSeed += 3.17;
  if (k <= 0.0 || w <= 0.0005) return;
  float u = s.x / w;
  if (u > 6.0) return;
  float h = s.y, v = s.z;
  float flow = uT * (1.0 - 0.8 * uReduced);
  float n = fbm(vec2(h * 2.4 + flow * 5.0 + gSeed, v * 2.3));
  float fine = noise(vec2(h * 7.0 + flow * 12.0 + gSeed, v * 6.5));
  float strand = satL((n * 0.62 + fine * 0.38 - 0.5) * 2.1 + 0.5);
  float dense = mix(0.22, 1.0, smoothstep(0.0, 0.62, h));
  float fray = u + (strand - 0.5) * (2.7 - 1.7 * h);
  float body = 1.0 - smoothstep(-0.85, 0.95, fray);
  float t1 = (v - 0.46 + (n - 0.5) * 1.1) * 5.0, t2 = (v + 0.58 - (n - 0.5) * 1.1) * 6.5;
  float threads = (exp(-t1 * t1) + 0.8 * exp(-t2 * t2)) * (1.0 - smoothstep(0.15, 0.9, u));
  float core = (1.0 - smoothstep(-1.05, -0.42, u + (strand - 0.5) * 0.5)) * smoothstep(0.06, 0.55, h);
  glowL(mix(gDeep, gVif, 0.3), exp(-max(u, 0.0) * 0.78) * 0.46 * k, 0.20);
  glowL(gVif, body * (0.42 + 1.5 * strand) * 1.4 * dense * k, 0.5);
  glowL(mix(gVif, gHot, 0.6), threads * 0.95 * dense * k, 0.15);
  glowL(mix(gHot, gVif, 0.12), core * 2.2 * k, 0.34);
}
/** A blade from a to b, pointed at both ends, widest in the middle. */
vec3 strokeLens(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float l2 = max(dot(ba, ba), 1e-6);
  float h = satL(dot(pa, ba) / l2);
  float m = 2.0 * h - 1.0;
  return vec3(length(pa - ba * h) - w * max(1.0 - m * m, 0.0), h, (ba.x * pa.y - ba.y * pa.x) / (sqrt(l2) * max(w, 1e-4)));
}
/** A needle: a fine tail at a, the belly near the head b. */
vec3 strokeBlade(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float l2 = max(dot(ba, ba), 1e-6);
  float h = satL(dot(pa, ba) / l2);
  return vec3(needleL(p, a, b, w), h, (ba.x * pa.y - ba.y * pa.x) / (sqrt(l2) * max(w, 1e-4)));
}
/** An arc equal on both sides (a wave), centred on the angle at, half-opening half_. */
vec3 strokeBow(vec2 p, vec2 c, vec2 r, float at, float half_, float w) {
  float a = mod(angL((p - c) / r) - at + 3.14159265, TAU_L) - 3.14159265;
  float m = clamp(a / max(half_, 0.01), -1.0, 1.0);
  vec2 q = c + r * vec2(cos(at + m * half_), sin(at + m * half_));
  return vec3(length(p - q) - w * max(1.0 - m * m, 0.0), 0.5 + 0.5 * m, (length((p - c) / r) - 1.0) * min(r.x, r.y) / max(w, 1e-4));
}
/** The small light of the style: two crossed blades. */
vec3 glintS(vec2 p, vec2 c, float len, float w, float turn) {
  vec2 q = rotL(p - c, turn);
  vec3 a = strokeLens(q, vec2(-len, 0.0), vec2(len, 0.0), w), b = strokeLens(q, vec2(0.0, -len * 0.55), vec2(0.0, len * 0.55), w * 0.85);
  vec3 s = a.x < b.x ? a : b;
  s.y = 1.0 - abs(2.0 * s.y - 1.0) * 0.5;
  return s;
}
/** An arc of an ellipse: the tail at the angle a0, the head at a1 (radians), thick near the head. */
vec3 strokeArc(vec2 p, vec2 c, vec2 r, float a0, float a1, float w) {
  float span = a1 - a0;
  if (abs(span) < 0.02) return vec3(10.0, 0.0, 0.0);
  float a = angL((p - c) / r);
  float h = mod((a - a0) * sign(span), TAU_L) / abs(span);
  if (h > 1.0) h = (h - 1.0 < TAU_L / abs(span) - h) ? 1.0 : 0.0;
  float at = a0 + span * h;
  vec2 q = c + r * vec2(cos(at), sin(at));
  float d = length(p - q) - w * 1.8 * pow(max(h, 1e-4), 0.8) * pow(max(1.0 - h, 0.0), 0.35);
  return vec3(d, h, (length((p - c) / r) - 1.0) * min(r.x, r.y) / max(w, 1e-4));
}
/** A ribbon that winds up from the floor to the height top, thick at its foot. */
vec3 strokeWave(vec2 p, float x0, float ph, float top, float w, float amp, float freq) {
  float best = 10.0, along = 0.0, across = 0.0;
  vec2 a = vec2(x0 + amp * sin(ph), 0.0);
  for (int i = 0; i < 8; i++) {
    float g = top * float(i + 1) / 8.0;
    vec2 b = vec2(x0 + amp * sin(g * freq + ph), g);
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    float d = length(pa - ba * h);
    if (d < best) { best = d; along = (float(i) + h) / 8.0; across = (ba.x * pa.y - ba.y * pa.x) / (max(length(ba), 1e-4) * w); }
    a = b;
  }
  return vec3(best - w * (1.0 - 0.55 * along), along, across);
}
/** The burst at the moment of contact: a hot disc and ten needles of two lengths. t = seconds since the blow. */
void burstL(vec2 q, vec2 c, float t, float size, float k) {
  if (t < 0.0 || k <= 0.0) return;
  float life = (1.0 - smoothstep(0.1, 0.42, t)) * k;
  if (life <= 0.0) return;
  float grow = out3(t / 0.1);
  float r = length(q - c);
  glowL(mix(gHot, gVif, 0.28), exp(-r * r / (size * size * 0.1)) * 1.7 * life, 0.55);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float a = fi * 0.6283 + 0.25 * hash(fi + 7.0) + 0.2;
    float len = size * (0.5 + 0.5 * mod(fi, 2.0) + 0.2 * hash(fi + 3.0)) * grow;
    vec2 dir = vec2(cos(a), sin(a));
    shine(strokeLens(q, c + dir * size * 0.1, c + dir * len, 0.045 + 0.035 * mod(fi + 1.0, 2.0)), 0.06, life * 1.2);
  }
}
`;
