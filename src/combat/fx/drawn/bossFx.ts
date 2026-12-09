import type { DrawnShape } from './drawnFx';

/**
 * Boss skills drawn by hand (OD-2026-12-08-A), second family after the heroes': Boss Slam (stone teeth torn out of the floor,
 * cracks, thrown rock and painted dust), the steel guard (planted plates and a ribbed dome that gives way facet by facet) and
 * the frost lance (a faceted spear, then crystals that grow and break across a slanted fracture).
 *
 * Colours are written dark: the output is encoded for the screen, so a brown of 0.3 shows up beige.
 */
const SLAM = /* glsl */ `
const float HIT = 0.1;
const vec3 ROCK_L = vec3(0.06, 0.035, 0.02);
const vec3 ROCK_D = vec3(0.018, 0.011, 0.006);
const vec3 ROCK_HI = vec3(0.26, 0.19, 0.11);
const vec3 DUST_L = vec3(0.1, 0.075, 0.05);
const vec3 DUST_D = vec3(0.04, 0.03, 0.02);

vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

/** Distance from e to one jagged crack, and how far along it (0 at the centre, 1 at the tip) the nearest point lies. */
vec2 crack(vec2 e, float i, float reach, float from, float size) {
  float ang = i * 0.9 + hash(i + 1.0) * 0.6;
  float len = (1.5 + hash(i + 9.0) * 2.0) * reach * size;
  vec2 dir = vec2(cos(ang), sin(ang));
  vec2 side = vec2(-dir.y, dir.x);
  vec2 prev = dir * len * from;
  vec2 best = vec2(9.0, 0.0);
  for (int k = 1; k <= 5; k++) {
    float f = mix(from, 1.0, float(k) / 5.0);
    vec2 pt = dir * len * f + side * (hash(i * 7.0 + float(k)) - 0.5) * 0.55 * f * size;
    vec2 d = seg(e, prev, pt);
    if (d.x < best.x) best = vec2(d.x, f);
    prev = pt;
  }
  return best;
}

/** A tooth of stone torn out of the floor: it shoots up, then falls back. */
void tooth(vec2 p, float g, float x0, float tall, float w, float delay, float k) {
  float tt = uT - HIT - delay;
  if (tt < 0.0 || g < -0.03) return;
  float up = mix(out3(tt / 0.11), 1.0, uReduced);
  float h = tall * up * (1.0 - 0.92 * smoothstep(0.3, 0.6, tt));
  if (h < 0.06) return;
  vec2 q = vec2(p.x - x0, g);
  float half_ = w * 0.75 * (1.0 - 0.72 * clamp(q.y / h, 0.0, 1.0));
  float edge = (noise(vec2(q.y * 7.0, k * 5.0)) - 0.5) * 0.08;
  float d = max(max(abs(q.x + edge) - half_, -q.y), q.y - (h - 0.55 * (q.x + half_)));
  float inside = 1.0 - smoothstep(-0.008, 0.008, d);
  paint(INK, (1.0 - smoothstep(0.012, 0.05, d)) * 0.9);
  paint(q.x < -0.12 * w ? ROCK_L : ROCK_D, inside);
  paint(ROCK_HI, inside * (1.0 - smoothstep(0.004, 0.02, abs(q.x + 0.62 * half_))) * 0.8);
  paint(INK, inside * (1.0 - smoothstep(0.004, 0.013, abs(q.y - h * 0.42 - q.x * 0.35))) * 0.75);
  light(WHITE, inside * exp(-tt * 18.0) * 0.45);
}

/** A painted cloud of dust: a shaded blob with a lighter one on its upper left, both eaten at the edge. */
void puff(vec2 p, float g, float x0, float i, float t) {
  float tau = t - hash(i) * 0.05;
  if (tau < 0.0) return;
  float life = smoothstep(0.0, 0.08, tau) * (1.0 - smoothstep(0.25, 0.65, tau)) * 0.6;
  vec2 c = vec2(x0 + (hash(i + 3.0) - 0.5) * 0.9 * tau, 0.15 + 0.55 * out3(tau / 0.5) + hash(i + 4.0) * 0.15);
  float r = 0.22 + 0.34 * out3(tau / 0.45) + hash(i + 5.0) * 0.12;
  vec2 q = vec2(p.x, g) - c;
  if (abs(q.x) > r * 2.0 || abs(q.y) > r * 2.0) return;
  float d = length(q) - r * (0.55 + 0.9 * fbm(q * 3.2 + i * 3.1));
  float inside = (1.0 - smoothstep(-0.01, 0.01, d)) * life;
  paint(DUST_D, inside);
  float d2 = length(q - vec2(-0.12, 0.14) * r * 2.0) - r * (0.42 + 0.7 * fbm(q * 3.2 + i * 3.1 + 5.0));
  paint(DUST_L, (1.0 - smoothstep(-0.01, 0.01, d2)) * inside * 0.9);
}

/** One piece of rock thrown up from the blow. */
void rock(vec2 p, float i, float t) {
  float tau = mix(t, min(t, 0.16), uReduced);
  if (tau < 0.0) return;
  float vx = (hash(i + 3.0) - 0.5) * 3.8, vy = 2.8 + hash(i + 5.0) * 2.4;
  vec2 c = vec2((hash(i + 1.0) - 0.5) * 2.0 + vx * tau, vy * tau - 8.5 * tau * tau);
  if (c.y < -0.02 && tau > 0.1) return;
  float fade = 1.0 - smoothstep(0.36, 0.5, tau);
  vec2 q = p - vec2(c.x, uGround + c.y);
  float rot_ = hash(i + 7.0) * 6.28 + tau * (hash(i + 8.0) - 0.5) * 14.0 * (1.0 - uReduced);
  q = rot(q, -rot_);
  float s = 0.1 + hash(i + 2.0) * 0.14;
  vec2 a = vec2(-s, -s * 0.6);
  vec2 b = vec2(s * (0.8 + 0.5 * hash(i + 12.0)), -s * 0.3);
  vec2 d3 = vec2(s * 0.1, s * (0.9 + 0.5 * hash(i + 13.0)));
  float d = triangle(q, a, b, d3);
  paint(INK, (1.0 - smoothstep(0.012, 0.045, d)) * fade);
  paint(q.x - q.y * 0.3 < 0.0 ? ROCK_L : ROCK_D, (1.0 - smoothstep(-0.006, 0.006, d)) * fade);
  paint(ROCK_HI, (1.0 - smoothstep(-0.006, 0.006, d)) * (1.0 - smoothstep(0.0, 0.03, abs(q.x - q.y * 0.3 + s * 0.15))) * fade * 0.6);
}

void draw(vec2 p) {
  float t = uT - HIT;
  if (t < -0.12) return;
  float g = p.y - uGround;
  vec2 e = vec2(p.x, g * 2.6);
  float r = length(e), a = atan(e.y, e.x);
  float tear = step(smoothstep(0.78, 1.2, uT), fbm(e * 3.0 + uSeed));
  float glow = 1.0 - smoothstep(0.1, 0.7, t);
  float reach = mix(out3(t / 0.17), 1.0, uReduced) * step(0.0, t);

  // the floor breaks up round the blow
  float crater = (1.0 - smoothstep(0.5, 0.95, r + (noise(e * 4.0) - 0.5) * 0.45)) * smoothstep(0.0, 0.05, t) * tear;
  paint(vec3(0.02, 0.012, 0.006), crater * 0.55);

  for (int i = 0; i < 5; i++) puff(p, g, (float(i) - 2.0) * 0.7, float(i), t);

  if (reach > 0.01) {
    for (int i = 0; i < 6; i++) {
      vec2 c = crack(e, float(i), reach, 0.0, 1.0);
      float width = mix(0.12, 0.022, c.y);
      paint(INK, (1.0 - smoothstep(width, width * 1.9, c.x)) * tear);
      light(AMBER, (1.0 - smoothstep(0.0, width * 0.55, c.x)) * glow * (1.0 - c.y * 0.5) * 0.8);
    }
    // short forks off the longest ones
    for (int i = 0; i < 4; i++) {
      vec2 c = crack(e, float(i) * 1.5 + 0.7, reach, 0.35, 0.5);
      float width = mix(0.07, 0.014, c.y);
      paint(INK, (1.0 - smoothstep(width, width * 1.9, c.x)) * tear * 0.85);
    }
  }

  tooth(p, g, -1.5, 1.0, 0.3, 0.07, 1.0);
  tooth(p, g, -0.8, 1.55, 0.36, 0.03, 2.0);
  tooth(p, g, -0.15, 0.8, 0.27, 0.0, 3.0);
  tooth(p, g, 0.55, 1.35, 0.34, 0.03, 4.0);
  tooth(p, g, 1.25, 1.7, 0.38, 0.06, 5.0);
  tooth(p, g, 1.9, 0.9, 0.28, 0.1, 6.0);

  // two open arcs of dust run out along the floor
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float tk = t - fk * 0.06;
    float radius = 3.3 * out3(tk / 0.4) * (1.0 - fk * 0.3);
    float window = smoothstep(0.35, 0.75, abs(sin(a * 2.0 + fk * 1.9 + 0.6)));
    float life = (1.0 - smoothstep(0.1, 0.42, tk)) * step(0.0, tk) * (1.0 - uReduced);
    float w = 0.05 + 0.06 * (1.0 - clamp(tk / 0.4, 0.0, 1.0));
    paint(INK, (1.0 - smoothstep(w, w * 2.0, abs(r - radius))) * window * life * 0.5);
    paint(vec3(0.5, 0.42, 0.3), (1.0 - smoothstep(w * 0.4, w, abs(r - radius))) * window * life);
  }

  for (int i = 0; i < 8; i++) rock(p, float(i), t);
  light(WHITE, exp(-r * 2.4) * exp(-max(t, 0.0) * 22.0) * step(0.0, t) * 0.9);
}
`;

const BULWARK = /* glsl */ `
const vec3 STEEL_L = vec3(0.2, 0.28, 0.42);
const vec3 STEEL_M = vec3(0.1, 0.15, 0.25);
const vec3 STEEL_D = vec3(0.04, 0.06, 0.11);
const vec3 STEEL_HI = vec3(0.58, 0.68, 0.84);

/** One plate of steel, planted in the floor: bevelled top, riveted, scratched and dented. */
void slab(vec2 p, float g, float x, float tall, float delay, float lean, float k) {
  if (uT < delay || g < -0.03) return;
  float rise = mix(out3((uT - delay) / 0.2), 1.0, uReduced);
  vec2 q = vec2(p.x - x, g + tall * (1.0 - rise));
  q.x -= lean * q.y;
  float w = 0.3;
  float crumble = smoothstep(0.92 + k * 0.12, 1.2, uT);
  float tear = step(crumble, fbm(q * 5.0 + k * 10.0));
  // its shadow on the floor
  vec2 foot = vec2(p.x - x, g * 2.6);
  paint(INK, (1.0 - smoothstep(0.2, 0.55, length(foot))) * 0.35 * (1.0 - crumble));
  float wd = w * (1.0 - 0.28 * clamp(q.y / tall, 0.0, 1.0));
  float edge = (noise(vec2(q.y * 6.0, k * 7.0)) - 0.5) * 0.05;
  float topY = tall - 0.3 * (0.5 + q.x / (2.0 * w));
  float d = max(abs(q.x + edge) - wd, max(-q.y, q.y - topY));
  float inside = (1.0 - smoothstep(-0.008, 0.008, d)) * tear;
  paint(INK, (1.0 - smoothstep(0.012, 0.05, d)) * tear * 0.9);
  paint(q.x < -wd * 0.35 ? STEEL_L : (q.x > wd * 0.4 ? STEEL_D : STEEL_M), inside);
  paint(STEEL_HI, inside * step(topY - 0.075, q.y) * 0.85);
  paint(STEEL_HI, inside * (1.0 - smoothstep(0.004, 0.014, abs(q.x + wd - 0.05))) * 0.8);
  // the seam of the plates, a dent, two scratches
  paint(INK, inside * (1.0 - smoothstep(0.006, 0.018, abs(q.y - tall * 0.5))) * 0.8);
  paint(STEEL_D, inside * (1.0 - smoothstep(0.05, 0.13, length(vec2(q.x - 0.06, q.y - tall * 0.72)))) * 0.7);
  paint(INK, inside * (1.0 - smoothstep(0.004, 0.014, seg(q, vec2(-0.12, tall * 0.18), vec2(0.1, tall * 0.4)).x)) * 0.7);
  paint(INK, inside * (1.0 - smoothstep(0.004, 0.014, seg(q, vec2(-0.1, tall * 0.8), vec2(0.06, tall * 0.92)).x)) * 0.6);
  for (int r = 0; r < 2; r++) {
    float y = tall * (0.28 + 0.4 * float(r));
    paint(INK, inside * (1.0 - smoothstep(0.03, 0.045, length(vec2(abs(q.x) - 0.15, q.y - y)))));
    paint(STEEL_HI, inside * (1.0 - smoothstep(0.008, 0.016, length(vec2(abs(q.x) - 0.15 + 0.01, q.y - y - 0.01)))) * 0.8);
  }
  light(WHITE, inside * exp(-(uT - delay) * 14.0) * 0.3);
}

/** A ribbed dome, like a cage of steel, that closes over the boss from the left and gives way facet by facet. */
void dome(vec2 p, float g) {
  if (g < -0.03) return;
  float R = 2.5, H = 3.0;
  float u = p.x / R, v = g / H;
  float rr = length(vec2(u, v));
  float built = mix(out3((uT - 0.1) / 0.22), 1.0, uReduced);
  float struck = exp(-pow((uT - 0.3) / 0.07, 2.0));
  float mu = asin(clamp(v, 0.0, 1.0));
  float lon = asin(clamp(u / max(cos(mu), 0.05), -1.0, 1.0));
  float vis = step(0.5 + lon / 3.14159, built * 1.02);
  float facet = floor((lon + 1.5708) / 0.6283);
  float fk = hash(facet * 3.1 + 1.0);
  float down = smoothstep(0.95 + fk * 0.3, 1.07 + fk * 0.3, uT);
  vis *= step(down, fbm(p * 5.0 + uSeed)) * step(0.0, 1.0 - rr + 0.02);
  if (vis <= 0.0) return;
  float inner = step(rr, 1.0);
  paint(fk > 0.5 ? STEEL_L : STEEL_M, inner * 0.14 * vis);
  light(WHITE, inner * struck * 0.12 * vis);
  // latitude rings, straight at this angle of view
  for (int k = 0; k < 2; k++) {
    float vk = 0.4 + 0.35 * float(k);
    float line = abs(g - H * vk);
    float on = step(abs(p.x), R * sqrt(1.0 - vk * vk));
    paint(INK, (1.0 - smoothstep(0.03, 0.06, line)) * on * vis * 0.7);
    paint(STEEL_L, (1.0 - smoothstep(0.012, 0.03, line)) * on * vis);
  }
  // meridian ribs: half ellipses, one on each side of the middle
  for (int j = 0; j < 7; j++) {
    float aj = R * (float(j) - 3.0) / 3.0;
    float d;
    if (abs(aj) < 0.05) d = abs(p.x);
    else if (p.x * aj <= 0.0) d = 9.0;
    else {
      vec2 e = vec2(p.x / aj, g / H);
      float ee = length(e);
      d = abs(ee - 1.0) * ee / max(length(vec2(e.x / aj, e.y / H)), 0.001);
    }
    paint(INK, (1.0 - smoothstep(0.06, 0.11, d)) * vis * 0.75);
    paint(STEEL_L, (1.0 - smoothstep(0.022, 0.045, d)) * vis);
    paint(STEEL_HI, (1.0 - smoothstep(0.004, 0.012, abs(d - 0.012))) * vis * 0.7);
    light(WHITE, (1.0 - smoothstep(0.0, 0.02, d)) * vis * struck * 0.8);
  }
  // the heavy foot of the dome
  paint(INK, (1.0 - smoothstep(0.05, 0.1, g)) * step(abs(p.x), R) * vis * 0.7);
  paint(STEEL_M, (1.0 - smoothstep(0.02, 0.05, g)) * step(abs(p.x), R) * vis);
}

void draw(vec2 p) {
  float g = p.y - uGround;
  dome(p, g);
  slab(p, g, -2.0, 1.9, 0.02, 0.06, 0.1);
  slab(p, g, -1.38, 1.35, 0.07, -0.05, 0.6);
  slab(p, g, 1.3, 1.5, 0.05, 0.05, 0.3);
  slab(p, g, 1.96, 2.05, 0.0, -0.07, 0.8);
}
`;

const LANCE = /* glsl */ `
const vec3 ICE_L = vec3(0.2, 0.62, 0.95);
const vec3 ICE_M = vec3(0.09, 0.36, 0.72);
const vec3 ICE_D = vec3(0.03, 0.15, 0.42);
const vec3 ICE_G = vec3(0.16, 0.82, 0.95);

void shard(vec2 q, vec2 c, float size, float ang, float vis) {
  float ca = cos(ang), sa = sin(ang);
  vec2 l = vec2(ca * (q.x - c.x) + sa * (q.y - c.y), -sa * (q.x - c.x) + ca * (q.y - c.y));
  float d = triangle(l, vec2(2.0, 0.0) * size, vec2(-1.0, 0.7) * size, vec2(-1.0, -0.7) * size);
  paint(INK, (1.0 - smoothstep(0.01, 0.04, d)) * vis * 0.9);
  paint(l.y > 0.0 ? ICE_L : ICE_D, (1.0 - smoothstep(-0.005, 0.005, d)) * vis);
}

void draw(vec2 p) {
  float x = p.x + uLen * 0.5;
  float f = clamp((uT - 0.02) / 0.34, 0.0, 1.0);
  float head = uLen * f + 0.3 * f;
  float tail = max(head - 2.8, 0.0);
  float flying = 1.0 - smoothstep(0.34, 0.36, uT);
  vec2 q = vec2(x, p.y);
  if (flying > 0.0 && uT > 0.02) {
    // a trail of frost, eaten away by noise
    float behind = head - q.x;
    float width = 0.22 * (1.0 - clamp((behind - 0.6) / 3.2, 0.0, 1.0));
    float eaten = width * (0.3 + 1.3 * fbm(vec2(q.x * 4.0 - uT * 6.0, q.y * 5.0))) - abs(p.y);
    paint(ICE_M, smoothstep(0.0, 0.02, eaten) * step(0.6, behind) * step(0.0, width) * 0.55 * flying);
    // the spear itself: pointed at both ends, three faces
    float len = max(head - tail, 0.001);
    float s = (q.x - tail) / len;
    float prof = (s < 0.7 ? 0.27 * pow(clamp(s / 0.7, 0.0, 1.0), 0.8) : 0.27 * clamp((1.0 - s) / 0.3, 0.0, 1.0));
    float chip = (noise(vec2(q.x * 5.0, 2.0)) - 0.5) * 0.03;
    float d = max(abs(p.y + chip) - prof, max(tail - q.x, q.x - head));
    float inside = (1.0 - smoothstep(-0.006, 0.006, d)) * flying;
    paint(INK, (1.0 - smoothstep(0.012, 0.05, d)) * flying * 0.9);
    paint(p.y > 0.08 * prof ? ICE_L : (p.y > -0.28 * prof ? ICE_M : ICE_D), inside);
    float ridge = min(abs(p.y - 0.08 * prof), abs(p.y + 0.28 * prof));
    paint(WHITE * 0.8, inside * (1.0 - smoothstep(0.004, 0.013, ridge)) * 0.85);
    light(ICE_G, exp(-max(d, 0.0) * 10.0) * 0.1 * flying);
    light(WHITE, inside * exp(-max(head - q.x, 0.0) * 2.5) * 0.25);
    // splinters coming away behind it
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float lag = 0.9 + 0.55 * fi;
      shard(q, vec2(head - lag, (hash(fi + 3.0) - 0.5) * 0.55), 0.07 + 0.05 * hash(fi + 9.0), hash(fi + 1.0) * 1.2 - 0.6, flying * step(lag, head));
    }
  }
  // the spear breaks on the chest: needles pointed at both ends
  float burst = uT - 0.34;
  if (burst > 0.0) {
    float life = 1.0 - smoothstep(0.18, 0.36, burst);
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      float ang = (hash(fi + 1.0) - 0.5) * 4.2;
      vec2 dir = vec2(cos(ang), sin(ang));
      float reach = out3(burst / 0.14) * (0.5 + hash(fi + 2.0) * 0.8);
      vec2 n = seg(q, vec2(uLen, 0.0) + dir * reach * 0.2, vec2(uLen, 0.0) + dir * reach);
      float w = 0.055 * sin(n.y * 3.14159) + 0.004;
      paint(INK, (1.0 - smoothstep(w, w + 0.035, n.x)) * life * 0.8);
      paint(mod(fi, 2.0) < 1.0 ? ICE_L : ICE_M, (1.0 - smoothstep(w * 0.4, w, n.x)) * life);
    }
  }
}
`;

const FROST = /* glsl */ `
const vec3 ICE_L = vec3(0.2, 0.62, 0.95);
const vec3 ICE_M = vec3(0.09, 0.36, 0.72);
const vec3 ICE_D = vec3(0.03, 0.15, 0.42);
const vec3 ICE_G = vec3(0.16, 0.82, 0.95);

vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

/** A crystal standing on the origin, chipped along its edges, pointed. */
float xtal(vec2 q, float h, float w, float seed) {
  float top = h - w * 1.9;
  float edge = (noise(vec2(q.y * 6.0, seed * 5.0)) - 0.5) * 0.045;
  float body = max(max(abs(q.x + edge) - w * (1.0 - 0.18 * clamp(q.y / h, 0.0, 1.0)), -q.y), q.y - top);
  float tip = triangle(q, vec2(0.0, h), vec2(-w * 0.82, top), vec2(w * 0.9, top));
  return min(body, tip);
}

/** Three faces, white ridges between them and a thin vein inside. */
void ice(float d, vec2 q, float w, float vis) {
  float inside = (1.0 - smoothstep(-0.008, 0.008, d)) * vis;
  paint(INK, (1.0 - smoothstep(0.012, 0.045, d)) * vis * 0.9);
  paint(q.x < -0.3 * w ? ICE_L : (q.x < 0.3 * w ? ICE_M : ICE_D), inside);
  float ridge = min(abs(q.x + 0.3 * w), abs(q.x - 0.3 * w));
  paint(WHITE * 0.8, inside * (1.0 - smoothstep(0.004, 0.014, ridge)) * 0.85);
  paint(WHITE, inside * (1.0 - smoothstep(0.004, 0.012, abs(q.x + 0.03 * sin(q.y * 9.0)))) * 0.25);
  light(ICE_G, inside * 0.06);
}

/** A low drift of cold mist along the floor. */
void mist(vec2 p, float g, float x0, float i) {
  float tau = uT - 0.04 - hash(i) * 0.06;
  if (tau < 0.0) return;
  float life = smoothstep(0.0, 0.1, tau) * (1.0 - smoothstep(0.4, 0.85, tau)) * 0.7;
  vec2 c = vec2(x0 + (hash(i + 1.0) - 0.5) * 0.5 * tau, 0.12 + 0.35 * out3(tau / 0.5));
  float r = 0.3 + 0.35 * out3(tau / 0.45) + hash(i + 2.0) * 0.15;
  vec2 q = vec2(p.x, g) - c;
  if (abs(q.x) > r * 2.2 || abs(q.y) > r * 1.6) return;
  float d = length(q * vec2(1.0, 1.7)) - r * (0.55 + 0.9 * fbm(q * 3.0 + i * 2.3));
  float inside = (1.0 - smoothstep(-0.01, 0.01, d)) * life;
  paint(vec3(0.05, 0.19, 0.4), inside);
  float d2 = length((q - vec2(-0.1, 0.1) * r) * vec2(1.0, 1.7)) - r * (0.4 + 0.7 * fbm(q * 3.0 + i * 2.3 + 4.0));
  paint(vec3(0.2, 0.55, 0.85), (1.0 - smoothstep(-0.01, 0.01, d2)) * inside * 0.9);
}

/** One crystal growing out of the floor, glinting, then breaking across a slanted fracture. */
void crystal(vec2 p, float g, float i) {
  float side = i < 3.0 ? -1.0 : 1.0, k = mod(i, 3.0);
  float x0 = side * (0.62 + 0.3 * k) + (hash(i + 1.0) - 0.5) * 0.12;
  float tall = 0.8 + hash(i + 2.0) * 0.9 + (2.0 - k) * 0.28;
  float w = 0.15 + hash(i + 3.0) * 0.09;
  float lean = side * (0.1 + 0.08 * k) + (hash(i + 4.0) - 0.5) * 0.12;
  float delay = 0.02 + k * 0.03 + hash(i + 5.0) * 0.03;
  float grow = mix(out3((uT - delay) / 0.2), 1.0, uReduced) * step(delay, uT);
  if (grow <= 0.0 || g < -0.03) return;
  vec2 q = vec2(p.x - x0, g);
  q.x -= lean * q.y;
  float h = tall * grow;
  float tb = 0.52 + 0.05 * i + hash(i + 6.0) * 0.1;
  float cut = h * (0.4 + 0.25 * hash(i + 7.0));
  float tau = (uT - tb) * (1.0 - uReduced);
  float sink = step(smoothstep(0.82, 1.0, uT), fbm(q * 5.0 + i * 3.0));
  float d = xtal(q, h, w, i);
  // the lower part stays, the upper part flies off
  float dl = tau > 0.0 ? max(d, q.y - cut - q.x * 0.5) : d;
  ice(dl, q, w, sink);
  if (tau > 0.0) {
    vec2 off = vec2(side * (0.5 + hash(i + 9.0)) * tau * 1.6, 1.4 * tau - 5.5 * tau * tau);
    float ang = tau * (hash(i + 8.0) - 0.5) * 9.0;
    vec2 qq = rot(q - vec2(0.0, cut) - off, -ang) + vec2(0.0, cut);
    float du = max(xtal(qq, h, w, i), -(qq.y - cut - qq.x * 0.5));
    ice(du, qq, w, 1.0 - smoothstep(0.22, 0.42, tau));
  }
  // a glint at the tip as the crystal finishes growing
  vec2 r = q - vec2(0.0, h);
  float amount = exp(-pow((uT - delay - 0.2) / 0.06, 2.0)) * (1.0 - uReduced) * sink;
  float cross_ = (1.0 - smoothstep(0.0, 0.012, abs(r.x))) * (1.0 - smoothstep(0.0, 0.24, abs(r.y)))
    + (1.0 - smoothstep(0.0, 0.012, abs(r.y))) * (1.0 - smoothstep(0.0, 0.14, abs(r.x)));
  light(WHITE, cross_ * amount * 1.2);
}

void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 e = vec2(p.x, g * 2.6);
  float frost = (1.0 - smoothstep(1.0, 1.25 + (noise(e * 3.0) - 0.5) * 0.4, length(e))) * out3(uT / 0.2);
  float gone = 1.0 - smoothstep(0.7, 1.0, uT);
  paint(ICE_L, frost * gone * 0.3);
  for (int i = 0; i < 4; i++) mist(p, g, (float(i) - 1.5) * 0.7, float(i));
  for (int i = 0; i < 6; i++) crystal(p, g, float(i));
}
`;

export const BOSS_SLAM: DrawnShape = { id: 'slam', width: 7.4, height: 4.4, duration: 1.3, mode: 'upright', lift: 1.6, body: SLAM };
export const BOSS_BULWARK: DrawnShape = { id: 'bulwark', width: 5.6, height: 4.6, duration: 1.3, mode: 'upright', lift: 1.9, body: BULWARK };
export const ICE_LANCE: DrawnShape = { id: 'iceLance', width: 1.6, height: 1.6, duration: 0.72, mode: 'span', body: LANCE };
export const FROST_CRYSTALS: DrawnShape = { id: 'frost', width: 3.4, height: 4.2, duration: 1.0, mode: 'upright', lift: 1.7, body: FROST };
