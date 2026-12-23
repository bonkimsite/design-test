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

// Figures enlarge in place, one at a time; arrows move through them.
const box = document.querySelector('.viewer'), figs = [...document.querySelectorAll('[data-plate]')];
if (box && figs.length) {
  const img = box.querySelector('img'), text = box.querySelector('p');
  let at = 0;
  const show = i => {
    at = (i + figs.length) % figs.length;
    const f = figs[at], src = f.querySelector('img');
    img.src = ''; img.srcset = src.srcset; img.sizes = '100vw'; img.src = src.src; img.alt = src.alt;
    text.textContent = f.closest('figure').querySelector('figcaption').textContent;
  };
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-plate]'), go = e.target.closest('[data-go]');
    if (f) { show(figs.indexOf(f)); box.showModal(); }
    else if (go) show(at + +go.dataset.go);
    else if (e.target === img) box.close();
  });
  box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(at + d); } });
  box.addEventListener('close', () => figs[at].focus({ preventScroll: false }));
}
