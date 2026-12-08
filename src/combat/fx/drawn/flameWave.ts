import type { DrawnShape } from './drawnFx';

/**
 * Flame Wave: a tongue of fire runs out of the mage's hand and widens along the cone, then every cell of the cone
 * stands up in three tongues. Short edges carved by noise, and heat kept apart from density (pale at the heart, dark
 * red at the tips) so the fire never reads as a soft glow.
 */
const FIRE = /* glsl */ `
vec3 burn(float heat) {
  vec3 c = mix(vec3(0.34, 0.02, 0.0), vec3(0.95, 0.19, 0.0), smoothstep(0.05, 0.3, heat));
  c = mix(c, vec3(1.0, 0.55, 0.03), smoothstep(0.38, 0.55, heat));
  return mix(c, vec3(1.0, 0.92, 0.55), smoothstep(0.68, 0.86, heat));
}
float warped(vec2 q) { return fbm(q + 1.7 * vec2(fbm(q * 0.7), fbm(q * 0.7 + 4.3))); }
`;

const STREAM = /* glsl */ `${FIRE}
void draw(vec2 p) {
  float len = max(uLen, 0.5);
  float u = (p.x + len * 0.5) / len;
  float head = out3(uT / 0.26) * 1.14;
  float tail = smoothstep(0.24, 0.58, uT) * 1.2;
  float sway = (fbm(vec2(u * 3.0 - uT * 6.0, uSeed)) - 0.5) * 0.7 * u;
  float wide = 0.12 + 0.72 * pow(clamp(u, 0.0, 1.0), 0.8) * (1.0 - 0.45 * smoothstep(0.85, 1.15, u));
  float v = abs(p.y - sway) / wide;
  float n = warped(vec2(u * len * 1.5 - uT * 10.0 * (1.0 - 0.7 * uReduced), p.y * 2.8 + uSeed));
  float body = 1.0 - smoothstep(0.72, 0.9, v + (n - 0.5) * 1.9);
  body *= smoothstep(0.0, 0.05, head - u + (n - 0.5) * 0.3) * smoothstep(0.0, 0.1, u - tail + (n - 0.5) * 0.35) * smoothstep(-0.05, 0.04, u);
  float heat = 0.9 - v * 0.75 - u * 0.32 + (n - 0.5) * 1.2;
  paint(burn(heat), body * 0.94);
  light(burn(heat), body * smoothstep(0.65, 0.95, heat) * 0.35);
  light(EMBER, exp(-max(v - 0.8, 0.0) * 3.5) * 0.18 * step(tail, u) * step(u, head) * step(0.0, u));
  light(WHITE, exp(-length(vec2((u - head) * len * 1.6, p.y - sway)) * 5.0) * (1.0 - smoothstep(0.16, 0.3, uT)));
}
`;

const COLUMN = /* glsl */ `${FIRE}
void draw(vec2 p) {
  float g = p.y - uGround;
  float grow = out3(uT / 0.14), dying = smoothstep(0.36, 0.84, uT);
  // scorched floor and the glow it throws back
  vec2 below = vec2(p.x, g * 3.2);
  float scorch = length(below) + (fbm(p * 5.0 + uSeed) - 0.5) * 0.35;
  paint(INK, (1.0 - smoothstep(0.55, 0.75, scorch)) * 0.6 * grow * (1.0 - smoothstep(0.75, 1.0, uT)));
  light(EMBER, exp(-length(below) * 2.6) * 0.8 * grow * (1.0 - dying));
  float flow = uT * 7.5 * (1.0 - 0.7 * uReduced);
  float v = 9.0, h = 0.0;
  vec3 tongue[3];
  tongue[0] = vec3(-0.34, 0.66, 0.34); tongue[1] = vec3(0.03, 1.0, 0.46); tongue[2] = vec3(0.37, 0.56, 0.28);
  for (int i = 0; i < 3; i++) {
    float tall = 2.75 * tongue[i].y * grow * (1.0 - 0.45 * dying) * (0.9 + 0.2 * hash(uSeed + float(i)));
    float k = g / max(tall, 0.05);
    if (k < -0.08 || k > 1.0) continue;
    float wob = (fbm(vec2(g * 2.3 - flow + uSeed, float(i) * 5.0)) - 0.5) * 0.55 * k;
    float wide = tongue[i].z * pow(max(1.0 - k, 0.0), 0.75) * smoothstep(-0.14, 0.2, k);
    float d = abs(p.x - tongue[i].x * (1.0 - 0.35 * k) - wob) / max(wide, 0.001);
    if (d < v) { v = d; h = k; }
  }
  float n = warped(vec2(p.x * 4.2 + uSeed, g * 2.6 - flow));
  float body = 1.0 - smoothstep(0.74, 0.92, v + (n - 0.5) * 1.7);
  body *= smoothstep(0.0, 0.07, n - dying * (0.45 + h * 0.7) + 0.2) * step(-0.05, g);
  float heat = 0.92 - v * 0.55 - h * 0.8 + (n - 0.5) * 1.15;
  paint(INK, (1.0 - smoothstep(0.92, 1.2, v + (n - 0.5) * 1.7)) * (1.0 - body) * 0.35 * (1.0 - dying) * step(0.0, g));
  paint(burn(heat), body * 0.93);
  light(burn(heat), body * smoothstep(0.65, 0.95, heat) * 0.35);
  // embers: needles that climb out of the fire
  for (int i = 0; i < 7; i++) {
    float k = float(i) + uSeed * 3.0;
    float born = 0.05 + 0.4 * hash(k + 1.0);
    float age = uT - born;
    if (age < 0.0 || age > 0.5) continue;
    vec2 at = vec2((hash(k + 2.0) - 0.5) * 1.2 + sin(age * 9.0 + k) * 0.1, 0.5 + hash(k + 3.0) * 1.2 + age * (2.0 + 1.6 * hash(k + 4.0)));
    vec2 d = seg(vec2(p.x, g), at, at + vec2(0.02, 0.2));
    float on = 1.0 - smoothstep(0.012, 0.034, d.x + abs(d.y - 0.5) * 0.03);
    paint(AMBER, on * (1.0 - age * 2.0));
    light(WHITE, on * 0.6 * (1.0 - age * 2.0));
  }
}
`;

export const FLAME_STREAM: DrawnShape = { id: 'flameStream', width: 1.4, height: 2.6, duration: 0.85, mode: 'span', body: STREAM };
export const FLAME_COLUMN: DrawnShape = { id: 'flameColumn', width: 2.1, height: 3.8, duration: 0.88, mode: 'upright', lift: 1.65, body: COLUMN };
