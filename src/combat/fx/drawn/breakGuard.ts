import type { DrawnShape } from './drawnFx';

/**
 * Break Guard, following the operator's `effet-vfx` method (OD-2026-12-08-A): hand placed shape, a sharp and a soft
 * edge, matter stretched along the gesture, tearing, then debris, impact and ground. The plane is centred on the
 * target's chest and the blow travels toward +x.
 */
const BODY = /* glsl */ `
const vec3 STEEL = vec3(0.15, 0.20, 0.31);

/** The downward blow: an arc whose radius draws in toward the tail, sharp outside and frayed inside. */
void blade(vec2 p) {
  const vec2 centre = vec2(-1.2, 0.1);
  const float R = 1.5;
  float head = mix(2.05, -0.75, out3(uT / 0.11));
  float tail = mix(2.05, -0.75, out3((uT - 0.07) / 0.34));
  if (tail - head < 0.02) return;
  vec2 q = p - centre;
  float a = atan(q.y, q.x), r = length(q);
  float u = (a - head) / (tail - head);
  if (u <= 0.0 || u >= 1.0) return;
  float rim = R - 0.24 * pow(u, 0.85);
  float width = 1.35 * pow(u, 0.36) * pow(1.0 - u, 1.15);
  float v = (rim - r) / max(width, 0.001);
  float age = clamp((uT - 0.12) / 0.4, 0.0, 1.0);
  float grain = fbm(vec2(u * 3.2 - uT * 5.0 + fbm(vec2(u * 2.0, v * 3.0)) * 1.8, v * 16.0));
  float body = smoothstep(-0.012, 0.012, rim - r) * (1.0 - smoothstep(0.45, 1.0, v + (grain - 0.5) * 1.5));
  float torn = smoothstep(0.0, 0.08, grain - age * (0.55 + v * 0.55 + u * 0.45) + 0.12);
  body *= torn * (1.0 - smoothstep(0.75, 1.0, age));
  vec3 tone = mix(WHITE, AMBER, smoothstep(0.08, 0.30, v + (grain - 0.5) * 0.35));
  tone = mix(tone, EMBER, smoothstep(0.42, 0.68, v + (grain - 0.5) * 0.4));
  paint(INK, 0.55 * (1.0 - smoothstep(0.0, 0.07, r - rim)) * step(rim, r) * torn * (1.0 - age) * smoothstep(0.02, 0.2, u) * (1.0 - u));
  paint(tone, body * 0.95);
  light(tone, body * 0.4 * smoothstep(0.45, 0.8, grain));
  paint(INK, 0.7 * (1.0 - smoothstep(0.018, 0.04, abs(v - 0.2 - (grain - 0.5) * 0.12))) * torn * smoothstep(0.1, 0.3, u) * (1.0 - smoothstep(0.6, 0.85, u)) * (1.0 - age));
  light(WHITE, 1.5 * exp(-abs(r - rim) * 55.0) * (1.0 - u) * (1.0 - smoothstep(0.1, 0.35, age)));
  light(AMBER, 0.30 * exp(-abs(r - rim) * 9.0) * (1.0 - u) * (1.0 - age));
}

/** The guard itself: a heater shield that shows on the hit, cracks, and flies apart in seven unequal torn pieces. */
void guard(vec2 p, float ti) {
  if (ti < 0.0 || ti > 0.64) return;
  vec2 v[10];
  v[0] = vec2(-0.55, 0.62); v[1] = vec2(-0.05, 0.72); v[2] = vec2(0.55, 0.60); v[3] = vec2(0.60, 0.12);
  v[4] = vec2(0.38, -0.40); v[5] = vec2(0.0, -0.78); v[6] = vec2(-0.40, -0.40); v[7] = vec2(-0.60, 0.10);
  v[8] = vec2(-0.20, 0.22); v[9] = vec2(0.16, -0.16);
  ivec3 tri[10];
  tri[0] = ivec3(8, 7, 0); tri[1] = ivec3(8, 0, 1); tri[2] = ivec3(8, 1, 2); tri[3] = ivec3(8, 2, 9); tri[4] = ivec3(9, 2, 3);
  tri[5] = ivec3(9, 3, 4); tri[6] = ivec3(9, 4, 5); tri[7] = ivec3(9, 5, 6); tri[8] = ivec3(9, 6, 8); tri[9] = ivec3(8, 6, 7);
  // a piece is one or two neighbouring triangles: three large plates and four splinters
  int first[8];
  first[0] = 0; first[1] = 2; first[2] = 3; first[3] = 5; first[4] = 6; first[5] = 8; first[6] = 9; first[7] = 10;
  vec3 throwTo[7];
  throwTo[0] = vec3(-1.1, 2.6, -5.0); throwTo[1] = vec3(0.7, 4.6, 13.0); throwTo[2] = vec3(3.0, 2.0, -7.0); throwTo[3] = vec3(5.4, 0.7, 16.0);
  throwTo[4] = vec3(1.9, -0.9, 6.0); throwTo[5] = vec3(-2.6, -0.2, -15.0); throwTo[6] = vec3(-3.4, 1.5, 11.0);
  vec2 at = (p - vec2(0.12, 0.0)) / 1.1;
  float fly = max(ti - 0.07, 0.0) * (1.0 - uReduced);
  float flash = 1.0 - smoothstep(0.0, 0.09, ti);
  float gone = 1.0 - smoothstep(0.46, 0.64, ti);
  for (int g = 0; g < 7; g++) {
    vec2 mid = vec2(0.0); float n = 0.0;
    for (int i = 0; i < 10; i++) {
      if (i < first[g] || i >= first[g + 1]) continue;
      mid += (v[tri[i].x] + v[tri[i].y] + v[tri[i].z]) / 3.0; n += 1.0;
    }
    mid /= n;
    vec2 pos = mid + throwTo[g].xy * fly * (1.0 - 0.55 * fly) + vec2(0.0, -5.0) * fly * fly;
    float spin = throwTo[g].z * fly;
    float co = cos(spin), si = sin(spin);
    vec2 local = mat2(co, si, -si, co) * (at - pos) + mid;
    float d = 10.0, edge = 10.0;
    for (int i = 0; i < 10; i++) {
      if (i < first[g] || i >= first[g + 1]) continue;
      vec2 b = v[tri[i].y], c = v[tri[i].z];
      d = min(d, triangle(local, v[tri[i].x], b, c));
      // the outline of the shield: both ends of the far side are rim points
      if (tri[i].y < 8 && tri[i].z < 8) edge = min(edge, seg(local, b, c).x);
    }
    d += (noise(local * 17.0 + float(g)) - 0.5) * 0.05 * step(0.07, ti);
    d += 0.07 * smoothstep(0.28, 0.6, ti) * hash(float(g) + 5.0);
    float inside = 1.0 - smoothstep(-0.008, 0.008, d);
    paint(INK, (1.0 - smoothstep(0.018, 0.055, abs(d))) * gone);
    float face = clamp(0.5 + (local.y - mid.y) * 1.5 - (local.x - mid.x) * 1.1 + (hash(float(g) + 13.0) - 0.5) * 0.8, 0.0, 1.0);
    paint(mix(STEEL * 0.4, STEEL * 1.6, face), inside * gone);
    paint(AMBER, inside * (1.0 - smoothstep(0.055, 0.075, edge)) * gone);
    light(WHITE, inside * flash * 0.45);
    light(AMBER, (1.0 - smoothstep(0.0, 0.028, abs(d))) * 0.8 * (1.0 - smoothstep(0.1, 0.4, ti)));
  }
}

/** The hit: a white point and three blades of light at chosen angles, very short. */
void strike(vec2 p, float ti) {
  if (ti < 0.0 || ti > 0.16) return;
  float k = 1.0 - ti / 0.16;
  vec2 at = p - vec2(0.12, 0.02);
  vec3 ray[3]; ray[0] = vec3(0.45, 1.9, 0.085); ray[1] = vec3(2.75, 1.25, 0.06); ray[2] = vec3(-1.35, 1.05, 0.055);
  for (int i = 0; i < 3; i++) {
    vec2 dir = vec2(cos(ray[i].x), sin(ray[i].x));
    vec2 d = seg(at, dir * 0.05, dir * ray[i].y * (0.55 + 0.45 * out3(ti / 0.06)));
    float w = ray[i].z * (1.0 - d.y) * k;
    light(WHITE, 2.0 * (1.0 - smoothstep(0.0, w + 0.004, d.x)) * k);
    light(AMBER, 0.45 * exp(-d.x * 18.0) * (1.0 - d.y) * k);
  }
  light(WHITE, 1.8 * exp(-length(at) * 13.0) * k);
}

/** Sparks: needles, pointed at both ends, thrown the way of the blow and falling, each over its own dark stroke. */
void sparks(vec2 p, float ti) {
  if (ti < 0.0) return;
  int count = uReduced > 0.5 ? 7 : 18;
  for (int i = 0; i < 18; i++) {
    if (i >= count) break;
    float k = float(i);
    float life = 0.3 + 0.45 * hash(k + 1.0);
    if (ti > life) continue;
    float a = -0.45 + (hash(k + 2.0) - 0.4) * 2.7;
    vec2 vel = vec2(cos(a), sin(a)) * (3.0 + 4.2 * hash(k + 4.0));
    float t0 = max(ti - 0.075, 0.0);
    vec2 head = vel * ti * (1.0 - ti * 0.9) + vec2(0.0, -3.6) * ti * ti;
    vec2 back = vel * t0 * (1.0 - t0 * 0.9) + vec2(0.0, -3.6) * t0 * t0;
    vec2 d = seg(p, back, head);
    float w = 0.085 * sin(3.14159 * clamp(d.y, 0.04, 0.96)) * (1.0 - 0.7 * ti / life);
    paint(INK, (1.0 - smoothstep(w + 0.008, w + 0.035, d.x)) * 0.6 * (1.0 - ti / life));
    float on = 1.0 - smoothstep(w * 0.55, w + 0.006, d.x);
    paint(mix(AMBER, EMBER, ti / life), on);
    light(WHITE, (1.0 - smoothstep(0.0, w * 0.5 + 0.004, d.x)) * 1.2 * (1.0 - ti / life));
  }
}

/** The ground answers: thin branching cracks on a flattened plane under the target's feet. */
void cracks(vec2 p, float ti) {
  if (ti < 0.0) return;
  float fade = 1.0 - smoothstep(0.3, 0.68, ti);
  vec2 at = (p - vec2(0.15, uGround)) * vec2(1.0, 1.9);
  vec2 from[11], to[11];
  from[0] = vec2(0.0, 0.0);    to[0] = vec2(0.30, 0.22);
  from[1] = vec2(0.30, 0.22);  to[1] = vec2(0.52, 0.04);
  from[2] = vec2(0.52, 0.04);  to[2] = vec2(1.05, 0.30);
  from[3] = vec2(0.52, 0.04);  to[3] = vec2(0.86, -0.32);
  from[4] = vec2(0.0, 0.0);    to[4] = vec2(-0.34, 0.06);
  from[5] = vec2(-0.34, 0.06); to[5] = vec2(-0.46, -0.30);
  from[6] = vec2(-0.46, -0.30); to[6] = vec2(-0.95, -0.38);
  from[7] = vec2(-0.34, 0.06); to[7] = vec2(-0.72, 0.30);
  from[8] = vec2(0.0, 0.0);    to[8] = vec2(0.10, -0.36);
  from[9] = vec2(0.10, -0.36); to[9] = vec2(-0.12, -0.62);
  from[10] = vec2(0.10, -0.36); to[10] = vec2(0.44, -0.58);
  float reach = out3(ti / 0.09) * 1.5;
  float d = 10.0, along = 0.0;
  for (int i = 0; i < 11; i++) {
    vec2 s = seg(at, from[i], to[i]);
    float far = length(mix(from[i], to[i], s.y));
    float w = s.x + max(far - reach, 0.0) + far * 0.028;
    if (w < d) { d = w; along = far; }
  }
  paint(INK, (1.0 - smoothstep(0.055, 0.1, d)) * 0.9 * fade);
  paint(AMBER, (1.0 - smoothstep(0.012, 0.045, d)) * fade * (1.0 - along * 0.55));
  light(WHITE, (1.0 - smoothstep(0.0, 0.022, d)) * 0.9 * (1.0 - smoothstep(0.0, 0.22, ti)));
  light(EMBER, 0.4 * exp(-length(at) * 2.4) * fade);
}

void draw(vec2 p) {
  float ti = uT - 0.1;
  cracks(p, ti);
  guard(p, ti);
  blade(p);
  strike(p, ti);
  sparks(p - vec2(0.12, 0.0), ti);
}
`;

export const BREAK_GUARD: DrawnShape = { id: 'breakGuard', width: 5, height: 5, duration: 0.9, mode: 'flip', body: BODY };
