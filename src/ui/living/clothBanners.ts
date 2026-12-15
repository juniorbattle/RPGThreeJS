import { PropLayer } from '../opening/openingLayer';
import type { PaintFrame } from '../opening/openingPainters';
import type { ImageFrame } from '../opening/openingShots';

/**
 * Painted banners that hang and flutter like cloth, and take the light the story gives them (set 1.25.0, OD-2026-12-14-A).
 * The picture's own cloth is redrawn column by column over the painting: each column is stretched downward by a wave that
 * travels across the banner and grows toward the hem, while the crossbar and the two poles stay put. The light, the shade
 * of the folds and the darkening of a hostile clan are painted on those same columns, so they move with the cloth and
 * never stand apart from it as a box. Presentation only: it reads a stance and writes nothing.
 */

/** One banner's cloth in the painting's pixels, between its two poles. The crossbar is in perspective, so its two ends differ. */
export interface Cloth {
  x: number;
  width: number;
  /** Where the cloth hangs from the crossbar, at its left side and at its right side. */
  topLeft: number;
  topRight: number;
  /** Depth under the crossbar of the highest notch of the hem and of its lowest tail, the middle one: the hem is a swallow-tail with three tails. */
  notch: number;
  tail: number;
}

/** How a clan stands, as light: an ally's banner is lit, an enemy's is darkened, `amount` is how far it has come (0 to 1). */
export interface ClothLight { stance: 'ally' | 'enemy'; amount: number }

/** The tableau's own grain: a column is two painted pixels wide. */
const COLUMN = 2;
/** Rows of wall or sky under the tails that the stretch is spread back over, so nothing below the hem ever tears. */
const MARGIN = 14;
/** The most a gust pulls the hem down, in painted pixels. */
const REACH = 8;

/** Where the hem ends under a column: three tails (both corners and the middle) with a notch between each pair. */
const hemDepth = (cloth: Cloth, u: number): number => {
  const points: readonly (readonly [number, number])[] = [[0, cloth.notch + 8], [0.17, cloth.notch], [0.5, cloth.tail], [0.83, cloth.notch], [1, cloth.notch + 9]];
  for (let i = 1; i < points.length; i++) {
    const [u1, d1] = points[i]!, [u0, d0] = points[i - 1]!;
    if (u <= u1) return d0 + (d1 - d0) * (u - u0) / (u1 - u0);
  }
  return cloth.notch;
};

const rgba = (r: number, g: number, b: number, a: number) => `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;

export function clothBanners(src: string, cloths: readonly Cloth[], seed: number, frame: ImageFrame, light: (index: number, seconds: number) => ClothLight | null) {
  const image = new Image();
  image.src = src;
  const layer = new PropLayer(frame);
  return ({ ctx, camera, seconds, width, reduced }: PaintFrame) => {
    if (!image.complete || !image.naturalWidth) return;
    const props = layer.begin();
    if (!props) return;
    const k = image.naturalWidth / frame.width;
    // Weather, not a fact: the cloth keeps stirring under reduced motion, more calmly.
    const strength = reduced ? 0.5 : 1;
    cloths.forEach((cloth, index) => {
      const left = camera.x + (cloth.x - 12) * camera.scale, right = camera.x + (cloth.x + cloth.width + 12) * camera.scale;
      if (right < 0 || left > width) return;
      const stance = light(index, seconds);
      const phase = seed + index * 1.9;
      const x0 = Math.round(cloth.x), w = Math.round(cloth.width);
      const gust = strength * (0.62 + 0.38 * Math.sin(seconds * 0.7 + phase));
      for (let c = 0; c < w; c += COLUMN) {
        const cw = Math.min(COLUMN, w - c);
        const u = (c + cw / 2) / w;
        const top = Math.round(cloth.topLeft + (cloth.topRight - cloth.topLeft) * u);
        // A wave travelling across the banner, and the pull of the crossbar that fades it toward the poles.
        const wave = Math.sin(u * Math.PI * 2.7 - seconds * 2.6 + phase);
        const hold = Math.pow(Math.sin(Math.PI * u), 0.6);
        const dy = Math.round(REACH * gust * hold * (0.5 + 0.5 * wave));
        const sx = (x0 + c) * k, dx = x0 + c;
        // The body of the cloth stretches by dy, the rows under it are compressed by the same, so both ends of the column meet the painting.
        props.drawImage(image, sx, top * k, cw * k, cloth.tail * k, dx, top, cw, cloth.tail + dy);
        props.drawImage(image, sx, (top + cloth.tail) * k, cw * k, MARGIN * k, dx, top + cloth.tail + dy, cw, MARGIN - dy);
        // Light and shade run down the column as soft ramps that follow the hem, a little inside it, so they never spill onto the sky.
        const zone = hemDepth(cloth, u) - 2 + dy;
        const ramp = (color: readonly [number, number, number], top0: number, middle: number, foot: number) => {
          const gradient = props.createLinearGradient(0, top, 0, top + zone);
          gradient.addColorStop(0, rgba(color[0], color[1], color[2], top0));
          gradient.addColorStop(0.55, rgba(color[0], color[1], color[2], middle));
          gradient.addColorStop(1, rgba(color[0], color[1], color[2], foot));
          return gradient;
        };
        // The folds: crests catch the light, troughs fall in shade, a little more toward the hem.
        props.globalCompositeOperation = 'source-atop';
        props.fillStyle = wave > 0 ? ramp([255, 244, 220], 0.02, wave * 0.17, wave * 0.1) : ramp([6, 8, 22], 0.03, -wave * 0.27, -wave * 0.16);
        props.fillRect(dx, top, cw, zone);
        if (stance?.stance === 'enemy') {
          props.fillStyle = ramp([4, 6, 16], 0.6 * stance.amount, 0.6 * stance.amount, 0.5 * stance.amount);
          props.fillRect(dx, top, cw, zone);
        } else if (stance) {
          // Warmth that keeps the cloth's own colour, then a little brightness, richest on the crests.
          props.globalCompositeOperation = 'soft-light';
          props.fillStyle = ramp([255, 196, 110], 0.3 * stance.amount, 0.42 * stance.amount, 0.3 * stance.amount);
          props.fillRect(dx, top, cw, zone);
          props.globalCompositeOperation = 'lighter';
          props.fillStyle = ramp([255, 226, 170], 0.03 * stance.amount, (0.07 + Math.max(0, wave) * 0.07) * stance.amount, 0.04 * stance.amount);
          props.fillRect(dx, top, cw, zone);
        }
        props.globalCompositeOperation = 'source-over';
      }
    });
    layer.present(ctx, camera);
  };
}
