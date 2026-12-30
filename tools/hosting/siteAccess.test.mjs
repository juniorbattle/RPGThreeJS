import { describe, expect, it } from 'vitest';
import { onRequest } from '../../functions/_middleware.js';

const env = { SITE_USER: 'joueur', SITE_PASSWORD: 'é:passe-de-test' };
const basic = (text) => `Basic ${Buffer.from(text, 'utf8').toString('base64')}`;
const ask = (authorization, secrets = env) => onRequest({
  request: new Request('https://example.test/assets/a.png', authorization ? { headers: { Authorization: authorization } } : {}),
  env: secrets,
  next: async () => new Response('game'),
});

describe('published site access (OD-2026-12-30-A)', () => {
  it('serves the game only to the right user and password', async () => {
    expect(await (await ask(basic('joueur:é:passe-de-test'))).text()).toBe('game');
    for (const wrong of [undefined, 'Basic ***', 'Bearer x', basic('joueur:faux'), basic('autre:é:passe-de-test')]) {
      const refused = await ask(wrong);
      expect(refused.status, String(wrong)).toBe(401);
      expect(refused.headers.get('WWW-Authenticate')).toContain('Basic');
    }
  });

  it('stays closed while the secrets are missing', async () => {
    for (const secrets of [{}, { SITE_USER: 'joueur' }, { SITE_PASSWORD: 'x' }]) {
      expect((await ask(basic('joueur:x'), secrets)).status).toBe(503);
    }
  });
});
