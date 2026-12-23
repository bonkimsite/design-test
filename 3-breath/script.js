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

// The row of slits. Every slit has a share of the width; all shares ease toward
// where they should be. At rest a slow wave runs through them, one breath every
// 6.4 seconds. Turn to one and it takes its share from the others.
const row = document.querySelector('[data-slits]');
if (row) {
  const lis = [...row.children], n = lis.length, share = new Float64Array(n).fill(1), BREATH = 6400;
  const small = matchMedia('(max-width: 760px)');
  let at = -1, last = performance.now(), running = 0, energy = 0;

  const measure = () => {
    if (small.matches) { row.style.cssText = ''; return; }
    const w = row.clientWidth;
    // An open slit shows its picture whole, or as much of it as half the row allows.
    lis.forEach(li => {
      const h = li.querySelector('.slit').clientHeight, ar = +li.style.getPropertyValue('--ar');
      li.full = Math.max(Math.min(h * ar, w * 0.66), w / n * 1.5);
      li.style.setProperty('--pic', Math.max(h * ar, li.full).toFixed(1) + 'px');
    });
    row.style.setProperty('--rest', (w / n * 0.8).toFixed(1) + 'px');
  };
  const goal = (i, now) => {
    if (at < 0) return 1 + (calm.matches ? 0 : 0.2 * Math.sin((now / BREATH) * 2 * Math.PI - i * 0.62));
    const w = row.clientWidth - 4 * (n - 1), open = lis[at].full;
    const rest = (w - open) / (n - 1), d = Math.abs(i - at);
    if (i === at) return open / (w / n);
    return (rest / (w / n)) * (1 + 0.45 / d - 0.12);       // neighbours keep a little more
  };
  const tick = now => {
    const dt = Math.min(48, now - last); last = now;
    const k = calm.matches ? 1 : 1 - Math.exp(-dt / (at < 0 ? 520 : 210));
    for (let i = 0; i < n; i++) { share[i] += (goal(i, now) - share[i]) * k; lis[i].style.setProperty('--open', share[i].toFixed(4)); }
    running = !small.matches && !document.hidden ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { measure(); if (!running && !small.matches) { last = performance.now(); running = requestAnimationFrame(tick); } };
  const turn = i => { if (i === at) return; at = i; row.classList.toggle('open', i >= 0); lis.forEach((li, j) => li.classList.toggle('in', j === i)); };

  row.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !small.matches) { const li = e.target.closest('li'); if (li) turn(lis.indexOf(li)); } });
  // Only for a mouse: a finger also "leaves" when it lifts, just before the click.
  row.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !small.matches) turn(-1); });
  row.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && !small.matches) turn(lis.indexOf(e.target.closest('li'))); });
  row.addEventListener('focusout', () => { if (!small.matches) turn(-1); });
  // On a tablet the first touch opens, the second goes in.
  row.addEventListener('click', e => { const i = lis.indexOf(e.target.closest('li')); if (matchMedia('(hover: none)').matches && !small.matches && i !== at) { e.preventDefault(); turn(i); } });

  addEventListener('resize', go); document.addEventListener('visibilitychange', go); small.addEventListener('change', () => { turn(-1); go(); });
  go();
}
