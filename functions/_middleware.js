// Cloudflare Pages: every request of the published game asks for a user name and a password (OD-2026-12-30-A).
// Both live in the Pages project's secrets SITE_USER and SITE_PASSWORD, never in the repository. Without them the site
// stays closed. Outside the game: nothing here is bundled by Vite.

const digest = async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

/** Compares two secrets without stopping at the first difference. */
async function same(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  return x.reduce((difference, byte, i) => difference | (byte ^ y[i]), 0) === 0;
}

/** `user:password` as sent by the browser, decoded as UTF-8, or null. */
function credentials(header) {
  const match = /^Basic\s+([A-Za-z0-9+/=]+)$/i.exec(header ?? '');
  if (!match) return null;
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

export async function onRequest({ request, env, next }) {
  if (!env.SITE_USER || !env.SITE_PASSWORD) return new Response('Access is not configured yet.', { status: 503 });
  const given = credentials(request.headers.get('Authorization'));
  if (given !== null && await same(given, `${env.SITE_USER}:${env.SITE_PASSWORD}`)) return next();
  return new Response('Sign in to play The Way of the Seals.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="The Way of the Seals", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
}
