import type { DrawnShape } from './drawnFx';

/**
 * Precise Shot: the eye locks first (three arcs and four needles closing on the chest), then the arrow goes clean
 * through: three lances of light beyond the target, two short shock arcs, splinters, and the shaft left quivering.
 * In the pierce, +x is the way of the shot.
 */
const WIND = 'const vec3 WIND = vec3(0.16, 0.82, 0.66);';

const AIM = /* glsl */ `${WIND}
void draw(vec2 p) {
  float close_ = mix(out3(uT / 0.19), 1.0, uReduced);
  float fade = 1.0 - smoothstep(0.26, 0.34, uT);
  float lock_ = exp(-pow((uT - 0.2) / 0.035, 2.0));
  float radius = mix(1.15, 0.4, close_);
  float spin = (1.0 - close_) * 1.4;
  float r = length(p), a = atan(p.y, p.x) + spin;
  float window = smoothstep(0.55, 0.75, cos(a * 3.0 + 0.9));
  paint(INK, (1.0 - smoothstep(0.045, 0.085, abs(r - radius))) * window * 0.75 * fade);
  paint(mix(WIND, WHITE, lock_), (1.0 - smoothstep(0.016, 0.042, abs(r - radius))) * window * fade);
  light(WHITE, (1.0 - smoothstep(0.0, 0.02, abs(r - radius))) * window * (0.1 + lock_) * fade);
  for (int i = 0; i < 4; i++) {
    float angle = 1.5708 * float(i);
    vec2 dir = vec2(cos(angle), sin(angle)), side = vec2(-dir.y, dir.x);
    vec2 tip = dir * (radius - 0.14), back = dir * (radius + 0.4);
    float d = triangle(p, tip, back + side * 0.05, back - side * 0.05);
    paint(INK, (1.0 - smoothstep(0.012, 0.042, d)) * fade * 0.8);
    paint(mix(WIND, WHITE, lock_), (1.0 - smoothstep(-0.006, 0.006, d)) * fade);
  }
  light(WHITE, exp(-r * 26.0) * lock_ * 1.0);
}
`;

const PIERCE = /* glsl */ `${WIND}
void lance(vec2 p, float angle, float reach, float thick, float k) {
  vec2 dir = vec2(cos(angle), sin(angle));
  vec2 d = seg(p, dir * 0.05, dir * reach * (0.4 + 0.6 * out3(uT / 0.07)));
  float w = thick * (1.0 - d.y) * k;
  paint(INK, (1.0 - smoothstep(w + 0.01, w + 0.045, d.x)) * 0.6 * k * step(0.02, 1.0 - d.y));
  paint(WIND, (1.0 - smoothstep(w * 0.8, w + 0.008, d.x)) * k);
  light(WHITE, (1.0 - smoothstep(0.0, w * 0.6 + 0.004, d.x)) * 1.8 * k);
  light(WIND, exp(-d.x * 14.0) * (1.0 - d.y) * 0.4 * k);
}

void draw(vec2 p) {
  float k = 1.0 - smoothstep(0.08, 0.26, uT);
  if (k > 0.0) {
    lance(p, 0.0, 2.2, 0.115, k);
    lance(p, 0.2, 1.5, 0.06, k);
    lance(p, -0.27, 1.2, 0.065, k);
    lance(p, 1.5708, 0.55, 0.05, k);
    lance(p, -1.5708, 0.45, 0.045, k);
  }
  // two shock arcs, open toward the archer
  for (int i = 0; i < 2; i++) {
    float age = uT - 0.02 - float(i) * 0.05;
    if (age < 0.0 || age > 0.26) continue;
    vec2 e = vec2((p.x - 0.3 - float(i) * 0.55) * 2.6, p.y);
    float radius = (0.85 - float(i) * 0.25) * out3(age / 0.18);
    float front = smoothstep(-0.15, 0.35, e.x / max(length(e), 0.001));
    float line = abs(length(e) - radius);
    float f = front * (1.0 - age / 0.26);
    paint(INK, (1.0 - smoothstep(0.07, 0.13, line)) * f * 0.55);
    paint(WIND, (1.0 - smoothstep(0.02, 0.07, line)) * f);
    light(WHITE, (1.0 - smoothstep(0.0, 0.03, line)) * f);
  }
  // splinters thrown through the target
  int count = uReduced > 0.5 ? 5 : 13;
  for (int i = 0; i < 13; i++) {
    if (i >= count) break;
    float s = float(i) + uSeed;
    float life = 0.2 + 0.25 * hash(s + 1.0);
    if (uT > life) continue;
    float angle = (hash(s + 2.0) - 0.5) * 1.1;
    vec2 vel = vec2(cos(angle), sin(angle)) * (2.6 + 4.0 * hash(s + 3.0));
    float t0 = max(uT - 0.055, 0.0);
    vec2 head = vel * uT * (1.0 - uT * 0.8) + vec2(0.0, -2.0) * uT * uT;
    vec2 back = vel * t0 * (1.0 - t0 * 0.8) + vec2(0.0, -2.0) * t0 * t0;
    vec2 d = seg(p, back, head);
    float w = 0.045 * sin(3.14159 * clamp(d.y, 0.05, 0.95)) * (1.0 - uT / life);
    paint(mix(WHITE, WIND, uT / life), 1.0 - smoothstep(w * 0.6, w + 0.006, d.x));
  }
  // the arrow left in the target, quivering
  float held = 1.0 - smoothstep(0.42, 0.56, uT);
  float quiver = sin(uT * 85.0) * 0.07 * exp(-uT * 9.0) * (1.0 - uReduced);
  vec2 q = vec2(p.x, p.y + quiver * p.x);
  float shaft = seg(q, vec2(-1.05, 0.0), vec2(-0.04, 0.0)).x;
  paint(INK, (1.0 - smoothstep(0.045, 0.07, shaft)) * held);
  paint(vec3(0.55, 0.33, 0.14), (1.0 - smoothstep(0.022, 0.036, shaft)) * held);
  float feathers = min(
    triangle(q, vec2(-0.74, 0.02), vec2(-1.02, 0.2), vec2(-1.14, 0.02)),
    triangle(q, vec2(-0.74, -0.02), vec2(-1.02, -0.2), vec2(-1.14, -0.02)));
  paint(INK, (1.0 - smoothstep(0.008, 0.04, feathers)) * held);
  paint(WIND, (1.0 - smoothstep(-0.006, 0.006, feathers)) * held);
  light(WHITE, exp(-length(p) * 12.0) * 2.0 * (1.0 - smoothstep(0.0, 0.14, uT)));
}
`;

/** The arrow in flight, from the bow to the chest. `SPEED` is the recipe's projectile speed. */
const FLIGHT = /* glsl */ `${WIND}
void draw(vec2 p) {
  float x = p.x + uLen * 0.5;
  float head = uT * 30.0;
  if (head > uLen) return;
  float shaft = seg(vec2(x, p.y), vec2(max(head - 0.95, 0.0), 0.0), vec2(head, 0.0)).x;
  paint(INK, 1.0 - smoothstep(0.045, 0.07, shaft));
  paint(vec3(0.55, 0.33, 0.14), 1.0 - smoothstep(0.022, 0.036, shaft));
  float tip = triangle(vec2(x, p.y), vec2(head + 0.24, 0.0), vec2(head - 0.04, 0.11), vec2(head - 0.04, -0.11));
  paint(INK, 1.0 - smoothstep(0.008, 0.04, tip));
  paint(WHITE, 1.0 - smoothstep(-0.006, 0.006, tip));
  for (int i = 0; i < 3; i++) {
    float side = float(i - 1);
    vec2 d = seg(vec2(x, p.y), vec2(max(head - 2.6 + abs(side) * 0.7, 0.0), side * 0.17), vec2(max(head - 0.7, 0.0), side * 0.09));
    float on = 1.0 - smoothstep(0.0, 0.006 + 0.03 * d.y, d.x);
    paint(WIND, on * d.y);
    light(WHITE, on * d.y * 0.5);
  }
}
`;

export const ARROW_FLIGHT: DrawnShape = { id: 'arrow', width: 1.6, height: 0.8, duration: 0.4, mode: 'span', body: FLIGHT };
export const AIM_LOCK: DrawnShape = { id: 'aim', width: 2.8, height: 2.8, duration: 0.34, mode: 'upright', body: AIM };
export const PIERCE_SHOT: DrawnShape = { id: 'pierce', width: 4.6, height: 2.4, duration: 0.56, mode: 'aimed', body: PIERCE };
