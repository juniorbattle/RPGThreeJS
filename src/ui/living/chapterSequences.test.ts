// @vitest-environment happy-dom
import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BEAR_ENTRY_TITLE, bearEntryLines, bearEntryVariantOf, type BearEntryBoisClair, type BearEntryLionOutcome,
} from '../../campaign/plateaux/bear/bearEntrySequence';
import { LivingTableauPlayer } from './LivingTableauPlayer';
import { bearEntrySequence } from './chapterSequences';

class TestImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 16;
  naturalHeight = 16;
  set src(_value: string) { queueMicrotask(() => this.onload?.()); }
}

const LIONS: readonly BearEntryLionOutcome[] = ['honour', 'force'];
const BOIS: readonly BearEntryBoisClair[] = ['saved', 'greed', 'none'];
const VARIANTS = LIONS.flatMap(lion => BOIS.map(boisClair => ({ lion, boisClair })));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('Bear entry words (approved word for word on 2026-12-14)', () => {
  it('says the Seal and the Lion outcome first, then what it changed, the road, the threshold and the title', () => {
    const honour = bearEntryLines({ lion: 'honour', boisClair: 'saved' });
    expect(honour.closing).toEqual(['Le Sceau du Lion est obtenu.', 'Alaric a reconnu la compagnie, et le général des Serpents est tombé.']);
    expect(honour.changes).toEqual(['Le Clan du Lion est son allié. Les Serpents sont ses ennemis.', 'À Bois-Clair, les captifs ont été ramenés.']);
    const force = bearEntryLines({ lion: 'force', boisClair: 'greed' });
    expect(force.closing[1]).toBe('Le Sceau a été pris par l’épreuve, selon la loi du Lion.');
    expect(force.changes).toEqual(['Le Clan du Lion reste neutre. Les Serpents sont ses ennemis.', 'À Bois-Clair, les coffres ont été emportés.']);
    expect(honour.road).toEqual(['La route monte vers les Montagnes de la Résilience.']);
    expect(honour.threshold).toEqual(['Le Clan de l’Ours garde ces pentes.']);
    expect(honour.title).toEqual([BEAR_ENTRY_TITLE]);
  });

  it('adds a Bois-Clair line only when one of its two readings is recorded', () => {
    expect(bearEntryLines({ lion: 'honour', boisClair: 'none' }).changes).toHaveLength(1);
    expect(bearEntryLines({ lion: 'force', boisClair: 'saved' }).changes).toHaveLength(2);
  });

  it('carries no semicolon in any variant (OD-2026-12-03-B)', () => {
    for (const variant of VARIANTS) for (const lines of Object.values(bearEntryLines(variant))) for (const line of lines) expect(line, line).not.toContain(';');
  });

  it('never says what the audience says first: the mines, the Raven or the request', () => {
    for (const variant of VARIANTS) {
      const text = Object.values(bearEntryLines(variant)).flat().join(' ').toLowerCase();
      for (const word of ['corbeau', 'mine', 'requête', 'borin', 'galerie']) expect(text, word).not.toContain(word);
    }
  });

  it('reads the variant from RunSystem’s recorded facts, in Borin’s own order', () => {
    expect(bearEntryVariantOf({ serpentGeneralDefeated: true, missionSuccess: true })).toEqual({ lion: 'honour', boisClair: 'saved' });
    expect(bearEntryVariantOf({ lionTrialWon: true, missionGreed: true })).toEqual({ lion: 'force', boisClair: 'greed' });
    expect(bearEntryVariantOf({ lionTrialWon: true, missionSuccess: true, missionGreed: true }).boisClair).toBe('saved');
    expect(bearEntryVariantOf({ lionTrialWon: true })).toEqual({ lion: 'force', boisClair: 'none' });
  });
});

describe('Bear entry sequence script', () => {
  it.each(VARIANTS)('runs about 26 seconds over five plans, each with words before half a second ($lion, $boisClair)', (variant) => {
    const script = bearEntrySequence(variant);
    expect(script.shots).toHaveLength(5);
    const total = script.shots.reduce((sum, shot) => sum + shot.seconds, 0);
    expect(total).toBeGreaterThanOrEqual(24);
    expect(total).toBeLessThanOrEqual(30);
    for (const shot of script.shots) {
      expect(shot.lines?.length, shot.id).toBeGreaterThan(0);
      expect(shot.lines![0]!.at, shot.id).toBeLessThanOrEqual(0.5);
      // No gap over four seconds without a new line or movement (OD-2026-11-14-A): each shot's last line starts well inside it.
      for (const line of shot.lines!) expect(line.at, line.text).toBeLessThan(shot.seconds - 2);
    }
  });

  it('uses only paintings that already exist, and shows no figure', () => {
    const script = bearEntrySequence({ lion: 'honour', boisClair: 'none' });
    for (const shot of script.shots) expect(existsSync(`public${shot.image}`), shot.image).toBe(true);
    expect(script.sheets).toEqual([]);
    expect(script.portraits).toEqual([]);
  });

  it('has a painter for every plan', () => {
    const script = bearEntrySequence({ lion: 'force', boisClair: 'greed' });
    for (const shot of script.shots) expect(typeof script.painter(shot.id, new Map())).toBe('function');
  });
});

describe('living tableau player with words', () => {
  it('shows each line from its second, and all of a shot’s lines under reduced motion', async () => {
    vi.stubGlobal('Image', TestImage);
    const script = bearEntrySequence({ lion: 'honour', boisClair: 'saved' });
    const root = document.createElement('div');
    document.body.append(root);
    const player = new LivingTableauPlayer(root);
    const done = player.open(script, { reducedMotion: true });
    await player.ready;
    player.start();
    const line = root.querySelector<HTMLElement>('[data-line]');
    expect(line).not.toBeNull();
    expect(line!.textContent).toBe('Le Sceau du Lion est obtenu. Alaric a reconnu la compagnie, et le général des Serpents est tombé.');
    player.close();
    await done;
  });

  it('keeps the words out of the other living tableaux', () => {
    const root = document.createElement('div');
    document.body.append(root);
    const player = new LivingTableauPlayer(root);
    void player.open({ ...bearEntrySequence({ lion: 'honour', boisClair: 'none' }), shots: [{ ...bearEntrySequence({ lion: 'honour', boisClair: 'none' }).shots[0]!, lines: undefined }] });
    expect(root.querySelector('[data-line]')).toBeNull();
    player.close();
  });
});
