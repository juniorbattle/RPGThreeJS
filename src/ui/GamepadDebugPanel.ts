import type { GamepadNavigator } from './GamepadNavigator';

/**
 * Diagnostic panel for the controller, shown only when the address carries `?padDebug=1`. It reads what the browser
 * gives the page and what the navigator did with each press; it changes nothing in the game, a save or a rule.
 */
export function installGamepadDebugPanel(win: Window, navigator: GamepadNavigator | null): (() => void) | null {
  if (!new URLSearchParams(win.location.search).has('padDebug')) return null;
  const doc = win.document;
  const panel = doc.createElement('pre');
  panel.setAttribute('aria-hidden', 'true');
  panel.setAttribute('data-i18n-skip', '');
  panel.setAttribute('translate', 'no');
  panel.style.cssText = 'position:fixed;left:8px;top:8px;z-index:2147483647;max-width:min(92vw,720px);margin:0;padding:8px 10px;'
    + 'background:rgba(0,0,0,.82);color:#9ff0a8;font:12px/1.4 ui-monospace,Consolas,monospace;white-space:pre-wrap;pointer-events:none;border:1px solid #3a4a68';
  doc.body.append(panel);
  const render = (): void => {
    let pads: Gamepad[] = [];
    try { pads = [...(win.navigator.getGamepads?.() ?? [])].filter((pad): pad is Gamepad => Boolean(pad)); } catch { pads = []; }
    const active = doc.activeElement;
    const lines = [
      'PAD DEBUG (?padDebug=1)',
      `navigateur manette installé : ${navigator ? 'oui' : 'NON'}`,
      `manettes vues : ${pads.length}${pads[0] ? ` · ${pads[0].mapping || 'mapping vide'} · ${pads[0].buttons.length} boutons` : ''}`,
      `page : ${doc.visibilityState} · focus ${doc.hasFocus() ? 'oui' : 'non'} · agit : ${navigator ? (navigator.isActive() ? 'oui' : 'NON') : '-'}`,
      `élément actif : ${active ? `${active.tagName.toLowerCase()}.${String(active.className).split(' ')[0]}` : 'aucun'}`,
      `boutons appuyés : ${pads[0] ? pads[0].buttons.map((button, index) => button.pressed ? index : -1).filter((index) => index >= 0).join(', ') || 'aucun' : '-'}`,
      `actions lues : ${navigator?.debug.held.join(', ') || 'aucune'}`,
      `cycles : ${navigator?.debug.polls ?? 0} · appuis traités : ${navigator?.debug.presses ?? 0}`,
      `dernière action : ${navigator?.debug.last || 'aucune'}`,
    ];
    panel.textContent = lines.join('\n');
  };
  render();
  const timer = win.setInterval(render, 120);
  return () => { win.clearInterval(timer); panel.remove(); };
}
