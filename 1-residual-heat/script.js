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

// Heat stays after the hand has gone. Within a page the stylesheet does it (a
// link takes nine seconds to cool). Across pages, what was pressed is
// remembered for a few minutes, so the way you came is still a little warm.
const HALF_LIFE = 45_000, KEY = 'residual-heat';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const keyOf = a => a.pathname.replace(/index\.html$/, '');
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const now = Date.now(), kept = Object.fromEntries(Object.entries(load()).filter(([, at]) => now - at < HALF_LIFE * 6));
  kept[keyOf(a)] = now;
  try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch {}
});
function warm() {
  const now = Date.now(), kept = load();
  for (const a of document.querySelectorAll('.run a[href]')) {
    const at = kept[keyOf(a)];
    if (!at) continue;
    const h = 0.5 ** ((now - at) / HALF_LIFE);
    if (h < 0.04) continue;
    a.style.transition = 'none';
    a.style.color = `color-mix(in oklab, var(--hot) ${(h * 100).toFixed(1)}%, var(--ink))`;
    a.getBoundingClientRect();
    a.style.transition = `color ${(HALF_LIFE * 3 * h / 1000).toFixed(1)}s cubic-bezier(.12, .62, .3, 1)`;
    a.style.color = '';
    a.addEventListener('pointerenter', () => { a.style.transition = ''; }, { once: true });
  }
}
addEventListener('pageshow', warm);

// Pictures swell away from the nearest edge, so they never leave the window.
const swell = e => {
  const a = e.target.closest?.('.index a, .shows a');
  for (const img of a?.querySelectorAll('img') ?? []) {
    const r = { l: img.offsetLeft, t: img.getBoundingClientRect().top, w: img.offsetWidth, h: img.offsetHeight };
    const x = img.getBoundingClientRect().left + img.getBoundingClientRect().width / 2;
    const y = r.t + img.getBoundingClientRect().height / 2;
    const clamp = v => Math.max(0, Math.min(100, v));
    const need = 1.05; // half of (3.1 − 1)
    const left = x - r.w / 2, right = innerWidth - x - r.w / 2, top = y - r.h / 2, bottom = innerHeight - y - r.h / 2;
    const place = (before, after, size) => before < need * size + 12 ? clamp((before - 12) / (2.1 * size) * 100) : after < need * size + 12 ? clamp(100 - (after - 12) / (2.1 * size) * 100) : 50;
    if (!img.matches(':hover, a:hover img') || !img.style.getPropertyValue('--ox')) {
      img.style.setProperty('--ox', place(left, right, r.w) + '%');
      img.style.setProperty('--oy', place(top, bottom, r.h) + '%');
    }
  }
};
addEventListener('pointerover', swell); addEventListener('focusin', swell);
