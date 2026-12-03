/**
 * OD-2026-12-03-B: no semicolon in the story the player reads. Lines, choices, outcomes, epilogues, captions and story
 * descriptions use a comma or a full stop, in French and in English. Interface texts are outside this rule.
 */
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');

/** Where the story is written: the content files, every plateau, the opening and the living tableaux. */
const STORY_FOLDERS = ['src/campaign/plateaux', 'src/ui/opening', 'src/ui/living'];
const STORY_FILE_IN_GAME = /(content|Content|lionFinale)[^.]*\.ts$/;
/** The English catalogs that hold only story texts. */
const STORY_CATALOGS = ['lion', 'bear', 'dragon', 'scorpion', 'finale', 'chronicle'];

/** A semicolon of a sentence (or of a join between sentences), not one glued inside an inline style. */
const SENTENCE_SEMICOLON = /\s;|;\s/;

const sources = (folder: string): string[] => fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
  const file = `${folder}/${entry.name}`;
  if (entry.isDirectory()) return sources(file);
  return file.endsWith('.ts') && !file.endsWith('.test.ts') ? [file] : [];
});

const storySources = (): string[] => [
  ...STORY_FOLDERS.flatMap(sources),
  ...sources('src/game').filter((file) => STORY_FILE_IN_GAME.test(path.basename(file))),
];

function literalsWithSemicolon(file: string): string[] {
  const parsed = ts.createSourceFile(file, fs.readFileSync(path.join(root, file), 'utf8'), ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if ((ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node))
      && SENTENCE_SEMICOLON.test(node.text)) {
      found.push(`${file}:${parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1} ${node.text}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return found;
}

describe('story punctuation (OD-2026-12-03-B)', () => {
  it('writes no semicolon in a story text', () => {
    const files = storySources();
    expect(files).toEqual(expect.arrayContaining(['src/game/content.ts', 'src/game/lionFinale.ts',
      'src/campaign/plateaux/finale/finaleEpilogues.ts', 'src/ui/opening/openingShots.ts']));
    expect(files.flatMap(literalsWithSemicolon)).toEqual([]);
  });

  it('writes no semicolon in the English of a story text', () => {
    const offenders = STORY_CATALOGS.flatMap((zone) => {
      const entries = JSON.parse(fs.readFileSync(path.join(root, `src/i18n/en/${zone}.json`), 'utf8')) as Record<string, string>;
      return Object.entries(entries).filter(([french, english]) => french.includes(';') || english.includes(';'))
        .map(([french, english]) => `${zone}: ${french} → ${english}`);
    });
    expect(offenders).toEqual([]);
  });
});
