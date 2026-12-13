import type { DrawnShape } from './drawnFx';
import { LIGHT } from './lightFx';

/**
 * Break Guard, in the light style (OD-2026-12-08-A): one downward arc of light, the guard's outline cracking and flying apart
 * piece by piece, a cross of light at the hit, sparks thrown the way of the blow and cracks of light in the floor. The plane is
 * centred on the target's chest and the blow travels toward +x.
 */
const BODY = /* glsl */ `${LIGHT}
void piece(vec2 p, vec2 a, vec2 b, float ti) {
  if (ti < 0.0) return;
  vec2 mid = 0.5 * (a + b);
  vec2 drift = normalize(mid + vec2(0.001)) * out3((ti - 0.06) / 0.45) * 0.95 * step(0.06, ti) * (1.0 - 0.6 * uReduced);
  float life = (1.0 - smoothstep(0.3, 0.55, ti)) * smoothstep(0.0, 0.03, ti);
  shine(strokeLens(p - vec2(0.55, 0.0) - drift, a, b, 0.075), 0.075, life * 1.3);
}

void draw(vec2 p) {
  gHot = vec3(1.0, 0.97, 0.85); gVif = vec3(1.0, 0.6, 0.1); gVif2 = vec3(1.0, 0.78, 0.3); gDeep = vec3(0.55, 0.15, 0.02);
  float ti = uT - 0.1;
  float g = p.y - uGround;
  float head = mix(2.05, -0.75, out3(uT / 0.11));
  float tail = mix(2.05, -0.75, out3((uT - 0.07) / 0.34));
  float k = 1.0 - smoothstep(0.35, 0.6, uT);
  vec2 c = vec2(-1.2, 0.1);
  if (tail - head > 0.02) {
    shine(strokeArc(p, c, vec2(1.5), tail, head, 0.22), 0.22, k * 1.4);
    shine(strokeArc(p, c, vec2(1.78), mix(tail, head, 0.35), head, 0.06), 0.06, k);
  }
  piece(p, vec2(-0.42, 0.62), vec2(0.42, 0.62), ti);
  piece(p, vec2(0.42, 0.62), vec2(0.42, 0.0), ti);
  piece(p, vec2(0.42, 0.0), vec2(0.0, -0.72), ti);
  piece(p, vec2(0.0, -0.72), vec2(-0.42, 0.0), ti);
  piece(p, vec2(-0.42, 0.0), vec2(-0.42, 0.62), ti);
  if (ti > 0.03) shine(strokeLens(p - vec2(0.55, 0.0), vec2(0.3, 0.5), vec2(-0.25, -0.4), 0.025), 0.025, (1.0 - smoothstep(0.1, 0.28, ti)));
  burstL(p, vec2(0.55, 0.05), ti, 1.25, 1.0);
  if (ti > 0.0) shine(glintS(p, vec2(0.55, 0.05), 0.95, 0.05, 0.4), 0.05, exp(-pow(ti / 0.08, 2.0)));
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float life = 0.25 + 0.25 * hash(fi + 3.0);
    if (ti > 0.0 && ti < life) {
      float ang = (hash(fi + 1.0) - 0.5) * 1.7, sp = 1.8 + 2.2 * hash(fi + 2.0);
      vec2 dir = vec2(cos(ang), sin(ang));
      vec2 pos = vec2(0.6, 0.0) + dir * sp * ti - vec2(0.0, 3.0) * ti * ti;
      vec2 vel = dir * sp - vec2(0.0, 6.0) * ti;
      shine(strokeBlade(p, pos - normalize(vel) * 0.28, pos, 0.022), 0.022, 1.0 - ti / life);
    }
  }
  vec2 q = vec2(p.x - 0.4, g * 2.6);
  float spread = out3(ti / 0.14);
  float ck = (1.0 - smoothstep(0.3, 0.75, ti)) * step(0.0, ti) * 0.8;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = 0.4 + fi * 1.0;
    vec2 dir = vec2(cos(a), sin(a)), perp = vec2(-dir.y, dir.x);
    float len = (0.8 + 0.8 * hash(fi + 9.0)) * spread;
    vec2 b1 = dir * len * 0.6 + perp * 0.1, b2 = dir * len;
    shine(strokeBlade(q, vec2(0.0), b1, 0.03), 0.03, ck);
    shine(strokeBlade(q, b1, b2, 0.025), 0.025, ck);
  }
}
`;

export const BREAK_GUARD: DrawnShape = { id: 'breakGuard', width: 5, height: 5, duration: 0.9, mode: 'flip', body: BODY };
