import type { DrawnShape } from './drawnFx';

/**
 * Rampart of the Oath: a wall of light that builds itself. Short ground arcs, four swords planted around the caster
 * (never across the body), then a tall shield raised in front of each protected ally, kept faint inside so the fighter
 * stays readable, and falling apart cell by cell. The provoked foes get three wedges closing on them.
 */
const RAMPART = /* glsl */ `
const vec3 GOLD = vec3(1.0, 0.74, 0.24);

void arcs(vec2 p, float g) {
  vec2 e = vec2(p.x, g * 2.7);
  float r = length(e), a = atan(e.y, e.x);
  float radius = 1.2 * out3(uT / 0.22);
  float window = smoothstep(0.45, 0.8, abs(sin(a * 2.0 + 0.7)));
  float fade = 1.0 - smoothstep(0.8, 1.15, uT);
  paint(INK, (1.0 - smoothstep(0.07, 0.13, abs(r - radius))) * window * 0.5 * fade);
  paint(GOLD, (1.0 - smoothstep(0.025, 0.065, abs(r - radius))) * window * fade);
  light(WHITE, (1.0 - smoothstep(0.0, 0.03, abs(r - radius))) * window * 0.6 * fade);
}

/** One sword planted point down, rising out of the floor. */
void sword(vec2 p, float g, float x, float tall, float delay) {
  float rise = mix(out3((uT - delay) / 0.18), 1.0, uReduced);
  float fade = smoothstep(delay, delay + 0.05, uT) * (1.0 - smoothstep(0.88, 1.12, uT));
  if (fade <= 0.0 || g < -0.03) return;
  vec2 q = vec2(p.x - x, g + tall * (1.0 - rise));
  float wide = 0.095 * smoothstep(-0.02, 0.34, q.y);
  float blade = max(abs(q.x) - wide, max(-q.y, q.y - tall * 0.72));
  vec2 cross_ = abs(q - vec2(0.0, tall * 0.74)) - vec2(0.24, 0.036);
  vec2 grip = abs(q - vec2(0.0, tall * 0.85)) - vec2(0.038, tall * 0.1);
  float d = min(blade, min(max(cross_.x, cross_.y), max(grip.x, grip.y)));
  d = min(d, length(q - vec2(0.0, tall * 0.97)) - 0.07);
  float inside = 1.0 - smoothstep(-0.008, 0.008, d);
  paint(INK, (1.0 - smoothstep(0.012, 0.045, d)) * fade * 0.85);
  paint(q.x < 0.0 ? vec3(0.86, 0.62, 0.2) : vec3(0.42, 0.25, 0.06), inside * fade);
  paint(WHITE * 0.85, inside * (1.0 - smoothstep(0.004, 0.016, abs(q.x))) * step(q.y, tall * 0.7) * fade);
  light(GOLD, exp(-max(d, 0.0) * 14.0) * 0.07 * fade);
  light(WHITE, inside * (1.0 - smoothstep(0.0, 0.14, uT - delay)) * 0.5 * fade);
}

/** Distance to the nearest hexagon edge, and the cell it belongs to. */
vec3 hexes(vec2 p) {
  vec2 r = vec2(1.0, 1.732), h = r * 0.5;
  vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;
  vec2 q = dot(a, a) < dot(b, b) ? a : b;
  vec2 k = abs(q);
  return vec3(0.5 - max(dot(k, normalize(r)), k.x), p - q);
}

void shield(vec2 p, float g) {
  float size = mix(1.0, 0.84, 1.0 - uMain);
  float h = (g - 0.12) / (2.45 * size);
  if (h < -0.05 || h > 1.12) return;
  float x = p.x / size;
  float wide = 0.86 * pow(clamp(h / 0.5, 0.0, 1.0), 0.55) - max(h - 0.86, 0.0) * 0.7;
  float top = 0.95 + 0.05 * cos(x * 3.6);
  float d = min(wide - abs(x), min((top - h) * 2.45, h * 2.45));
  float raised = mix(out3((uT - 0.1) / 0.22) * 1.12, 1.2, uReduced);
  float shown = smoothstep(0.0, 0.03, raised - h) * smoothstep(0.08, 0.16, uT);
  vec3 cell = hexes(vec2(x, h * 2.45) * 3.1);
  float key = hash(dot(floor(cell.yz * 4.0), vec2(1.0, 13.0)));
  // the wall gives way cell by cell, from the top
  float stands = 1.0 - smoothstep(0.0, 0.05, uT - (0.86 + key * 0.2 + (1.0 - h) * 0.16));
  float body = shown * stands * smoothstep(-0.008, 0.008, d);
  float struck = exp(-pow((uT - 0.33) / 0.07, 2.0));
  paint(AMBER, body * 0.05);
  light(GOLD, body * (1.0 - smoothstep(0.012, 0.04, cell.x)) * (0.07 + 0.45 * struck));
  float sweep = exp(-pow((h - (uT - 0.28) * 2.6) * 7.0, 2.0)) * (1.0 - uReduced);
  light(WHITE, body * sweep * 0.22);
  paint(INK, shown * stands * (1.0 - smoothstep(0.015, 0.05, abs(d + 0.035))) * 0.8);
  float rim = body * (1.0 - smoothstep(0.05, 0.075, d));
  paint(mix(GOLD, WHITE, struck), rim);
  light(WHITE, rim * (0.08 + 0.8 * struck));
  paint(GOLD, body * (1.0 - smoothstep(0.012, 0.028, abs(d - 0.15))) * 0.9);
  light(GOLD, shown * stands * exp(-abs(d) * 14.0) * 0.14);
  // the building edge, bright while it climbs
  light(WHITE, body * exp(-abs(h - raised) * 18.0) * (1.0 - uReduced));
  // the mark of the oath
  vec2 c = vec2(p.x, g - 1.72 * size);
  float lozenge = (abs(c.x) / 0.27 + abs(c.y) / 0.38 - 1.0) * 0.22;
  float marked = max(1.0 - smoothstep(0.022, 0.034, abs(lozenge)), 1.0 - smoothstep(-0.006, 0.006, lozenge + 0.12)) * body;
  paint(GOLD, marked * 0.9);
  light(WHITE, marked * (0.12 + 0.8 * struck));
}

void draw(vec2 p) {
  float g = p.y - uGround;
  arcs(p, g);
  if (uMain > 0.5) {
    sword(p, g, -1.42, 1.35, 0.07);
    sword(p, g, -1.08, 1.9, 0.02);
    sword(p, g, 1.1, 1.72, 0.1);
    sword(p, g, 1.46, 1.2, 0.05);
  }
  shield(p, g);
}
`;

const TAUNT = /* glsl */ `
void draw(vec2 p) {
  float snap = mix(out3(uT / 0.15), 1.0, uReduced);
  float fade = 1.0 - smoothstep(0.45, 0.68, uT);
  float beat = 1.0 + 0.1 * exp(-pow((uT - 0.22) / 0.05, 2.0));
  float way[3];
  way[0] = 2.45; way[1] = 1.5708; way[2] = 0.69;
  for (int i = 0; i < 3; i++) {
    vec2 dir = vec2(cos(way[i]), sin(way[i])), side = vec2(-dir.y, dir.x);
    float far = mix(1.05, 0.34, snap) * beat;
    vec2 tip = dir * far, back = dir * (far + 0.42);
    float d = triangle(p, tip, back + side * 0.17, back - side * 0.17);
    paint(INK, (1.0 - smoothstep(0.015, 0.06, d)) * fade);
    paint(vec3(0.85, 0.1, 0.04), (1.0 - smoothstep(-0.008, 0.008, d)) * fade);
    light(AMBER, (1.0 - smoothstep(0.0, 0.05, abs(d + 0.04))) * 0.5 * fade);
  }
}
`;

export const RAMPART_SHIELD: DrawnShape = { id: 'rampart', width: 3.5, height: 3.8, duration: 1.25, mode: 'upright', lift: 1.55, body: RAMPART };
export const PROVOKED: DrawnShape = { id: 'taunt', width: 2.4, height: 2.4, duration: 0.7, mode: 'upright', lift: 0.55, body: TAUNT };
