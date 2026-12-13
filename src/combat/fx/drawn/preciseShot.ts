import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Precise Shot, in the light style (OD-2026-12-08-A): the eye locks first (three arcs and four needles closing on the chest),
 * then the arrow goes clean through: lances of light beyond the target, two short shock arcs, splinters, and the shaft left
 * quivering. In the pierce, +x is the way of the shot.
 */
const WIND = /* glsl */ `${LIGHT}
void wind() { gHot = vec3(0.95, 1.0, 0.92); gVif = vec3(0.4, 0.95, 0.7); gVif2 = vec3(0.7, 1.0, 0.8); gDeep = vec3(0.05, 0.3, 0.25); }
`;

const AIM = /* glsl */ `${WIND}
void draw(vec2 p) {
  wind();
  float lock_ = smoothstep(0.1, 0.28, uT);
  float fade = 1.0 - smoothstep(0.26, 0.34, uT);
  float radius = mix(1.25, 0.5, out3(uT / 0.24));
  for (int i = 0; i < 3; i++) shine(strokeBow(p, vec2(0.0), vec2(radius), 0.4 + float(i) * 2.094, 0.55, 0.035), 0.035, fade);
  for (int i = 0; i < 4; i++) {
    float a = 0.785 + float(i) * 1.5708;
    vec2 dir = vec2(cos(a), sin(a));
    shine(strokeBlade(p, dir * (radius + 0.5), dir * (radius * 0.55), 0.03), 0.03, fade);
  }
  shine(glintS(p, vec2(0.0), 0.4, 0.022, 0.785), 0.022, lock_ * fade);
}
`;

const PIERCE = /* glsl */ `${WIND}
void lance(vec2 p, float angle, float reach, float thick, float k) {
  vec2 dir = vec2(cos(angle), sin(angle));
  shine(strokeLens(p, dir * 0.05, dir * reach, thick), thick, k);
}

void draw(vec2 p) {
  wind();
  float k = 1.0 - smoothstep(0.08, 0.26, uT);
  if (k > 0.0) {
    lance(p, 0.0, 2.4, 0.17, k * 1.2);
    lance(p, 0.2, 1.6, 0.09, k);
    lance(p, -0.27, 1.3, 0.095, k);
    lance(p, 1.5708, 0.55, 0.05, k * 0.8);
    lance(p, -1.5708, 0.45, 0.045, k * 0.8);
  }
  for (int i = 0; i < 2; i++) {
    float age = uT - 0.02 - float(i) * 0.05;
    if (age < 0.0 || age > 0.26) continue;
    float r = (0.85 - float(i) * 0.25) * out3(age / 0.18);
    shine(strokeBow(p, vec2(0.3 + float(i) * 0.55 - r * 0.6, 0.0), vec2(r * 0.7, r * 1.3), 0.0, 0.8, 0.05), 0.05, 1.0 - age / 0.26);
  }
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float life = 0.2 + 0.18 * hash(fi + 1.0);
    if (uT > 0.0 && uT < life) {
      float a = (hash(fi + 2.0) - 0.5) * 1.5, sp = 2.0 + 3.0 * hash(fi + 3.0);
      vec2 pos = vec2(0.1, 0.0) + vec2(cos(a), sin(a)) * sp * uT;
      shine(strokeBlade(p, pos - vec2(cos(a), sin(a)) * 0.3, pos, 0.02), 0.02, 1.0 - uT / life);
    }
  }
  float shaft = 1.0 - smoothstep(0.3, 0.55, uT);
  shine(strokeBlade(p, vec2(-1.2, 0.03 * sin(uT * 80.0) * exp(-uT * 8.0)), vec2(0.1, 0.0), 0.055), 0.055, shaft * 1.3);
  burstL(p, vec2(0.1, 0.0), uT, 1.25, 1.0);
  shine(glintS(p, vec2(0.05, 0.0), 0.8, 0.04, 0.0), 0.04, exp(-pow(uT / 0.07, 2.0)));
}
`;

const FLIGHT = /* glsl */ `${WIND}
void draw(vec2 p) {
  wind();
  float x = p.x + uLen * 0.5;
  float head = uT * 30.0;
  if (head > uLen) return;
  vec2 q = vec2(x, p.y);
  shine(strokeBlade(q, vec2(max(head - 0.95, 0.0), 0.0), vec2(head, 0.0), 0.035), 0.035, 1.0);
  shine(glintS(q, vec2(head + 0.05, 0.0), 0.16, 0.012, 0.0), 0.012, 1.0);
}
`;

export const ARROW_FLIGHT: DrawnShape = { id: 'arrow', width: 1.6, height: 0.8, duration: 0.4, mode: 'span', body: FLIGHT };
export const AIM_LOCK: DrawnShape = { id: 'aim', width: 2.8, height: 2.8, duration: 0.34, mode: 'upright', body: AIM };
export const PIERCE_SHOT: DrawnShape = { id: 'pierce', width: 4.6, height: 2.4, duration: 0.56, mode: 'aimed', body: PIERCE };
