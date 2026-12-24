// Press a video to load it in place; nothing is fetched from YouTube before that.
document.addEventListener('click', e => {
  const v = e.target.closest?.('[data-video]');
  if (!v || e.metaKey || e.ctrlKey || e.shiftKey || location.protocol === 'file:') return;
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.video}?autoplay=1&rel=0`;
  f.title = v.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  const box = document.createElement('div'); box.className = v.className; box.append(f); v.replaceWith(box); f.focus();
});

// Pictures enlarge one at a time: arrows, buttons or a swipe move on, Esc closes, focus returns.
const box = document.querySelector('.viewer'), plates = [...document.querySelectorAll('[data-plate]')];
if (box?.showModal && plates.length) {
  const img = box.querySelector('img'), text = box.querySelector('p');
  let at = 0, x0 = null, swiped = 0;
  const show = i => {
    at = (i + plates.length) % plates.length;
    const src = plates[at].querySelector('img');
    img.removeAttribute('src'); img.srcset = src.srcset; img.sizes = '100vw'; img.src = src.src; img.alt = src.alt;
    text.textContent = plates[at].closest('figure').querySelector('figcaption').textContent;
  };
  document.addEventListener('click', e => {
    if (e.timeStamp - swiped < 80) return;
    const p = e.target.closest('[data-plate]'), go = e.target.closest('[data-go]');
    if (p) { show(plates.indexOf(p)); box.showModal(); }
    else if (go) show(at + +go.dataset.go);
    else if (e.target.closest('[data-close]') || e.target === img || e.target === box) box.close();
  });
  box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(at + d); } });
  box.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' ? null : e.clientX; });
  box.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { swiped = e.timeStamp; show(at - Math.sign(d)); } });
  box.addEventListener('close', () => plates[at].focus());
}
