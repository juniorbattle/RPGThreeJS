import * as THREE from 'three';
import type { FxEngine } from '../FxEngine';

/**
 * Development study, behind `?fxtest=2` only: Break Guard drawn as one effect instead of stacked primitives, following
 * the operator's `effet-vfx` method (hand placed shape, a sharp and a soft edge, matter stretched along the gesture,
 * tearing, then debris, impact and ground). Plane units are world units, the origin is the target's chest and the blow
 * travels toward +x.
 */
export const DRAWN_DURATION = 0.9;
const SIZE = 5;

const FRAGMENT = /* glsl */ `
uniform float uT, uDir, uReduced;
varying vec2 vUv;
const vec3 WHITE = vec3(1.0, 0.97, 0.88);
const vec3 AMBER = vec3(1.0, 0.58, 0.06);
const vec3 EMBER = vec3(0.72, 0.17, 0.02);
const vec3 STEEL = vec3(0.15, 0.20, 0.31);
const vec3 INK = vec3(0.07, 0.045, 0.035);

float hash(float n) { return fract(sin(n * 91.345) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float n = i.x + i.y * 57.0;
  return mix(mix(hash(n), hash(n + 1.0), f.x), mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.6 + noise(p * 2.3 + 7.1) * 0.28 + noise(p * 5.1 + 3.7) * 0.12; }
float out3(float x) { x = clamp(x, 0.0, 1.0); return 1.0 - pow(1.0 - x, 3.0); }
/** Distance to a segment, with how far along it the closest point is. */
vec2 seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); return vec2(length(p - a - d * h), h); }
float triangle(vec2 p, vec2 a, vec2 b, vec2 c) {
  float d = min(min(seg(p, a, b).x, seg(p, b, c).x), seg(p, c, a).x);
  float s1 = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  float s2 = (c.x - b.x) * (p.y - b.y) - (c.y - b.y) * (p.x - b.x);
  float s3 = (a.x - c.x) * (p.y - c.y) - (a.y - c.y) * (p.x - c.x);
  bool inside = (s1 >= 0.0 && s2 >= 0.0 && s3 >= 0.0) || (s1 <= 0.0 && s2 <= 0.0 && s3 <= 0.0);
  return inside ? -d : d;
}

vec3 col = vec3(0.0);
float cover = 0.0;
void paint(vec3 c, float a) { a = clamp(a, 0.0, 1.0); col = c * a + col * (1.0 - a); cover = a + cover * (1.0 - a); }
void light(vec3 c, float k) { col += c * max(k, 0.0); }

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
  float grain = fbm(vec2(u * 3.2 - uT * 5.0 + fbm(vec2(u * 2.0, v * 3.0)) * 1.8, v * 11.0));
  float body = smoothstep(-0.012, 0.012, rim - r) * (1.0 - smoothstep(0.45, 1.0, v + (grain - 0.5) * 1.5));
  float torn = smoothstep(0.0, 0.08, grain - age * (0.55 + v * 0.55 + u * 0.45) + 0.12);
  body *= torn * (1.0 - smoothstep(0.75, 1.0, age));
  vec3 tone = mix(WHITE, AMBER, smoothstep(0.08, 0.30, v + (grain - 0.5) * 0.35));
  tone = mix(tone, EMBER, smoothstep(0.42, 0.68, v + (grain - 0.5) * 0.4));
  paint(INK, 0.55 * (1.0 - smoothstep(0.0, 0.07, r - rim)) * step(rim, r) * torn * (1.0 - age) * smoothstep(0.02, 0.2, u) * (1.0 - u));
  paint(tone, body * 0.95);
  light(tone, body * 0.4 * smoothstep(0.45, 0.8, grain));
  light(WHITE, 1.5 * exp(-abs(r - rim) * 55.0) * (1.0 - u) * (1.0 - smoothstep(0.1, 0.35, age)));
  light(AMBER, 0.30 * exp(-abs(r - rim) * 9.0) * (1.0 - u) * (1.0 - age));
}

/** The guard itself: a heater shield that shows on the hit, cracks, and flies apart in eight hand placed pieces. */
void guard(vec2 p, float ti) {
  if (ti < 0.0 || ti > 0.62) return;
  vec2 rim[8];
  rim[0] = vec2(-0.55, 0.62); rim[1] = vec2(-0.05, 0.72); rim[2] = vec2(0.55, 0.60); rim[3] = vec2(0.60, 0.12);
  rim[4] = vec2(0.38, -0.40); rim[5] = vec2(0.0, -0.78); rim[6] = vec2(-0.40, -0.40); rim[7] = vec2(-0.60, 0.10);
  vec2 h1 = vec2(-0.20, 0.22), h2 = vec2(0.16, -0.16), at = (p - vec2(0.12, 0.0)) / 1.08;
  vec3 piece[10];
  piece[0] = vec3(8, 7, 0); piece[1] = vec3(8, 0, 1); piece[2] = vec3(8, 1, 2); piece[3] = vec3(8, 2, 9); piece[4] = vec3(9, 2, 3);
  piece[5] = vec3(9, 3, 4); piece[6] = vec3(9, 4, 5); piece[7] = vec3(9, 5, 6); piece[8] = vec3(9, 6, 8); piece[9] = vec3(8, 6, 7);
  float fly = max(ti - 0.07, 0.0) * (1.0 - uReduced);
  float flash = 1.0 - smoothstep(0.0, 0.09, ti);
  float gone = 1.0 - smoothstep(0.44, 0.62, ti);
  for (int i = 0; i < 10; i++) {
    ivec3 n = ivec3(piece[i]);
    vec2 a = n.x == 8 ? h1 : h2;
    vec2 b = n.y == 8 ? h1 : n.y == 9 ? h2 : rim[n.y];
    vec2 c = n.z == 8 ? h1 : n.z == 9 ? h2 : rim[n.z];
    vec2 mid = (a + b + c) / 3.0;
    float k = float(i);
    vec2 vel = normalize(mid) * (1.2 + 4.6 * hash(k + 3.0)) + vec2(0.8 + 2.4 * hash(k + 7.0), 1.8 * hash(k + 9.0));
    vec2 pos = mid + vel * fly * (1.0 - 0.55 * fly) + vec2(0.0, -4.2) * fly * fly;
    float spin = (hash(k + 11.0) - 0.5) * 18.0 * fly;
    float co = cos(spin), si = sin(spin);
    vec2 local = mat2(co, si, -si, co) * (at - pos) + mid;
    float shrink = 0.006 + 0.14 * smoothstep(0.2, 0.55, ti) * hash(k + 5.0);
    float d = triangle(local, a, b, c) + shrink * step(0.07, ti);
    float inside = 1.0 - smoothstep(-0.008, 0.008, d);
    paint(INK, (1.0 - smoothstep(0.012, 0.05, abs(d))) * gone);
    float face = clamp(0.5 + (local.y - mid.y) * 1.8 - (local.x - mid.x) * 1.2 + (hash(k + 13.0) - 0.5) * 0.7, 0.0, 1.0);
    paint(mix(STEEL * 0.45, STEEL * 1.5, face), inside * gone);
    light(WHITE, inside * flash * 0.5);
    // one lit edge per piece, gold while the break is hot
    light(AMBER, (1.0 - smoothstep(0.0, 0.03, seg(local, b, c).x)) * 1.1 * (1.0 - smoothstep(0.12, 0.5, ti)));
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

/** Sparks: needles, pointed at both ends, thrown the way of the blow and falling. */
void sparks(vec2 p, float ti) {
  if (ti < 0.0) return;
  int count = uReduced > 0.5 ? 8 : 24;
  for (int i = 0; i < 24; i++) {
    if (i >= count) break;
    float k = float(i);
    float life = 0.28 + 0.45 * hash(k + 1.0);
    if (ti > life) continue;
    float a = -0.55 + (hash(k + 2.0) - 0.4) * 2.6;
    vec2 vel = vec2(cos(a), sin(a)) * (2.0 + 3.4 * hash(k + 4.0));
    float t0 = max(ti - 0.045, 0.0);
    vec2 head = vel * ti * (1.0 - ti) + vec2(0.0, -3.6) * ti * ti;
    vec2 back = vel * t0 * (1.0 - t0) + vec2(0.0, -3.6) * t0 * t0;
    vec2 d = seg(p, back, head);
    float w = 0.075 * sin(3.14159 * clamp(d.y, 0.04, 0.96)) * (1.0 - ti / life);
    float on = 1.0 - smoothstep(w * 0.5, w + 0.006, d.x);
    paint(mix(AMBER, EMBER, ti / life), on);
    light(WHITE, on * 0.9 * (1.0 - ti / life));
  }
}

/** The ground answers: sharp cracks on a flattened plane under the target. */
void cracks(vec2 p, float ti) {
  if (ti < 0.0) return;
  float fade = 1.0 - smoothstep(0.35, 0.75, ti);
  vec2 at = (p - vec2(0.15, -1.08)) * vec2(1.0, 3.2);
  vec2 path[10];
  path[0] = vec2(0.0, 0.0); path[1] = vec2(0.45, 0.16); path[2] = vec2(0.72, -0.12); path[3] = vec2(1.35, 0.1);
  path[4] = vec2(0.0, 0.0); path[5] = vec2(-0.38, -0.2); path[6] = vec2(-0.95, 0.02);
  path[7] = vec2(0.0, 0.0); path[8] = vec2(0.22, -0.55); path[9] = vec2(0.7, -0.78);
  float reach = out3(ti / 0.09) * 1.5;
  float d = 10.0, along = 0.0;
  for (int i = 0; i < 9; i++) {
    if (i == 3 || i == 6) continue;
    vec2 s = seg(at, path[i], path[i + 1]);
    float far = length(mix(path[i], path[i + 1], s.y));
    float w = s.x + max(far - reach, 0.0) + far * 0.018;
    if (w < d) { d = w; along = far; }
  }
  paint(INK, (1.0 - smoothstep(0.07, 0.17, d)) * 0.9 * fade);
  paint(AMBER, (1.0 - smoothstep(0.02, 0.075, d)) * fade * (1.0 - along * 0.45));
  light(WHITE, (1.0 - smoothstep(0.0, 0.03, d)) * 0.8 * (1.0 - smoothstep(0.0, 0.3, ti)));
  light(EMBER, 0.35 * exp(-length(at) * 2.4) * fade);
}

void main() {
  vec2 p = (vUv - 0.5) * ${SIZE.toFixed(1)};
  p.x *= uDir;
  float ti = uT - 0.1;
  cracks(p, ti);
  guard(p, ti);
  blade(p);
  strike(p, ti);
  sparks(p - vec2(0.12, 0.0), ti);
  float edge = 1.0 - smoothstep(0.42, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
  gl_FragColor = vec4(col, cover) * edge;
}
`;

export function drawBreakGuard(engine: FxEngine, chest: THREE.Vector3, source: THREE.Vector3): void {
  const material = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uDir: { value: 1 }, uReduced: { value: engine.reduced ? 1 : 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: FRAGMENT,
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), material);
  mesh.position.copy(chest);
  const from = new THREE.Vector3(), to = new THREE.Vector3();
  let t = 0;
  engine.custom(mesh, (dt, camera) => {
    t += dt;
    mesh.quaternion.copy(camera.quaternion);
    material.uniforms.uT!.value = t;
    material.uniforms.uDir!.value = to.copy(chest).project(camera).x >= from.copy(source).project(camera).x ? 1 : -1;
    return t < DRAWN_DURATION;
  }, () => { mesh.geometry.dispose(); material.dispose(); });
}
