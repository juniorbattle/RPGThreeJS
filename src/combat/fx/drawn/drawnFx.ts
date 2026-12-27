import * as THREE from 'three';
import type { FxEngine } from '../FxEngine';

/**
 * Base of the drawn effects (OD-2026-12-08-A): one shader per shape on one plane in front of the fighters, painted in
 * premultiplied colour (matter and ink hide, light only adds). A shape gives `void draw(vec2 p)`, with `p` in world
 * units from the plane centre.
 */
export interface DrawnShape {
  id: string;
  width: number;
  height: number;
  /** Seconds the plane lives. */
  duration: number;
  /**
   * `upright` faces the camera; `flip` mirrors so +x is the way of the blow; `aimed` turns +x along the line from the
   * caster; `span` stretches from the anchor to a second point (`uLen`).
   */
  mode: 'upright' | 'flip' | 'aimed' | 'span';
  /** Plane centre above the anchor. */
  lift?: number;
  body: string;
}

export interface DrawnPlace {
  at: THREE.Vector3;
  /** World height of the floor under the anchor. */
  ground: number;
  source: THREE.Vector3;
  /** Far end of a `span` shape. */
  toward?: THREE.Vector3;
  /** 1 on the caster's own copy, 0 on the others. */
  main?: number;
  /** Size of the whole drawing, 1 by default. */
  scale?: number;
}

const PRELUDE = /* glsl */ `
uniform float uT, uDir, uReduced, uGround, uLen, uSeed, uMain;
uniform vec2 uSize;
varying vec2 vUv;
const vec3 WHITE = vec3(1.0, 0.97, 0.88);
const vec3 AMBER = vec3(1.0, 0.58, 0.06);
const vec3 EMBER = vec3(0.72, 0.17, 0.02);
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
`;

const MAIN = /* glsl */ `
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  p.x *= uDir;
  draw(p);
  vec2 border = min(vUv, 1.0 - vUv) * uSize;
  gl_FragColor = vec4(col, cover) * smoothstep(0.0, 0.4, min(border.x, border.y));
}
`;

function material(shape: DrawnShape): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 99 }, uDir: { value: 1 }, uReduced: { value: 0 }, uGround: { value: -1.1 }, uLen: { value: 1 },
      uSeed: { value: 0 }, uMain: { value: 0 }, uSize: { value: new THREE.Vector2(shape.width, shape.height) },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `${PRELUDE}${shape.body}${MAIN}`,
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
}

/** One material per engine and shape stays alive, so its compiled program is kept between two uses. */
const kept = new WeakMap<FxEngine, Map<string, THREE.ShaderMaterial>>();
/** Shapes whose program is still compiling: drawing one now would freeze the page until it is done. */
const compiling = new WeakMap<FxEngine, Set<string>>();

/** Compiles the programs of an object without blocking the page, and resolves once they are ready. */
export type DrawnCompile = (object: THREE.Object3D) => Promise<unknown>;

/**
 * Compiles these shapes together, then draws each once, empty, so that no skill waits for its shader on its first use.
 * Some take several seconds on a browser that has never seen them: the fight does not wait for them, and a skill used
 * before its shape is ready plays without it rather than freezing the page. A shape already prepared is skipped.
 */
export async function warmDrawnShapes(engine: FxEngine, shapes: readonly DrawnShape[], compile: DrawnCompile): Promise<void> {
  const materials = kept.get(engine) ?? new Map<string, THREE.ShaderMaterial>();
  kept.set(engine, materials);
  const waiting = compiling.get(engine) ?? new Set<string>();
  compiling.set(engine, waiting);
  const added: { id: string; mesh: THREE.Mesh }[] = [];
  const group = new THREE.Group();
  for (const shape of shapes) {
    if (materials.has(shape.id)) continue;
    const warm = material(shape);
    materials.set(shape.id, warm);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), warm);
    mesh.frustumCulled = false;
    added.push({ id: shape.id, mesh });
    waiting.add(shape.id);
    group.add(mesh);
  }
  if (!added.length) return;
  try { await compile(group); } finally { for (const { id } of added) waiting.delete(id); }
  for (const { mesh } of added) {
    let frames = 0;
    engine.custom(mesh, () => ++frames < 3, () => mesh.geometry.dispose());
  }
}

let plays = 0;

export function playDrawnShape(engine: FxEngine, shape: DrawnShape, place: DrawnPlace): void {
  if (compiling.get(engine)?.has(shape.id)) return;
  const drawn = kept.get(engine)?.get(shape.id)?.clone() ?? material(shape);
  const span = shape.mode === 'span' && place.toward ? place.toward.clone() : null;
  const length = span ? span.distanceTo(place.at) : 0;
  const width = span ? length + shape.width : shape.width;
  const scale = place.scale ?? 1;
  const centre = span ? place.at.clone().lerp(span, 0.5) : place.at.clone().add(new THREE.Vector3(0, (shape.lift ?? 0) * scale, 0));
  drawn.uniforms.uT!.value = 0;
  drawn.uniforms.uReduced!.value = engine.reduced ? 1 : 0;
  drawn.uniforms.uGround!.value = Math.max(-shape.height * 0.46, (place.ground - centre.y) / scale);
  drawn.uniforms.uLen!.value = length;
  drawn.uniforms.uSeed!.value = (plays++ % 17) * 1.37;
  drawn.uniforms.uMain!.value = place.main ?? 0;
  (drawn.uniforms.uSize!.value as THREE.Vector2).set(width, shape.height);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, shape.height), drawn);
  mesh.position.copy(centre);
  mesh.scale.setScalar(scale);
  const from = new THREE.Vector3(), to = new THREE.Vector3();
  const tail = shape.mode === 'span' ? place.at : place.source;
  const head = span ?? place.at;
  let t = 0;
  engine.custom(mesh, (dt, camera) => {
    t += dt;
    mesh.quaternion.copy(camera.quaternion);
    drawn.uniforms.uT!.value = t;
    if (shape.mode !== 'upright') {
      from.copy(tail);
      to.copy(head);
      // a line from the caster's feet to a chest would tilt every aimed shape
      if (shape.mode === 'aimed') from.y = to.y;
      from.project(camera);
      to.project(camera);
      if (shape.mode === 'flip') drawn.uniforms.uDir!.value = to.x >= from.x ? 1 : -1;
      else mesh.rotateZ(Math.atan2(to.y - from.y, (to.x - from.x) * ((camera as THREE.PerspectiveCamera).aspect || 1)));
    }
    return t < shape.duration;
  }, () => { mesh.geometry.dispose(); drawn.dispose(); });
}
