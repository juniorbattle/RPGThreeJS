import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const files = (folder: string): string[] => readdirSync(folder, { withFileTypes: true })
  .flatMap((entry) => entry.isDirectory() ? files(join(folder, entry.name)) : [join(folder, entry.name)]);

describe('font tokens', () => {
  it('only asks for font variables that exist: a missing one falls back to the browser\'s own serif', () => {
    const sheets = files(join(process.cwd(), 'src')).filter((file) => file.endsWith('.css'))
      .map((file) => readFileSync(file, 'utf8'));
    const defined = new Set(sheets.flatMap((css) => [...css.matchAll(/(--[a-z0-9-]*font[a-z0-9-]*)\s*:/gi)].map((match) => match[1])));
    const asked = sheets.flatMap((css) => [...css.matchAll(/var\(\s*(--[a-z0-9-]*font[a-z0-9-]*)/gi)].map((match) => match[1]));
    expect(asked.length).toBeGreaterThan(0);
    expect([...new Set(asked.filter((name) => !defined.has(name)))]).toEqual([]);
  });
});
