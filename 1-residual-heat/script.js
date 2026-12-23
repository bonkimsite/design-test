// Shared: press a video to load it in place (nothing is fetched before that).
document.addEventListener('click', e => {
  const v = e.target.closest?.('[data-video]');
  if (!v || e.metaKey || e.ctrlKey || e.shiftKey || location.protocol === 'file:') return;
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.video}?autoplay=1&rel=0`;
  f.title = v.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  const box = document.createElement('div'); box.className = v.className; box.append(f); v.replaceWith(box); f.focus();
});
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Heat stays after the hand has gone: a work that was opened is still warm for a
// few minutes, and a little cooler each time a page is loaded. Only works keep it,
// wherever they are listed; the words of the menu never do.
const HALF_LIFE = 45_000, KEY = 'residual-heat';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const keyOf = a => a.pathname.replace(/index\.html$/, '');
addEventListener('pageshow', () => {
  const now = Date.now(), kept = Object.fromEntries(Object.entries(load()).filter(([, at]) => now - at < HALF_LIFE * 6));
  if (document.body.matches('.work, .reader')) {
    kept[keyOf(location)] = now;
    try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch {}
  }
  for (const a of document.querySelectorAll('.index a[href], .shows .with a[href]')) {
    const at = kept[keyOf(a)], h = at ? 0.5 ** ((now - at) / HALF_LIFE) : 0;
    a.style.color = h < 0.04 ? '' : `color-mix(in oklab, var(--hot) ${(h * 100).toFixed(1)}%, var(--ink))`;
  }
});

// A picture grows away from the nearest edge, so it never leaves the window.
const GROWTH = 2.1; // 3.1 times its size, as in the stylesheet
addEventListener('pointerover', e => {
  const img = e.target;
  if (!img.matches?.('.index img, .shows .run img')) return;
  const r = img.getBoundingClientRect();
  if (r.width > img.offsetWidth * 1.02) return; // already growing
  const place = (before, after, size) => { const need = GROWTH / 2 * size + 12;
    const at = before < need ? (before - 12) / (GROWTH * size) * 100 : after < need ? 100 - (after - 12) / (GROWTH * size) * 100 : 50;
    return Math.max(0, Math.min(100, at)) + '%'; };
  img.style.setProperty('--ox', place(r.left, innerWidth - r.right, r.width));
  img.style.setProperty('--oy', place(r.top, innerHeight - r.bottom, r.height));
});
