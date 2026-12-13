import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Flame Wave, in the light style (OD-2026-12-08-A): three tongues of fire run out of the mage's hand and spread along the cone,
 * then every cell of the cone stands up in three tongues. Heat is the colour: white at the heart, orange, dark red at the tips.
 */
const FIRE = /* glsl */ `${LIGHT}
void fire() { gHot = vec3(1.0, 0.78, 0.4); gVif = vec3(1.0, 0.36, 0.03); gVif2 = vec3(1.0, 0.62, 0.1); gDeep = vec3(0.5, 0.05, 0.0); }
`;

const STREAM = /* glsl */ `${FIRE}
void draw(vec2 p) {
  fire();
  float len = max(uLen, 0.5);
  float x = p.x + len * 0.5;
  float head = len * out3(uT / 0.26) * 1.1;
  float tail = len * smoothstep(0.24, 0.58, uT) * 1.1;
  float k = 1.0 - smoothstep(0.5, 0.78, uT);
  if (head - tail > 0.05) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i) - 1.0;
      float sway = (fbm(vec2(x * 1.5 - uT * 6.0 * (1.0 - 0.7 * uReduced) + fi * 3.0, uSeed)) - 0.5) * 0.5;
      vec2 q = vec2(x, p.y - sway);
      float w = i == 1 ? 0.3 : 0.17;
      shine(strokeBlade(q, vec2(tail, fi * 0.55 * tail / len), vec2(head, fi * 0.55 * head / len), w), w, k * 1.2);
    }
  }
  shine(glintS(vec2(x, p.y), vec2(head, 0.0), 0.5, 0.035, 0.0), 0.035, 1.0 - smoothstep(0.16, 0.3, uT));
}
`;

const COLUMN = /* glsl */ `${FIRE}
void tongue(vec2 q, float x0, float tall, float delay, float k) {
  float tt = uT - delay;
  if (tt < 0.0) return;
  float hgt = tall * mix(out3(tt / 0.25), 1.0, uReduced);
  float life = 1.0 - smoothstep(0.5, 0.86, uT);
  vec2 tip = vec2(x0 + 0.1 * sin(uT * 8.0 + k * 3.0) * (1.0 - uReduced), hgt);
  shine(strokeBlade(q, tip, vec2(x0, -0.08), 0.19), 0.19, life);
}

void draw(vec2 p) {
  fire();
  vec2 q = vec2(p.x, p.y - uGround);
  tongue(q, -0.36, 1.7, 0.04, 1.0);
  tongue(q, 0.0, 2.5, 0.0, 2.0);
  tongue(q, 0.36, 1.95, 0.06, 3.0);
  float life = 1.0 - smoothstep(0.5, 0.86, uT);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float rise = (uT - 0.1) * (1.4 + hash(fi + 1.0)) + hash(fi + 2.0) * 0.3;
    vec2 c = vec2((hash(fi + 3.0) - 0.5) * 0.9, rise);
    if (rise > 0.0 && rise < 3.0) shine(strokeBlade(q, c - vec2(0.0, 0.2), c, 0.018), 0.018, life);
  }
}
`;

export const FLAME_STREAM: DrawnShape = { id: 'flameStream', width: 1.4, height: 2.6, duration: 0.85, mode: 'span', body: STREAM };
export const FLAME_COLUMN: DrawnShape = { id: 'flameColumn', width: 2.1, height: 3.8, duration: 0.88, mode: 'upright', lift: 1.65, body: COLUMN };
