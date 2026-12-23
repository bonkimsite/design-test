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

// The row of slits. Turn to one and it opens onto its picture; the rest give way.
// Every slit has a share of the width (flex-grow), and the stylesheet moves them.
const row = document.querySelector('[data-slits]');
if (row) {
  const lis = [...row.children], n = lis.length, small = matchMedia('(max-width: 760px)');
  let at = -1;

  const lay = () => {
    for (const li of lis) li.style.removeProperty('--open');
    if (small.matches) return;
    const w = row.clientWidth, share = li => +li.style.getPropertyValue('--w'), all = lis.reduce((s, li) => s + share(li), 0);
    // The name under a slit keeps the width it has at rest.
    for (const li of lis) li.style.setProperty('--rest', (w * share(li) / all * 0.88).toFixed(1) + 'px');
    // An open slit shows its picture whole, or as much of it as two thirds of the row allow.
    for (const li of lis) {
      const h = li.querySelector('.slit').clientHeight, ar = +li.style.getPropertyValue('--ar');
      li.full = Math.max(Math.min(h * ar, w * 0.66), w / n * 1.5);
      li.style.setProperty('--pic', Math.max(h * ar, li.full).toFixed(1) + 'px');
    }
    if (at < 0) return;
    const open = lis[at].full, rest = (w - 4 * (n - 1) - open) / (n - 1);
    lis.forEach((li, i) => li.style.setProperty('--open', ((i === at ? open : rest * (0.88 + 0.45 / Math.abs(i - at))) / (w / n)).toFixed(4)));
  };
  const turn = i => { if (i === at) return; at = i; row.classList.toggle('open', i >= 0); lis.forEach((li, j) => li.classList.toggle('in', j === i)); lay(); };

  // A slit opens when the mouse rests on it for a moment. If it opened at once, the
  // slits crossed on the way would push the one that is meant away from the pointer.
  const REST = 90, STILL = 4;
  let resting = 0, x = 0, y = 0;
  row.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || small.matches || (resting && Math.hypot(e.clientX - x, e.clientY - y) < STILL)) return;
    clearTimeout(resting); resting = 0; x = e.clientX; y = e.clientY;
    const i = lis.indexOf(e.target.closest('li'));
    if (i >= 0 && i !== at) resting = setTimeout(() => { resting = 0; turn(i); }, REST);
  });
  // Only for a mouse: a finger also "leaves" when it lifts, just before the click.
  row.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !small.matches) { clearTimeout(resting); resting = 0; turn(-1); } });
  row.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && !small.matches) turn(lis.indexOf(e.target.closest('li'))); });
  row.addEventListener('focusout', () => { if (!small.matches) turn(-1); });
  // On a tablet the first touch opens, the second goes in.
  row.addEventListener('click', e => { const i = lis.indexOf(e.target.closest('li')); if (matchMedia('(hover: none)').matches && !small.matches && i !== at) { e.preventDefault(); turn(i); } });

  addEventListener('resize', lay); small.addEventListener('change', () => { turn(-1); lay(); });
  lay();
}
