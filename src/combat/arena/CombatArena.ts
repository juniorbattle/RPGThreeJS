import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeNoise, PixelCanvas, seeded, sharpenTexels } from './pixelArt';
import { arenaBandProps, arenaClutterProps, arenaThemeFor, type ArenaTheme } from './arenaThemes';
import { cobbleApronTexture, flagApronTexture, groundTexture, tileSideTexture, tileTopTexture, trampledGroundTexture } from './arenaTextures';
import { ARENA_GROUND_Y, buildProp, type PropContext } from './arenaProps';
import {
  drawCloudBank, drawDryTuft, drawDuneLine, drawFern, drawGrass, drawRidgeLine, drawRubble, drawSandTuft, drawSnowTuft, drawTreeLine, DECOR_TEXELS_PER_UNIT, type DecorSprite,
} from './arenaSprites';
import {
  drawArenaPlate, drawBreachPlate, drawCavePlate, drawCityPlate, drawCloudsPlate, drawCourtPlate, drawDunesPlate, drawLairPlate, drawNavePlate, drawPeaksPlate,
  drawSanctuaryPlate,
} from './arenaFarPlates';
import platesJson from '../../render/generated/combatArenaPlates.json';

interface GeneratedPlate { file: string; aspect: number; width: number; z: number; bottomY: number }
/** Locally generated arena layers (tools/openai-art); empty until the art mission runs. */
const GENERATED_PLATES = (platesJson as { plates: Record<string, { mid?: GeneratedPlate }> }).plates;

export interface CombatArenaOptions {
  sceneId: string;
  columns: number;
  rows: number;
  tile: number;
  reducedGraphics?: boolean;
  /** Maximum dynamic point lights kept from the prop requests. */
  maxLights?: number;
}

export interface ArenaLightTargets {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  fill: THREE.DirectionalLight;
}

const TILE_VARIANTS = 6;

const ATMOS_VERTEX = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const ATMOS_NOISE = `
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }`;

/** Light shaft: soft-edged additive band in pixel cells, dust streaks and a slow breath. */
function createShaftMaterial(color: string, opacity: number, seed: number, pixels: THREE.Vector2): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uOpacity: { value: opacity }, uColor: { value: new THREE.Color(color) }, uPixels: { value: pixels } },
    vertexShader: ATMOS_VERTEX,
    fragmentShader: `uniform float uTime, uSeed, uOpacity; uniform vec3 uColor; uniform vec2 uPixels; varying vec2 vUv; ${ATMOS_NOISE}
    void main(){
      vec2 cell = floor(vUv * uPixels); vec2 uv = (cell + 0.5) / uPixels;
      float across = 1.0 - abs(uv.x - 0.5) * 2.0;
      float body = smoothstep(0.0, 0.7, across);
      float ends = smoothstep(0.0, 0.3, uv.y) * smoothstep(1.0, 0.62, uv.y);
      float dust = 0.72 + 0.28 * vnoise(vec2(uv.x * 9.0 + uSeed, uv.y * 3.0 - uTime * 0.12));
      float breath = 0.82 + 0.18 * sin(uTime * 0.37 + uSeed * 2.1);
      float a = body * ends * dust * breath * uOpacity;
      if (a < 0.004) discard;
      gl_FragColor = vec4(uColor * a, 1.0);
    }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    side: THREE.DoubleSide,
  });
}

/** Low mist in pixel cells: scrolling value noise, densest at the ground, with a rolling top edge. */
function createMistMaterial(color: string, opacity: number, seed: number, pixels: THREE.Vector2): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uOpacity: { value: opacity }, uColor: { value: new THREE.Color(color) }, uPixels: { value: pixels } },
    vertexShader: ATMOS_VERTEX,
    fragmentShader: `uniform float uTime, uSeed, uOpacity; uniform vec3 uColor; uniform vec2 uPixels; varying vec2 vUv; ${ATMOS_NOISE}
    void main(){
      vec2 cell = floor(vUv * uPixels); vec2 uv = (cell + 0.5) / uPixels;
      float t = uTime * 0.035;
      float n = vnoise(vec2(uv.x * 7.0 + t + uSeed, uv.y * 3.4)) * 0.62 + vnoise(vec2(uv.x * 17.0 - t * 1.7, uv.y * 6.0 + uSeed)) * 0.38;
      // a rolling top edge: banks of mist, never a ruled line
      float top = 0.45 + 0.55 * vnoise(vec2(uv.x * 5.0 + uSeed - t * 0.6, 0.5));
      float rise = smoothstep(top, 0.0, uv.y) * smoothstep(0.0, 0.06, uv.y);
      float sides = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);
      float a = clamp((n * 1.3 - 0.2) * rise * sides * uOpacity, 0.0, 0.62);
      if (a < 0.01) discard;
      gl_FragColor = vec4(uColor * (0.92 + n * 0.16), a);
    }`,
    transparent: true,
    depthWrite: false,
    fog: false,
  });
}
/**
 * The arena is built in slices: after about 12 ms of work the build hands the main thread back, so the curtain over it keeps
 * painting and answering instead of freezing for the whole build (the combat document shares the page's thread). A fast build
 * never yields, so the result is the same objects in the same order. Presentation only.
 */
const SLICE_MS = 12;
function handBackMainThread(): Promise<void> {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (scheduler?.yield) return scheduler.yield();
  if (typeof MessageChannel === 'function') {
    return new Promise((resolve) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => { channel.port1.close(); resolve(); };
      channel.port2.postMessage(0);
    });
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

const _camWorld = new THREE.Vector3();
const _objWorld = new THREE.Vector3();
const _parentQuat = new THREE.Quaternion();
const _euler = new THREE.Euler();

/**
 * Procedural HD-2D combat arena: a raised 8×4 slab platform whose joints are
 * the tactical grid, a pixel-textured ground, 3D architecture, pixel-art
 * vegetation billboards, flickering fire light and a painted far plate.
 * Gameplay is untouched: every tile top stays at y = 0.
 */
export class CombatArena {
  readonly root = new THREE.Group();
  readonly theme: ArenaTheme;
  private readonly ctx: PropContext;
  private readonly lights: Array<{ light: THREE.PointLight; base: number; flicker: number; phase: number }> = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private farPlate: THREE.Mesh | null = null;
  private mergedMeshes = 0;
  private lightTargets: ArenaLightTargets | null = null;
  private baseIntensity = { hemi: 1, sun: 1, fill: 1 };
  private dim = { value: 1, from: 1, to: 1, t: 0, duration: 0 };
  private readonly atmosphere: Array<{ material: THREE.ShaderMaterial; base: number }> = [];

  constructor(private readonly options: CombatArenaOptions) {
    this.theme = arenaThemeFor(options.sceneId);
    this.root.name = `CombatArena:${this.theme.id}`;
    const reduced = Boolean(options.reducedGraphics);
    this.ctx = {
      palette: this.theme.palette,
      reduced,
      textures: new Map(),
      materials: new Map(),
      billboards: [],
      animated: [],
      lights: [],
      sprites: new Map(),
      shadows: true,
      contacts: [],
      weeds: [],
      snow: Boolean(this.theme.snow),
      emblem: this.theme.emblem ?? 'lion',
      rock: this.theme.rock ?? 'granite',
      interior: Boolean(this.theme.interior),
      unlitLamps: Boolean(this.theme.unlitLamps),
      crowd: Boolean(this.theme.crowd),
    };
  }

  get platformSize(): { width: number; depth: number } {
    return { width: this.options.columns * this.options.tile, depth: this.options.rows * this.options.tile };
  }

  private sliceStart = 0;

  /** Hands the main thread back when the current slice has run past its budget. */
  private async nextSlice(): Promise<void> {
    if (performance.now() - this.sliceStart < SLICE_MS) return;
    await handBackMainThread();
    this.sliceStart = performance.now();
  }

  async build(): Promise<void> {
    this.sliceStart = performance.now();
    this.buildPlatform();
    await this.nextSlice();
    this.buildGround();
    await this.nextSlice();
    this.buildTrampledApron();
    await this.nextSlice();
    this.buildEdgeVegetation();
    await this.nextSlice();
    const bandRng = seeded(5150 + this.theme.id.length * 13);
    const midPlate = GENERATED_PLATES[this.theme.id]?.mid;
    // A generated mid-ground frieze replaces the procedural band.
    const band = this.ctx.reduced || midPlate ? [] : arenaBandProps(this.theme, bandRng);
    const clutter = this.ctx.reduced ? [] : arenaClutterProps(this.theme, seeded(6262 + this.theme.id.length * 7));
    for (const prop of [...this.theme.props, ...band, ...clutter]) {
      if (this.ctx.reduced && (prop.kind === 'grass' || prop.kind === 'fern' || prop.kind === 'smoke' || prop.kind === 'dry_tuft')) continue;
      const object = buildProp(this.ctx, prop);
      if (object) this.root.add(object);
      await this.nextSlice();
    }
    this.root.updateMatrixWorld(true);
    this.buildLights();
    this.mergeStaticDecor();
    await this.nextSlice();
    this.buildContactShadows();
    await this.nextSlice();
    this.buildWeeds();
    await this.nextSlice();
    this.buildTreeLines();
    await this.nextSlice();
    this.buildAtmosphere();
    await this.nextSlice();
    await this.buildFarPlate();
    if (midPlate) await this.buildMidPlate(midPlate);
    this.root.traverse((object) => {
      const material = (object as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const entry of Array.isArray(material) ? material : material ? [material] : []) sharpenTexels(entry);
    });
  }

  private async buildMidPlate(plate: GeneratedPlate): Promise<void> {
    if (typeof window === 'undefined' || /happy-?dom/i.test(window.navigator?.userAgent ?? '')) return;
    try {
      const texture = await new THREE.TextureLoader().loadAsync(plate.file);
      texture.colorSpace = THREE.SRGBColorSpace;
      this.ctx.textures.set('mid-plate', texture);
      const height = plate.width * plate.aspect;
      const geometry = new THREE.PlaneGeometry(plate.width, height);
      this.geometries.push(geometry);
      const material = new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, transparent: false, fog: true, color: '#e6e6e6' });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, plate.bottomY + height / 2, plate.z);
      mesh.raycast = () => {};
      mesh.name = 'arena-mid-plate';
      this.root.add(mesh);
    } catch (error) {
      console.warn('Plan intermédiaire indisponible', plate.file, error);
    }
  }

  /**
   * Draw-call budget: every static decor mesh (not a billboard, not
   * vertex-animated, not a shader effect) is baked into one geometry per
   * material. Columns, walls, houses, fences… collapse from hundreds of
   * meshes to a few dozen draws (shadow pass included).
   */
  private mergeStaticDecor(): void {
    const billboards = new Set<THREE.Object3D>(this.ctx.billboards);
    const underBillboard = (object: THREE.Object3D | null): boolean => {
      for (let o = object; o; o = o.parent) if (billboards.has(o)) return true;
      return false;
    };
    const rootInverse = this.root.matrixWorld.clone().invert();
    const buckets = new Map<string, { material: THREE.Material; cast: boolean; receive: boolean; order: number; meshes: THREE.Mesh[] }>();
    this.root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh || Array.isArray(mesh.material)) return;
      if (mesh.userData.dynamic || mesh.customDepthMaterial || underBillboard(mesh)) return;
      if ((mesh.material as THREE.ShaderMaterial).isShaderMaterial) return;
      if (!mesh.geometry.attributes.normal || !mesh.geometry.attributes.uv) return;
      const material = mesh.material as THREE.Material;
      const key = `${material.uuid}|${mesh.castShadow}|${mesh.receiveShadow}|${mesh.renderOrder}`;
      let bucket = buckets.get(key);
      if (!bucket) { bucket = { material, cast: mesh.castShadow, receive: mesh.receiveShadow, order: mesh.renderOrder, meshes: [] }; buckets.set(key, bucket); }
      bucket.meshes.push(mesh);
    });
    let merged = 0;
    for (const bucket of buckets.values()) {
      if (bucket.meshes.length < 2) continue;
      const geometries = bucket.meshes.map((mesh) => {
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
        g.clearGroups();
        g.applyMatrix4(rootInverse.clone().multiply(mesh.matrixWorld));
        return g;
      });
      const geometry = mergeGeometries(geometries, false);
      for (const g of geometries) g.dispose();
      if (!geometry) continue;
      this.geometries.push(geometry);
      const bake = new THREE.Mesh(geometry, bucket.material);
      bake.castShadow = bucket.cast;
      bake.receiveShadow = bucket.receive;
      bake.renderOrder = bucket.order;
      bake.raycast = () => {};
      bake.name = 'arena-static-decor';
      this.root.add(bake);
      for (const mesh of bucket.meshes) {
        mesh.removeFromParent();
        mesh.geometry.dispose();
      }
      merged += bucket.meshes.length;
    }
    this.mergedMeshes = merged;
  }

  // ------------------------------------------------------------ platform

  private buildPlatform(): void {
    const { columns, rows, tile } = this.options;
    const { width, depth } = this.platformSize;
    const pal = this.theme.palette;
    const sideTexture = tileSideTexture(this.theme.tile, pal).toTexture({ repeat: true });
    this.ctx.textures.set('tile-side', sideTexture);

    // Grout bed: the dark joints between slabs read as the tactical grid.
    const bedGeo = new THREE.BoxGeometry(width + 0.08, 0.5, depth + 0.08);
    this.geometries.push(bedGeo);
    const bedMat = new THREE.MeshStandardMaterial({ color: pal.stoneDark[0], roughness: 1 });
    const bed = new THREE.Mesh(bedGeo, bedMat);
    bed.position.y = -0.25 - 0.045;
    bed.receiveShadow = true;
    bed.raycast = () => {};
    bed.name = 'arena-grout-bed';
    this.root.add(bed);

    const slabGeo = new THREE.BoxGeometry(tile * 0.955, 0.07, tile * 0.955);
    this.geometries.push(slabGeo);
    const rng = seeded(4242 + this.theme.id.length * 97);
    const buckets: Array<Array<[number, number, number]>> = Array.from({ length: TILE_VARIANTS }, () => []);
    for (let gx = 0; gx < columns; gx++) for (let gz = 0; gz < rows; gz++) {
      const variant = Math.floor(rng() * TILE_VARIANTS);
      buckets[variant]?.push([gx, gz, (rng() - 0.5) * 0.012]);
    }
    const dummy = new THREE.Object3D();
    buckets.forEach((cells, variant) => {
      if (!cells.length) return;
      const top = tileTopTexture(this.theme.tile, pal, 900 + variant * 31 + this.theme.id.length).toTexture();
      this.ctx.textures.set(`tile-top-${variant}`, top);
      const topMat = new THREE.MeshStandardMaterial({ map: top, roughness: this.theme.tile === 'sanctum_marble' ? 0.62 : 0.94, metalness: 0 });
      const sideMat = new THREE.MeshStandardMaterial({ map: sideTexture, roughness: 0.95 });
      const instanced = new THREE.InstancedMesh(slabGeo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat], cells.length);
      cells.forEach(([gx, gz, lift], i) => {
        dummy.position.set((gx - (columns - 1) / 2) * tile, -0.035 + lift, (gz - (rows - 1) / 2) * tile);
        dummy.rotation.set(0, (Math.floor(rng() * 4) * Math.PI) / 2, 0);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
      });
      instanced.instanceMatrix.needsUpdate = true;
      instanced.receiveShadow = true;
      instanced.raycast = () => {};
      instanced.name = `arena-tiles-${variant}`;
      this.root.add(instanced);
    });

    // Curb: a ring of dressed stones framing the field of battle.
    const curbMat = new THREE.MeshStandardMaterial({ map: sideTexture, color: '#d8d2c6', roughness: 0.95 });
    const curbH = 0.22, curbW = 0.26;
    const curbs: Array<[number, number, number, number]> = [
      [0, -(depth / 2 + curbW / 2 + 0.02), width + curbW * 2 + 0.04, curbW],
      [0, depth / 2 + curbW / 2 + 0.02, width + curbW * 2 + 0.04, curbW],
      [-(width / 2 + curbW / 2 + 0.02), 0, curbW, depth],
      [width / 2 + curbW / 2 + 0.02, 0, curbW, depth],
    ];
    for (const [x, z, w, d] of curbs) {
      const geo = new THREE.BoxGeometry(w, curbH, d);
      this.geometries.push(geo);
      const curb = new THREE.Mesh(geo, curbMat);
      curb.position.set(x, -0.1 + curbH / 2 - 0.06, z);
      curb.castShadow = true;
      curb.receiveShadow = true;
      curb.raycast = () => {};
      this.root.add(curb);
    }
  }

  // ------------------------------------------------------------ ground

  private buildGround(): void {
    const texture = groundTexture(this.theme.ground, this.theme.palette, 11 + this.theme.id.length).toTexture({ repeat: true });
    this.ctx.textures.set('ground', texture);
    const width = 96, depth = 74;
    texture.repeat.set(width / 4, depth / 4);
    const geometry = new THREE.PlaneGeometry(width, depth, 64, 48);
    this.geometries.push(geometry);
    // Large-scale light/shade so the repeating texel pattern never reads as a carpet:
    // soft noise patches, a darker band hugging the platform and a falloff toward the fog.
    const rng = seeded(311 + this.theme.id.length);
    const noise = makeNoise(rng, 8);
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const { width: pw, depth: pd } = this.platformSize;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = -pos.getY(i) - 16;
      let k = 0.78 + (noise(x / 9 + 4, z / 9 + 4) - 0.5) * 0.5;
      const dx = Math.max(0, Math.abs(x) - pw / 2), dz = Math.max(0, Math.abs(z) - pd / 2);
      const edge = Math.hypot(dx, dz);
      if (edge < 1.4) k *= 0.72 + edge * 0.2;
      k *= 1 - Math.min(0.25, Math.max(0, -z - 6) * 0.012);
      colors[i * 3] = colors[i * 3 + 1] = colors[i * 3 + 2] = Math.max(0.35, Math.min(1.15, k));
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 1, vertexColors: true });
    const ground = new THREE.Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.16, -16);
    ground.receiveShadow = true;
    ground.raycast = () => {};
    ground.name = 'arena-ground';
    this.root.add(ground);
  }

  /**
   * Soft contact shadows under every prop, baked into one mesh (one draw
   * call): the decor sits on the ground instead of hovering over it.
   */
  private buildContactShadows(): void {
    const contacts = this.ctx.contacts;
    if (!contacts.length) return;
    const blob = new PixelCanvas(32, 32);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 15.5, y - 15.5) / 15.5;
      blob.set(x, y, [0, 0, 0], Math.round(255 * Math.pow(Math.max(0, 1 - d), 1.4)));
    }
    const texture = blob.toTexture({ linear: true });
    this.ctx.textures.set('contact-shadow', texture);
    const positions: number[] = [], uvs: number[] = [], colors: number[] = [], normals: number[] = [], index: number[] = [];
    contacts.forEach((c, i) => {
      const y = ARENA_GROUND_Y + 0.012;
      positions.push(c.x - c.rx, y, c.z - c.rz, c.x + c.rx, y, c.z - c.rz, c.x + c.rx, y, c.z + c.rz, c.x - c.rx, y, c.z + c.rz);
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      for (let k = 0; k < 4; k++) { colors.push(0, 0, 0, c.strength); normals.push(0, 1, 0); }
      index.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
    geometry.setIndex(index);
    this.geometries.push(geometry);
    const material = new THREE.MeshBasicMaterial({ map: texture, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 1;
    mesh.raycast = () => {};
    mesh.name = 'arena-contact-shadows';
    this.root.add(mesh);
  }

  /**
   * Weed tufts at the foot of walls, houses and masonry, baked into one
   * static mesh (the tactical camera turns at most ±0.24 rad, so fixed quads
   * facing it read like billboards at the cost of a single draw call).
   */
  private buildWeeds(): void {
    const weeds = this.ctx.weeds;
    if (!weeds.length) return;
    const pal = this.theme.palette;
    const fringe = this.theme.fringe ?? 'vegetation';
    // what grows (or lies) at the foot of the masonry: grass, dry grass and snow, snow, or rubble underground
    const sprites: DecorSprite[] = fringe === 'alpine' ? [drawGrass(pal, 1), drawSnowTuft(pal, 3)]
      : fringe === 'snow' ? [drawSnowTuft(pal, 1), drawSnowTuft(pal, 3)]
        : fringe === 'rubble' ? [drawRubble(pal, 1), drawRubble(pal, 3)]
          : fringe === 'sand' ? [drawDryTuft(pal, 1), drawSandTuft(pal, 3)] // the desert: dry tufts and banked sand, no flower
            : [drawGrass(pal, 1), drawGrass(pal, 3)]; // vegetation, and the dry grass of Kaelen's esplanade
    const atlasW = sprites.reduce((w, sp) => w + sp.canvas.width, 0), atlasH = Math.max(...sprites.map((sp) => sp.canvas.height));
    const atlas = new PixelCanvas(atlasW, atlasH);
    const frames: Array<{ u0: number; u1: number; v1: number; w: number; h: number; ax: number }> = [];
    let ox = 0;
    for (const sp of sprites) {
      for (let y = 0; y < sp.canvas.height; y++) for (let x = 0; x < sp.canvas.width; x++) {
        const [r, g, b, a] = sp.canvas.get(x, y);
        if (a) atlas.set(ox + x, atlasH - sp.canvas.height + y, [r, g, b], a);
      }
      frames.push({ u0: ox / atlasW, u1: (ox + sp.canvas.width) / atlasW, v1: sp.canvas.height / atlasH, w: sp.canvas.width / DECOR_TEXELS_PER_UNIT, h: sp.canvas.height / DECOR_TEXELS_PER_UNIT, ax: sp.anchor[0] / sp.canvas.width });
      ox += sp.canvas.width;
    }
    const texture = atlas.toTexture();
    this.ctx.textures.set('weed-atlas', texture);
    const positions: number[] = [], uvs: number[] = [], normals: number[] = [], index: number[] = [];
    weeds.forEach((wd, i) => {
      const f = frames[wd.v % frames.length]!;
      const w = f.w * wd.s, h = f.h * wd.s, x0 = wd.x - w * f.ax, y0 = ARENA_GROUND_Y - 0.03;
      positions.push(x0, y0, wd.z, x0 + w, y0, wd.z, x0 + w, y0 + h, wd.z, x0, y0 + h, wd.z);
      uvs.push(f.u0, 0, f.u1, 0, f.u1, f.v1, f.u0, f.v1);
      for (let k = 0; k < 4; k++) normals.push(0, 0.4, 0.92);
      index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setIndex(index);
    this.geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map: texture, alphaTest: 0.5, side: THREE.DoubleSide }));
    mesh.raycast = () => {};
    mesh.name = 'arena-weeds';
    this.root.add(mesh);
  }

  /**
   * Distant tree lines between the mid-ground band and the far plate: two
   * fogged silhouettes that close the horizon (the ground never shows as an
   * endless lawn behind the forest).
   */
  private buildTreeLines(): void {
    if (this.ctx.reduced) return;
    if (this.theme.horizon === 'none') return; // walls close the view: the Phoenix's nave, the Scorpion's court
    if (this.theme.horizon === 'clouds') { this.buildCloudBanks(); return; }
    if (this.theme.horizon === 'dunes') { this.buildDuneLines(); return; }
    if (this.theme.snow || this.theme.interior) { this.buildRidgeLines(); return; }
    const conifer = this.theme.id !== 'forest_route';
    const rows: Array<{ z: number; width: number; height: number; seed: number; shade: string }> = [
      { z: -25, width: 74, height: 9, seed: 3, shade: '#b8c0c4' },
      { z: -21.5, width: 66, height: 7, seed: 7, shade: '#d8dcd6' },
    ];
    for (const row of rows) {
      const sprite = drawTreeLine(this.theme.palette, row.seed + this.theme.id.length, conifer, 720, 96);
      const texture = sprite.canvas.toTexture();
      this.ctx.textures.set(`tree-line-${row.seed}`, texture);
      const geometry = new THREE.PlaneGeometry(row.width, row.height);
      this.geometries.push(geometry);
      const material = new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, fog: true, color: row.shade });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, -0.2 + row.height / 2, row.z);
      mesh.raycast = () => {};
      mesh.name = 'arena-tree-line';
      this.root.add(mesh);
    }
  }

  /**
   * The Bear's horizon in place of the tree lines: two fogged granite ridges, snow on their crests outdoors; underground
   * the same heaps of rock fall into the dark in front of the back wall.
   */
  private buildRidgeLines(): void {
    const rows: Array<{ z: number; width: number; height: number; seed: number; shade: string }> = [
      { z: -25, width: 74, height: 9, seed: 3, shade: '#b8c0c4' },
      { z: -21.5, width: 66, height: 7, seed: 7, shade: '#d8dcd6' },
    ];
    for (const row of rows) {
      const sprite = drawRidgeLine(this.theme.palette, row.seed + this.theme.id.length, Boolean(this.theme.snow), 720, 96);
      const texture = sprite.canvas.toTexture();
      this.ctx.textures.set(`ridge-line-${row.seed}`, texture);
      const geometry = new THREE.PlaneGeometry(row.width, row.height);
      this.geometries.push(geometry);
      const material = new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, fog: true, color: row.shade });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, -0.2 + row.height / 2, row.z);
      mesh.raycast = () => {};
      mesh.name = 'arena-ridge-line';
      this.root.add(mesh);
    }
  }

  /**
   * The Dragon's horizon in place of the tree lines: two banks of the sea of clouds the terraces look over, fogged
   * into the arena's light (rose at dusk on the summits).
   */
  private buildCloudBanks(): void {
    const rows: Array<{ z: number; width: number; height: number; seed: number; shade: string }> = [
      { z: -25, width: 74, height: 7, seed: 3, shade: '#e4e8ee' },
      { z: -21.5, width: 66, height: 5, seed: 7, shade: '#f4f6f8' },
    ];
    for (const row of rows) {
      const sprite = drawCloudBank(this.theme.palette, row.seed + this.theme.id.length, 720, 96);
      const texture = sprite.canvas.toTexture();
      this.ctx.textures.set(`cloud-bank-${row.seed}`, texture);
      const geometry = new THREE.PlaneGeometry(row.width, row.height);
      this.geometries.push(geometry);
      const material = new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, fog: true, color: row.shade });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, -0.2 + row.height / 2, row.z);
      mesh.raycast = () => {};
      mesh.name = 'arena-cloud-bank';
      this.root.add(mesh);
    }
  }

  /** The desert's horizon in place of the tree lines: two rows of dune crests, fogged into the heat haze or the dusk. */
  private buildDuneLines(): void {
    const rows: Array<{ z: number; width: number; height: number; seed: number; shade: string }> = [
      { z: -25, width: 74, height: 6, seed: 3, shade: '#e2dccf' },
      { z: -21.5, width: 66, height: 4.5, seed: 7, shade: '#f2ede4' },
    ];
    for (const row of rows) {
      const sprite = drawDuneLine(this.theme.palette, row.seed + this.theme.id.length, 720, 96);
      const texture = sprite.canvas.toTexture();
      this.ctx.textures.set(`dune-line-${row.seed}`, texture);
      const geometry = new THREE.PlaneGeometry(row.width, row.height);
      this.geometries.push(geometry);
      const material = new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, fog: true, color: row.shade });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, -0.2 + row.height / 2, row.z);
      mesh.raycast = () => {};
      mesh.name = 'arena-dune-line';
      this.root.add(mesh);
    }
  }

  /**
   * Light shafts and low mist, both pixel-banded shaders: the forest gets sun
   * through the canopy, the sanctum moonlight between the arches, the village
   * a drifting pall of smoke. Dimmed with the rig during the spotlight.
   */
  private buildAtmosphere(): void {
    if (this.ctx.reduced) return;
    const shafts = this.theme.shafts;
    shafts?.items.forEach(([x, z, width, height, tilt], i) => {
      const material = createShaftMaterial(shafts.color, shafts.opacity, i * 1.7 + 0.4, new THREE.Vector2(Math.round(width * 20), Math.round(height * 20)));
      const geometry = new THREE.PlaneGeometry(width, height);
      geometry.translate(0, height / 2, 0);
      this.geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, -0.3, z);
      mesh.rotation.z = tilt;
      mesh.renderOrder = 3;
      mesh.raycast = () => {};
      mesh.name = 'arena-light-shaft';
      this.root.add(mesh);
      this.atmosphere.push({ material, base: shafts.opacity });
    });
    const mist = this.theme.mist;
    mist?.layers.forEach(([z, height, width], i) => {
      const material = createMistMaterial(mist.color, mist.opacity, i * 3.1 + 1.3, new THREE.Vector2(Math.round(width * 20), Math.round(height * 20)));
      const geometry = new THREE.PlaneGeometry(width, height);
      geometry.translate(0, height / 2, 0);
      this.geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, -0.18, z);
      mesh.renderOrder = 2;
      mesh.raycast = () => {};
      mesh.name = 'arena-mist';
      this.root.add(mesh);
      this.atmosphere.push({ material, base: mist.opacity });
    });
  }

  /** Worn earth around the platform and a path toward the back; a cobbled square in the village; granite flags on a terrace. */
  private buildTrampledApron(): void {
    const village = this.theme.ground === 'village_mud';
    const canvas = this.theme.apron === 'flagstone' ? flagApronTexture(this.theme.palette, 1301)
      : village || this.theme.apron === 'cobbles' ? cobbleApronTexture(this.theme.palette, 1301) : trampledGroundTexture(this.theme.palette, 1201 + this.theme.id.length);
    const texture = canvas.toTexture();
    this.ctx.textures.set('apron', texture);
    const { width, depth } = this.platformSize;
    const w = width + 7.5, d = depth + 9;
    const geometry = new THREE.PlaneGeometry(w, d);
    this.geometries.push(geometry);
    const material = new THREE.MeshStandardMaterial({ map: texture, alphaTest: 0.5, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const apron = new THREE.Mesh(geometry, material);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, -0.14, -1.1);
    apron.receiveShadow = true;
    apron.raycast = () => {};
    apron.name = 'arena-apron';
    this.root.add(apron);
  }

  /** Grass and ferns hugging the curb so the platform grows out of the ground. */
  private buildEdgeVegetation(): void {
    if (this.ctx.reduced) return;
    if ((this.theme.fringe ?? 'vegetation') !== 'vegetation') { this.buildEdgeFringe(); return; }
    const { width, depth } = this.platformSize;
    const rng = seeded(77 + this.theme.id.length);
    const grassKey = 'edge-grass';
    const grass = drawGrass(this.theme.palette, 2);
    const fern = drawFern(this.theme.palette, 1);
    const grassTex = grass.canvas.toTexture();
    const fernTex = fern.canvas.toTexture();
    this.ctx.textures.set(grassKey, grassTex);
    this.ctx.textures.set('edge-fern', fernTex);
    const make = (sprite: typeof grass, texture: THREE.Texture, scale: number) => {
      const w = sprite.canvas.width / DECOR_TEXELS_PER_UNIT * scale, h = sprite.canvas.height / DECOR_TEXELS_PER_UNIT * scale;
      const geo = new THREE.PlaneGeometry(w, h);
      geo.translate(0, h / 2 - (sprite.canvas.height - sprite.anchor[1]) / DECOR_TEXELS_PER_UNIT * scale, 0);
      this.geometries.push(geo);
      const mat = new THREE.MeshLambertMaterial({ map: texture, alphaTest: 0.5, side: THREE.DoubleSide });
      const m = new THREE.Mesh(geo, mat);
      m.raycast = () => {};
      this.ctx.billboards.push(m);
      return m;
    };
    const count = 34;
    for (let i = 0; i < count; i++) {
      const edge = Math.floor(rng() * 4);
      const t = rng() - 0.5;
      const out = 0.3 + rng() * 0.6;
      let x = 0, z = 0;
      if (edge === 0) { x = t * (width + 1); z = -(depth / 2 + out); }
      else if (edge === 1) { x = t * (width + 1); z = depth / 2 + out; }
      else if (edge === 2) { x = -(width / 2 + out); z = t * depth; }
      else { x = width / 2 + out; z = t * depth; }
      const useFern = rng() < 0.25 && this.theme.id !== 'bois_clair_burning';
      const m = useFern ? make(fern, fernTex, 0.7 + rng() * 0.3) : make(grass, grassTex, 0.8 + rng() * 0.5);
      m.position.set(x, -0.15, z);
      this.root.add(m);
    }
  }

  /**
   * The Bear's fringe along the curb: dry grass and wind-packed snow on the pass, snow on the swept terrace, rubble and
   * stone chips in the galleries.
   */
  private buildEdgeFringe(): void {
    const { width, depth } = this.platformSize;
    const pal = this.theme.palette, fringe = this.theme.fringe;
    const rng = seeded(77 + this.theme.id.length);
    const kinds: Array<{ sprite: DecorSprite; material: THREE.Material; scale: [number, number] }> = [];
    const add = (key: string, sprite: DecorSprite, scale: [number, number]) => {
      const texture = sprite.canvas.toTexture();
      this.ctx.textures.set(key, texture);
      const material = new THREE.MeshLambertMaterial({ map: texture, alphaTest: 0.5, side: THREE.DoubleSide });
      this.ctx.materials.set(key, material);
      kinds.push({ sprite, material, scale });
    };
    if (fringe === 'rubble') { add('edge-rubble-1', drawRubble(pal, 2), [0.8, 1.2]); add('edge-rubble-2', drawRubble(pal, 5), [0.7, 1.1]); }
    else if (fringe === 'grass') { add('edge-grass', drawGrass(pal, 2), [0.8, 1.3]); add('edge-grass-2', drawGrass(pal, 4), [0.7, 1.1]); }
    else if (fringe === 'sand') { add('edge-sand', drawSandTuft(pal, 2), [0.8, 1.3]); add('edge-dry-tuft', drawDryTuft(pal, 4), [0.7, 1.1]); }
    else {
      add('edge-snow-1', drawSnowTuft(pal, 2), [0.8, 1.3]);
      add('edge-snow-2', drawSnowTuft(pal, 5), [0.7, 1.1]);
      if (fringe === 'alpine') add('edge-grass', drawGrass(pal, 2), [0.8, 1.3]);
    }
    for (let i = 0; i < 34; i++) {
      const edge = Math.floor(rng() * 4);
      const t = rng() - 0.5;
      const out = 0.3 + rng() * 0.6;
      let x = 0, z = 0;
      if (edge === 0) { x = t * (width + 1); z = -(depth / 2 + out); }
      else if (edge === 1) { x = t * (width + 1); z = depth / 2 + out; }
      else if (edge === 2) { x = -(width / 2 + out); z = t * depth; }
      else { x = width / 2 + out; z = t * depth; }
      const kind = kinds[Math.floor(rng() * kinds.length)] ?? kinds[0]!;
      const scale = kind.scale[0] + (kind.scale[1] - kind.scale[0]) * rng();
      const w = kind.sprite.canvas.width / DECOR_TEXELS_PER_UNIT * scale, h = kind.sprite.canvas.height / DECOR_TEXELS_PER_UNIT * scale;
      const geo = new THREE.PlaneGeometry(w, h);
      geo.translate(0, h / 2 - (kind.sprite.canvas.height - kind.sprite.anchor[1]) / DECOR_TEXELS_PER_UNIT * scale, 0);
      this.geometries.push(geo);
      const m = new THREE.Mesh(geo, kind.material);
      m.raycast = () => {};
      m.position.set(x, -0.15, z);
      this.ctx.billboards.push(m);
      this.root.add(m);
    }
  }

  // ------------------------------------------------------------ lights

  private buildLights(): void {
    const max = this.options.maxLights ?? (this.ctx.reduced ? 2 : 6);
    const requests = [...this.ctx.lights]
      .map((request) => ({ request, world: request.anchor.getWorldPosition(new THREE.Vector3()) }))
      // keep the lights closest to the battlefield: they are the ones the camera sees lighting the slabs
      .sort((a, b) => a.world.length() - b.world.length())
      .slice(0, max);
    for (const { request, world } of requests) {
      const light = new THREE.PointLight(request.color, request.intensity, request.distance, 1.6);
      light.position.copy(world);
      light.castShadow = false;
      this.root.add(light);
      this.lights.push({ light, base: request.intensity, flicker: request.flicker, phase: world.x * 1.7 + world.z });
    }
  }

  applyLighting(targets: ArenaLightTargets): void {
    const l = this.theme.light;
    this.lightTargets = targets;
    this.baseIntensity = { hemi: l.hemiIntensity, sun: l.sunIntensity, fill: l.fillIntensity };
    targets.hemi.color.set(l.hemiSky);
    targets.hemi.groundColor.set(l.hemiGround);
    targets.hemi.intensity = l.hemiIntensity;
    targets.sun.color.set(l.sunColor);
    targets.sun.intensity = l.sunIntensity;
    targets.sun.position.set(...l.sunPosition);
    targets.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(targets.sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 70 });
    targets.sun.shadow.camera.updateProjectionMatrix();
    targets.sun.shadow.map?.dispose();
    targets.sun.shadow.map = null;
    targets.fill.color.set(l.fillColor);
    targets.fill.intensity = l.fillIntensity;
    targets.renderer.toneMappingExposure = l.exposure;
    targets.scene.background = new THREE.Color(this.theme.background);
    targets.scene.fog = new THREE.FogExp2(this.theme.fog.color, this.theme.fog.density);
  }

  // ------------------------------------------------------------ far plate

  private async buildFarPlate(): Promise<void> {
    const plate = this.theme.farPlate;
    const happy = typeof window === 'undefined' || /happy-?dom/i.test(window.navigator?.userAgent ?? '');
    let texture: THREE.Texture | null = null;
    let painted = 0;
    if (plate.procedural) {
      // painted in code: the arenas without a plate (OD-2026-11-01-C)
      const p = plate.procedural;
      const canvas = p === 'cave' ? drawCavePlate(this.theme)
        : p === 'lair' ? drawLairPlate(this.theme)
          : p === 'clouds_day' || p === 'clouds_dusk' ? drawCloudsPlate(this.theme, 13 + this.theme.id.length, p === 'clouds_dusk')
            : p === 'dunes_day' || p === 'dunes_dusk' || p === 'ruins_day' ? drawDunesPlate(this.theme, 19 + this.theme.id.length, p === 'dunes_dusk' ? 'dusk' : p === 'ruins_day' ? 'ruins' : 'day')
              : p === 'nave' ? drawNavePlate(this.theme)
                : p === 'sanctuary' ? drawSanctuaryPlate(this.theme)
                  : p === 'court' ? drawCourtPlate(this.theme)
                    : p === 'arena_day' || p === 'arena_night' ? drawArenaPlate(this.theme, p === 'arena_night')
                      : p === 'city_night' || p === 'city_smoke' || p === 'ramparts' ? drawCityPlate(this.theme, p === 'city_night' ? 'night' : p === 'city_smoke' ? 'smoke' : 'ramparts')
                        : p === 'breach_dawn' || p === 'breach_dusk' ? drawBreachPlate(this.theme, p === 'breach_dawn' ? 'dawn' : 'dusk')
                          : drawPeaksPlate(this.theme, 7 + this.theme.id.length);
      texture = canvas.toTexture();
      painted = canvas.height / canvas.width;
    } else if (!happy && plate.file) {
      try {
        texture = await new THREE.TextureLoader().loadAsync(plate.file);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
      } catch (error) {
        console.warn('Plan lointain indisponible', plate.file, error);
      }
    }
    const image = texture?.image as { width?: number; height?: number } | undefined;
    const aspect = painted || (image?.width && image?.height ? image.height / image.width : 0.35);
    const height = plate.width * aspect;
    const geometry = new THREE.PlaneGeometry(plate.width, height);
    this.geometries.push(geometry);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: texture ? plate.tint : this.theme.fog.color,
      transparent: true,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    if (texture) this.ctx.textures.set('far-plate', texture);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, plate.bottomY + height / 2, plate.z);
    mesh.renderOrder = -20;
    mesh.raycast = () => {};
    mesh.name = 'arena-far-plate';
    this.root.add(mesh);
    this.farPlate = mesh;
  }

  /**
   * Spotlight mood: tweens the ambient/sun/fill rig toward `amount` of its
   * authored intensity (fires, candles and lanterns keep burning).
   */
  setDim(amount: number, seconds = 0.4): void {
    this.dim = { value: this.dim.value, from: this.dim.value, to: Math.max(0, amount), t: 0, duration: Math.max(0, seconds) };
    if (this.dim.duration === 0) this.applyDim(this.dim.to);
  }

  get dimLevel(): number {
    return this.dim.value;
  }

  private applyDim(value: number): void {
    this.dim.value = value;
    const targets = this.lightTargets;
    if (!targets) return;
    targets.hemi.intensity = this.baseIntensity.hemi * value;
    targets.sun.intensity = this.baseIntensity.sun * (0.25 + value * 0.75) * value;
    targets.fill.intensity = this.baseIntensity.fill * value;
    if (this.farPlate) (this.farPlate.material as THREE.MeshBasicMaterial).color.set(this.theme.farPlate.tint).multiplyScalar(0.35 + value * 0.65);
    for (const entry of this.atmosphere) entry.material.uniforms.uOpacity!.value = entry.base * value;
  }

  // ------------------------------------------------------------ frame

  update(t: number, dt: number, camera: THREE.Camera): void {
    camera.getWorldPosition(_camWorld);
    for (const board of this.ctx.billboards) {
      board.getWorldPosition(_objWorld);
      let yaw = Math.atan2(_camWorld.x - _objWorld.x, _camWorld.z - _objWorld.z);
      if (board.parent && board.parent !== this.root) {
        board.parent.getWorldQuaternion(_parentQuat);
        _euler.setFromQuaternion(_parentQuat, 'YXZ');
        yaw -= _euler.y;
      }
      board.rotation.y = yaw;
    }
    for (const fn of this.ctx.animated) fn(t, dt);
    for (const entry of this.atmosphere) entry.material.uniforms.uTime!.value = t;
    for (const entry of this.lights) {
      const n = Math.sin(t * 9.1 + entry.phase) * 0.5 + Math.sin(t * 13.7 + entry.phase * 2.3) * 0.3 + Math.sin(t * 3.1 + entry.phase) * 0.2;
      entry.light.intensity = entry.base * (1 + n * entry.flicker);
    }
    if (this.farPlate) this.farPlate.position.x = _camWorld.x * 0.12;
    if (this.dim.value !== this.dim.to) {
      this.dim.t += dt;
      const k = this.dim.duration > 0 ? Math.min(1, this.dim.t / this.dim.duration) : 1;
      this.applyDim(this.dim.from + (this.dim.to - this.dim.from) * (k * k * (3 - 2 * k)));
      if (k >= 1) this.applyDim(this.dim.to);
    }
  }

  /** Small read-only census for QA tooling. */
  describe() {
    return {
      theme: this.theme.id,
      props: this.theme.props.length,
      billboards: this.ctx.billboards.length,
      lights: this.lights.length,
      atmosphere: this.atmosphere.length,
      mergedMeshes: this.mergedMeshes,
      textures: this.ctx.textures.size,
      farPlate: Boolean(this.farPlate && (this.farPlate.material as THREE.MeshBasicMaterial).map),
    };
  }

  dispose(): void {
    this.root.removeFromParent();
    this.root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) material.forEach((m) => m.dispose());
      else material?.dispose();
    });
    for (const g of this.geometries) g.dispose();
    for (const t of this.ctx.textures.values()) t.dispose();
    for (const m of this.ctx.materials.values()) m.dispose();
  }
}
