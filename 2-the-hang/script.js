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

// Walking: the wheel, the arrow keys and the plan on the floor all move you
// along the wall. Touch and trackpads scroll it as they would anything else.
const wall = document.querySelector('[data-wall]'), plan = document.querySelector('.plan');
const wide = matchMedia('(min-width: 860px) and (min-aspect-ratio: 11/10) and (min-height: 480px)');
const items = [...wall.querySelectorAll('[data-plan]')];
let target = null, frame = 0, dot;

const room = () => wall.scrollWidth - wall.clientWidth;
const step = () => {
  const d = target - wall.scrollLeft;
  if (Math.abs(d) < 0.6) { wall.scrollLeft = target; target = null; frame = 0; return; }
  wall.scrollLeft += Math.abs(d) < 6 ? Math.sign(d) : d * 0.24;
  frame = requestAnimationFrame(step);
};
const walk = to => {
  target = Math.max(0, Math.min(room(), to));
  if (calm.matches) { wall.scrollLeft = target; target = null; return; }
  if (!frame) frame = requestAnimationFrame(step);
};
wall.addEventListener('wheel', e => {
  if (!wide.matches || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || room() <= 0) return;
  e.preventDefault();
  // A trackpad moves the wall directly; only the jumps of a mouse wheel are evened out.
  if (e.deltaMode === 0 && Math.abs(e.deltaY) < 50) { target = null; wall.scrollLeft += e.deltaY; return; }
  walk((target ?? wall.scrollLeft) + e.deltaY * (e.deltaMode === 1 ? 32 : 1.25));
}, { passive: false });
addEventListener('pointerdown', () => { target = null; cancelAnimationFrame(frame); frame = 0; });

const left = el => el.getBoundingClientRect().left - wall.getBoundingClientRect().left + wall.scrollLeft;
const centre = el => { const w = el.getBoundingClientRect().width; return left(el) - Math.max(innerWidth * 0.06, (wall.clientWidth - w) / 2); };
addEventListener('keydown', e => {
  if (!wide.matches || e.altKey || e.metaKey || e.ctrlKey || /input|textarea|select|iframe/i.test(document.activeElement?.tagName)) return;
  const dir = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key] ?? (e.key === ' ' && document.activeElement?.tagName !== 'A' ? (e.shiftKey ? -1 : 1) : 0);
  if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); return walk(e.key === 'Home' ? 0 : room()); }
  if (!dir) return;
  e.preventDefault();
  // To the next thing on the wall; through a long text, one screen at a time.
  const from = target ?? wall.scrollLeft, page = wall.clientWidth * 0.72;
  const next = items.map(centre).filter(x => dir > 0 ? x > from + 8 : x < from - 8);
  const to = dir > 0 ? Math.min(...next, from + page) : Math.max(...next, from - page);
  walk(to);
});
// Following a link with the keyboard brings the work it belongs to into view.
wall.addEventListener('focusin', e => { if (wide.matches && e.target.matches(':focus-visible') && e.target !== wall) walk(centre(e.target.closest('[data-plan]') ?? e.target)); });

function lay() {
  // Text panels are as wide as the columns they turned out to need.
  for (const f of wall.querySelectorAll('[data-flow]:not(.short)')) {
    f.style.removeProperty('--w');
    if (!wide.matches) continue;
    f.style.setProperty('--w', getComputedStyle(f).columnWidth);
    f.style.setProperty('--w', Math.ceil(f.scrollWidth) + 'px');
  }
  plan.replaceChildren(); dot = null;
  const total = wall.scrollWidth;
  plan.classList.toggle('still', total <= wall.clientWidth + 2);
  if (!wide.matches) return;
  for (const el of items) {
    const pics = el.dataset.plan === 'text' ? [el] : [...el.querySelectorAll('.frame, .video')];
    const a = left(pics[0] ?? el), last = pics.at(-1) ?? el, b = left(last) + last.getBoundingClientRect().width;
    const i = document.createElement('i');
    i.style.left = a / total * 100 + '%'; i.style.width = (b - a) / total * 100 + '%';
    if (el.dataset.plan === 'text') i.className = 't';
    i.addEventListener('click', () => walk(centre(el)));
    plan.append(i);
  }
  dot = plan.appendChild(document.createElement('b'));
  see();
}
const key = 'wall:' + location.pathname;
function see() {
  if (dot) dot.style.left = (wall.scrollLeft + wall.clientWidth * (wall.scrollLeft / Math.max(1, room()))) / wall.scrollWidth * 100 + '%';
}
let saving;
wall.addEventListener('scroll', () => { see(); clearTimeout(saving); saving = setTimeout(() => { try { sessionStorage.setItem(key, wall.scrollLeft); } catch {} }, 150); }, { passive: true });

lay();
document.fonts?.ready.then(() => {
  lay();
  const nav = performance.getEntriesByType('navigation')[0];
  if (wide.matches && nav && nav.type !== 'navigate') { try { wall.scrollLeft = +sessionStorage.getItem(key) || 0; } catch {} }
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el && wide.matches) wall.scrollLeft = centre(el); }
});
let sizing; addEventListener('resize', () => { clearTimeout(sizing); sizing = setTimeout(lay, 120); });
