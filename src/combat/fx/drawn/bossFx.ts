import type { DrawnShape } from './drawnFx';

/**
 * Boss skills drawn by hand (OD-2026-12-08-A), second family after the heroes': Boss Slam (cracks, thrown rock and two open
 * shock arcs on the floor), the steel guard (planted slabs and a plain open dome) and the frost lance (a faceted spear of ice,
 * then crystals growing out of the floor).
 */
const SLAM = /* glsl */ `
const vec3 DUST = vec3(0.82, 0.74, 0.58);
const float HIT = 0.1;

/** Distance from e to one jagged crack, and how far along it (0 at the centre, 1 at the tip) the nearest point lies. */
vec2 crack(vec2 e, float i, float reach) {
  float ang = i * 0.9 + hash(i + 1.0) * 0.6;
  float len = (1.5 + hash(i + 9.0) * 2.0) * reach;
  vec2 dir = vec2(cos(ang), sin(ang));
  vec2 side = vec2(-dir.y, dir.x);
  vec2 prev = vec2(0.0);
  vec2 best = vec2(9.0, 0.0);
  for (int k = 1; k <= 4; k++) {
    float f = float(k) / 4.0;
    vec2 pt = dir * len * f + side * (hash(i * 7.0 + float(k)) - 0.5) * 0.5 * f;
    vec2 d = seg(e, prev, pt);
    if (d.x < best.x) best = vec2(d.x, (float(k - 1) + d.y) / 4.0);
    prev = pt;
  }
  return best;
}

/** One piece of rock thrown up from the blow. */
void rock(vec2 p, float i, float t) {
  float tau = mix(t, min(t, 0.16), uReduced);
  if (tau < 0.0) return;
  float vx = (hash(i + 3.0) - 0.5) * 3.4, vy = 3.0 + hash(i + 5.0) * 2.2;
  vec2 c = vec2((hash(i + 1.0) - 0.5) * 1.8 + vx * tau, vy * tau - 8.5 * tau * tau);
  if (c.y < -0.02 && tau > 0.1) return;
  float fade = 1.0 - smoothstep(0.36, 0.5, tau);
  vec2 q = p - vec2(c.x, uGround + c.y);
  float rot = hash(i + 7.0) * 6.28 + tau * (hash(i + 8.0) - 0.5) * 14.0 * (1.0 - uReduced);
  q = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * q;
  float s = 0.2 + hash(i + 2.0) * 0.16;
  vec2 a = vec2(-s, -s * 0.6);
  vec2 b = vec2(s * (0.8 + 0.5 * hash(i + 12.0)), -s * 0.3);
  vec2 d3 = vec2(s * 0.1, s * (0.9 + 0.5 * hash(i + 13.0)));
  float d = triangle(q, a, b, d3);
  paint(INK, (1.0 - smoothstep(0.012, 0.05, d)) * fade);
  paint(q.x - q.y * 0.3 < 0.0 ? vec3(0.1, 0.05, 0.02) : vec3(0.03, 0.018, 0.01), (1.0 - smoothstep(-0.006, 0.006, d)) * fade);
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
  paint(vec3(0.025, 0.014, 0.007), crater * 0.55);

  if (reach > 0.01) {
    for (int i = 0; i < 7; i++) {
      vec2 c = crack(e, float(i), reach);
      float width = mix(0.115, 0.022, c.y);
      paint(INK, (1.0 - smoothstep(width, width * 1.9, c.x)) * tear);
      light(AMBER, (1.0 - smoothstep(0.0, width * 0.55, c.x)) * glow * (1.0 - c.y * 0.5) * 0.8);
    }
  }

  // two open arcs of dust run out along the floor
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float tk = t - fk * 0.06;
    float radius = 3.3 * out3(tk / 0.4) * (1.0 - fk * 0.3);
    float window = smoothstep(0.35, 0.75, abs(sin(a * 2.0 + fk * 1.9 + 0.6)));
    float life = (1.0 - smoothstep(0.1, 0.42, tk)) * step(0.0, tk) * (1.0 - uReduced);
    float w = 0.05 + 0.06 * (1.0 - clamp(tk / 0.4, 0.0, 1.0));
    paint(INK, (1.0 - smoothstep(w, w * 2.0, abs(r - radius))) * window * life * 0.5);
    paint(DUST, (1.0 - smoothstep(w * 0.4, w, abs(r - radius))) * window * life);
  }

  for (int i = 0; i < 8; i++) rock(p, float(i), t);
  light(WHITE, exp(-r * 2.4) * exp(-max(t, 0.0) * 22.0) * step(0.0, t) * 0.9);
}
`;

const BULWARK = /* glsl */ `
const vec3 STEEL_L = vec3(0.2, 0.28, 0.42);
const vec3 STEEL_D = vec3(0.07, 0.1, 0.18);

/** One slab of steel, planted in the floor. */
void slab(vec2 p, float g, float x, float tall, float delay, float lean, float k) {
  if (uT < delay || g < -0.03) return;
  float rise = mix(out3((uT - delay) / 0.2), 1.0, uReduced);
  vec2 q = vec2(p.x - x, g + tall * (1.0 - rise));
  q.x -= lean * q.y;
  float w = 0.3;
  float d = max(abs(q.x) - w * (1.0 - 0.28 * clamp(q.y / tall, 0.0, 1.0)), max(-q.y, q.y - (tall - 0.3 * (0.5 + q.x / (2.0 * w)))));
  float tear = step(smoothstep(0.92 + k * 0.12, 1.2, uT), fbm(q * 5.0 + k * 10.0));
  float inside = (1.0 - smoothstep(-0.008, 0.008, d)) * tear;
  paint(INK, (1.0 - smoothstep(0.012, 0.05, d)) * tear * 0.9);
  paint(q.x < 0.0 ? STEEL_L : STEEL_D, inside);
  paint(vec3(0.58, 0.68, 0.84), inside * (1.0 - smoothstep(0.004, 0.016, abs(q.x + w * 0.62))) * step(q.y, tall * 0.85) * 0.9);
  // the seam of the plates and its rivets
  paint(INK, inside * (1.0 - smoothstep(0.006, 0.018, abs(q.y - tall * 0.5))) * 0.8);
  for (int r = 0; r < 2; r++) {
    float y = tall * (0.28 + 0.4 * float(r));
    paint(INK, inside * (1.0 - smoothstep(0.03, 0.045, length(vec2(abs(q.x) - 0.15, q.y - y)))));
  }
  light(WHITE, inside * exp(-(uT - delay) * 14.0) * 0.3);
}

/** A plain dome, open in places, that closes over the boss and gives way at the end. */
void dome(vec2 p, float g) {
  if (g < -0.03) return;
  vec2 e = vec2(p.x / 2.5, g / 3.0);
  float r = length(e), a = atan(e.y, e.x);
  float built = mix(out3((uT - 0.1) / 0.22), 1.0, uReduced);
  float vis = step((3.14159 - a) / 3.14159, built) * step(0.0, a);
  float tear = step(smoothstep(1.0, 1.25, uT), fbm(p * 4.0 + uSeed));
  float struck = exp(-pow((uT - 0.3) / 0.07, 2.0));
  float dd = abs(r - 1.0) * 2.6;
  float window = smoothstep(0.3, 0.7, abs(sin(a * 4.0 + 0.5)));
  vis *= tear;
  paint(INK, (1.0 - smoothstep(0.07, 0.12, dd)) * window * vis * 0.6);
  paint(STEEL_L, (1.0 - smoothstep(0.025, 0.05, dd)) * window * vis);
  light(WHITE, (1.0 - smoothstep(0.0, 0.02, dd)) * window * vis * (0.1 + struck));
  float inner = (1.0 - smoothstep(0.96, 1.0, r)) * vis;
  paint(STEEL_D, inner * 0.07);
  light(WHITE, inner * struck * 0.1);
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
const vec3 ICE_D = vec3(0.05, 0.22, 0.52);
const vec3 ICE_G = vec3(0.16, 0.82, 0.95);

void draw(vec2 p) {
  float x = p.x + uLen * 0.5;
  float f = clamp((uT - 0.02) / 0.34, 0.0, 1.0);
  float head = uLen * f + 0.3 * f;
  float tail = max(head - 2.4, 0.0);
  float flying = 1.0 - smoothstep(0.34, 0.36, uT);
  if (flying > 0.0 && uT > 0.02) {
    vec2 q = vec2(x, p.y);
    float d = min(
      triangle(q, vec2(head + 0.3, 0.0), vec2(head - 1.0, 0.26), vec2(head - 1.0, -0.26)),
      triangle(q, vec2(head - 1.0, 0.26), vec2(head - 1.0, -0.26), vec2(tail, 0.0)));
    paint(INK, (1.0 - smoothstep(0.012, 0.05, d)) * flying * 0.9);
    paint(p.y > 0.0 ? ICE_L : ICE_D, (1.0 - smoothstep(-0.006, 0.006, d)) * flying);
    paint(WHITE, (1.0 - smoothstep(0.006, 0.016, abs(p.y))) * (1.0 - smoothstep(-0.02, 0.0, d)) * flying);
    light(ICE_G, exp(-max(d, 0.0) * 10.0) * 0.12 * flying);
    for (int i = 0; i < 3; i++) {
      float side = float(i - 1);
      vec2 n = seg(q, vec2(max(head - 2.9 + abs(side) * 0.7, 0.0), side * 0.22), vec2(max(head - 0.9, 0.0), side * 0.1));
      float on = 1.0 - smoothstep(0.0, 0.006 + 0.03 * n.y, n.x);
      paint(ICE_G, on * n.y * flying);
      light(WHITE, on * n.y * 0.4 * flying);
    }
  }
  // the spear breaks on the chest: needles pointed at both ends
  float burst = uT - 0.34;
  if (burst > 0.0) {
    float life = 1.0 - smoothstep(0.18, 0.36, burst);
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float ang = (hash(fi + 1.0) - 0.5) * 3.8;
      vec2 dir = vec2(cos(ang), sin(ang));
      float reach = out3(burst / 0.14) * (0.5 + hash(fi + 2.0) * 0.7);
      vec2 n = seg(vec2(x, p.y), vec2(uLen, 0.0) + dir * reach * 0.2, vec2(uLen, 0.0) + dir * reach);
      float w = 0.05 * sin(n.y * 3.14159) + 0.004;
      paint(INK, (1.0 - smoothstep(w, w + 0.035, n.x)) * life * 0.8);
      paint(ICE_L, (1.0 - smoothstep(w * 0.4, w, n.x)) * life);
    }
  }
}
`;

const FROST = /* glsl */ `
const vec3 ICE_L = vec3(0.2, 0.62, 0.95);
const vec3 ICE_D = vec3(0.05, 0.22, 0.52);
const vec3 ICE_G = vec3(0.16, 0.82, 0.95);

/** One crystal growing out of the floor, then breaking away piece by piece. */
void crystal(vec2 p, float g, float i) {
  float side = i < 3.0 ? -1.0 : 1.0, k = mod(i, 3.0);
  float x0 = side * (0.62 + 0.3 * k) + (hash(i + 1.0) - 0.5) * 0.12;
  float tall = 0.8 + hash(i + 2.0) * 0.9 + (2.0 - k) * 0.28;
  float w = 0.17 + hash(i + 3.0) * 0.1;
  float lean = side * (0.1 + 0.08 * k) + (hash(i + 4.0) - 0.5) * 0.12;
  float delay = 0.02 + k * 0.03 + hash(i + 5.0) * 0.03;
  float grow = mix(out3((uT - delay) / 0.2), 1.0, uReduced) * step(delay, uT);
  if (grow <= 0.0 || g < -0.03) return;
  vec2 q = vec2(p.x - x0, g);
  q.x -= lean * q.y;
  float h = tall * grow;
  float top = h - w * 2.0;
  float body = max(max(abs(q.x) - w * (1.0 - 0.15 * clamp(q.y / h, 0.0, 1.0)), -q.y), q.y - top);
  float tip = triangle(q, vec2(0.0, h), vec2(-w * 0.85, top), vec2(w * 0.85, top));
  float d = min(body, tip);
  float tear = step(smoothstep(0.5 + 0.04 * i, 0.9, uT), fbm(q * 5.0 + i * 3.0));
  float inside = (1.0 - smoothstep(-0.008, 0.008, d)) * tear;
  paint(INK, (1.0 - smoothstep(0.012, 0.045, d)) * tear * 0.9);
  paint(q.x < 0.18 * w ? ICE_L : ICE_D, inside);
  paint(WHITE, inside * (1.0 - smoothstep(0.004, 0.014, abs(q.x - 0.18 * w))) * 0.9);
  light(ICE_G, inside * 0.08);
  light(WHITE, inside * exp(-(uT - delay) * 12.0) * 0.5);
}

void draw(vec2 p) {
  float g = p.y - uGround;
  vec2 e = vec2(p.x, g * 2.6);
  float frost = (1.0 - smoothstep(1.0, 1.25 + (noise(e * 3.0) - 0.5) * 0.4, length(e))) * out3(uT / 0.2);
  float gone = 1.0 - smoothstep(0.7, 1.0, uT);
  paint(ICE_L, frost * gone * 0.35);
  for (int i = 0; i < 6; i++) crystal(p, g, float(i));
}
`;

export const BOSS_SLAM: DrawnShape = { id: 'slam', width: 7.4, height: 4.4, duration: 1.3, mode: 'upright', lift: 1.6, body: SLAM };
export const BOSS_BULWARK: DrawnShape = { id: 'bulwark', width: 5.6, height: 4.6, duration: 1.3, mode: 'upright', lift: 1.9, body: BULWARK };
export const ICE_LANCE: DrawnShape = { id: 'iceLance', width: 1.6, height: 1.6, duration: 0.72, mode: 'span', body: LANCE };
export const FROST_CRYSTALS: DrawnShape = { id: 'frost', width: 3.4, height: 4.2, duration: 1.0, mode: 'upright', lift: 1.7, body: FROST };
