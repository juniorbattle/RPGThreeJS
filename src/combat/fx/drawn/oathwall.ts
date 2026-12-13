import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Rampart of the Oath, in the light style (OD-2026-12-08-A): short arcs of light on the floor, four swords planted around the
 * caster (never across the body), then a tall kite shield raised in front of each protected ally, kept faint inside so the
 * fighter stays readable, and coming apart edge by edge. The provoked foes get three wedges closing on them.
 */
const RAMPART = /* glsl */ `${LIGHT}
void sword(vec2 q, float x, float tall, float delay, float fade) {
  float grow = out3((uT - delay) / 0.2);
  if (grow <= 0.0) return;
  float top = tall * grow;
  shine(strokeLens(q, vec2(x, -0.05), vec2(x, top), 0.05), 0.05, fade);
  shine(strokeLens(q, vec2(x - 0.17, top * 0.72), vec2(x + 0.17, top * 0.72), 0.03), 0.03, fade * step(0.5, top));
}

void edge(vec2 q, vec2 a, vec2 b, float size, float lift, float fade) {
  vec2 mid = 0.5 * (a + b);
  float fall = out3((uT - 0.85) / 0.35) * (1.0 - 0.7 * uReduced);
  vec2 drift = normalize(vec2(mid.x, mid.y - 1.2) + vec2(0.001)) * fall * 0.55 - vec2(0.0, fall * 0.4);
  float k = fade * smoothstep(0.12, 0.22, uT);
  shine(strokeLens(q - vec2(0.0, lift) - drift, a * size, b * size, 0.05), 0.05, k);
}

void draw(vec2 p) {
  gHot = vec3(1.0, 0.98, 0.85); gVif = vec3(1.0, 0.78, 0.28); gVif2 = vec3(1.0, 0.9, 0.55); gDeep = vec3(0.5, 0.28, 0.04);
  float g = p.y - uGround;
  vec2 q = vec2(p.x, g);
  float fade = 1.0 - smoothstep(1.0, 1.22, uT);
  float ring = out3(uT / 0.2);
  vec2 f = vec2(p.x, g * 2.6);
  shine(strokeBow(f, vec2(0.0), vec2(1.3 * ring), 1.5708, 1.0, 0.05), 0.05, fade * 0.9);
  shine(strokeBow(f, vec2(0.0), vec2(1.3 * ring), -1.5708, 1.0, 0.05), 0.05, fade * 0.9);
  if (uMain > 0.5) {
    sword(q, -1.42, 1.35, 0.07, fade);
    sword(q, -1.08, 1.9, 0.02, fade);
    sword(q, 1.1, 1.72, 0.1, fade);
    sword(q, 1.46, 1.2, 0.05, fade);
  }
  float size = mix(1.0, 0.84, 1.0 - uMain);
  float lift = (out3((uT - 0.12) / 0.3) - 1.0) * 1.4 * (1.0 - uReduced);
  vec2 A = vec2(-0.72, 2.3), B = vec2(0.72, 2.3), C = vec2(0.72, 1.25), D = vec2(0.0, 0.15), E = vec2(-0.72, 1.25);
  edge(q, A, B, size, lift, fade);
  edge(q, B, C, size, lift, fade);
  edge(q, C, D, size, lift, fade);
  edge(q, D, E, size, lift, fade);
  edge(q, E, A, size, lift, fade);
  edge(q, vec2(0.0, 2.15), vec2(0.0, 0.4), size, lift, fade * 0.45);
  edge(q, vec2(-0.55, 1.75), vec2(0.55, 1.75), size, lift, fade * 0.45);
  shine(glintS(q, vec2(0.0, 1.55 * size + lift), 0.5, 0.035, 0.0), 0.035, exp(-pow((uT - 0.38) / 0.07, 2.0)));
}
`;

/** Three wedges of light closing on a provoked foe. */
const TAUNT = /* glsl */ `${LIGHT}
void draw(vec2 p) {
  gHot = vec3(1.0, 0.85, 0.6); gVif = vec3(1.0, 0.2, 0.06); gVif2 = vec3(1.0, 0.4, 0.1); gDeep = vec3(0.5, 0.03, 0.01);
  float snap = mix(out3(uT / 0.15), 1.0, uReduced);
  float fade = 1.0 - smoothstep(0.45, 0.68, uT);
  float beat = 1.0 + 0.1 * exp(-pow((uT - 0.22) / 0.05, 2.0));
  float way[3];
  way[0] = 2.45; way[1] = 1.5708; way[2] = 0.69;
  for (int i = 0; i < 3; i++) {
    vec2 dir = vec2(cos(way[i]), sin(way[i]));
    float far = mix(1.05, 0.34, snap) * beat;
    shine(strokeBlade(p, dir * (far + 0.55), dir * far, 0.075), 0.075, fade);
  }
}
`;

export const RAMPART_SHIELD: DrawnShape = { id: 'rampart', width: 3.5, height: 3.8, duration: 1.25, mode: 'upright', lift: 1.55, body: RAMPART };
export const PROVOKED: DrawnShape = { id: 'taunt', width: 2.4, height: 2.4, duration: 0.7, mode: 'upright', lift: 0.55, body: TAUNT };
