// ONE store H5 Game SDK glue for BLOOPBY (Web product, AI Game). Pure: takes the SDK object so tests can pass a fake.
// Order required by ONE store: listeners → initializeAsync → setLoadingProgress → startGameAsync.
// https://onestore-dev.gitbook.io/dev/tools/web-sdk/lifecycle
// The game is a classic script: setPause / persist / show / initAudio are global functions, state / paused global lets.

const audioCtxs = new Set();
const AC = window.AudioContext || window.webkitAudioContext;
if (AC && !AC.__oneTracked) {
  // Track the game's AudioContext (created on the first tap) so pause/resume can silence it.
  const Tracked = class extends AC { constructor(...a) { super(...a); audioCtxs.add(this); } };
  Tracked.__oneTracked = true;
  window.AudioContext = Tracked;
  if (window.webkitAudioContext) window.webkitAudioContext = Tracked;
}
function audio(on) {
  for (const ctx of audioCtxs) { try { (on ? ctx.resume() : ctx.suspend()).catch(() => {}); } catch { /* closed */ } }
}
const call = (name, ...a) => { try { if (typeof window[name] === 'function') return window[name](...a); } catch { /* game not ready */ } return undefined; };
/* global state, paused */
const playing = () => { try { return state === 'play'; } catch { return false; } };
const isPaused = () => { try { return paused === true; } catch { return false; } };

export function attach(sdk) {
  sdk.on('pause', () => { if (playing()) call('setPause', true); audio(false); });
  sdk.on('resume', () => { audio(true); }); // the run stays paused until the player taps resume
  sdk.on('exit', () => { call('persist'); }); // synchronous localStorage write, well under ONE store's 0.5 s
  if (typeof sdk.onBackPressed === 'function') {
    sdk.onBackPressed(() => {
      const gp = document.getElementById('gp');
      if (gp && !gp.classList.contains('hide')) { call('show', 'gp', false); return true; }
      if (playing() && !isPaused()) { call('setPause', true); return true; }
      return false; // menu: let ONE store show its exit confirmation
    });
  }
  return sdk.initializeAsync().then((info) => {
    if (!info || info.err) return false; // plain browser: "Platform Not Supported"
    const top = (info.safeArea && info.safeArea.top) || 0;
    document.documentElement.style.setProperty('--os-sat', `${top}px`);
    sdk.setLoadingProgress(60);
    const start = () => { sdk.setLoadingProgress(100); sdk.startGameAsync().catch(() => {}); };
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
    return true;
  }).catch(() => false);
}
