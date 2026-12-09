import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { COLUMN_DISC, SEAL_SQUARE, SEAL_AT, ARC, ARC_AT } from './marks.js';
import { fluteLight } from './gl.js';
import { site } from './content.mjs';

gsap.registerPlugin(ScrollTrigger, SplitText, MorphSVGPlugin, DrawSVGPlugin, Flip, CustomEase);
CustomEase.create('chamber', 'M0,0 C0.2,0.7 0.1,1 1,1');
CustomEase.create('lift', 'M0,0 C0.65,0 0.1,1 1,1');
gsap.defaults({ ease: 'chamber', duration: 1 });

const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = () => matchMedia('(min-width: 761px)').matches;
const store = (k, v) => {
  try {
    return v === undefined ? sessionStorage.getItem(k) : v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v);
  } catch {
    return null;
  }
};

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.4 }) : window.scrollTo({ top: typeof y === 'number' ? y : 0 }));

/* ---------- logo morph ---------- */
// Each mark has a base shape and a glyph. The three logo directions:
const STAGES = {
  column: { base: COLUMN_DISC, glyph: SEAL_AT },
  seal: { base: SEAL_SQUARE, glyph: SEAL_AT },
  arc: { base: ARC, glyph: ARC_AT },
};
const ORDER = ['column', 'seal', 'arc'];

function morphTo(svg, stage, duration = 1.1) {
  const s = STAGES[stage];
  const tl = gsap.timeline({ onStart: () => svg.setAttribute('data-stage', stage) });
  tl.to($('.mk-base', svg), { morphSVG: { shape: s.base, shapeIndex: 'auto' }, duration, ease: 'expo.inOut' }, 0);
  tl.to($('.mk-glyph', svg), { morphSVG: { shape: s.glyph, shapeIndex: 'auto' }, duration, ease: 'expo.inOut' }, 0);
  return tl;
}

// Marks marked data-cycle morph through the three directions while they are on screen.
function cycleMarks() {
  $$('[data-cycle]').forEach((svg, i) => {
    const hold = svg.dataset.cycle === 'slow' ? 3.4 : 2.4;
    let k = ORDER.indexOf(svg.dataset.stage);
    const loop = gsap.timeline({ repeat: -1, paused: true, delay: i * 0.3 });
    ORDER.forEach(() => {
      k = (k + 1) % 3;
      const next = ORDER[k];
      loop.add(() => morphTo(svg, next), `+=${hold}`);
    });
    loop.to({}, { duration: 1.2 });
    ScrollTrigger.create({ trigger: svg, start: 'top bottom', end: 'bottom top', onToggle: (st) => (st.isActive ? loop.play() : loop.pause()) });
    // hovering the brand jumps to the next direction straight away
    const host = svg.closest('a');
    if (host) host.addEventListener('mouseenter', () => morphTo(svg, ORDER[(ORDER.indexOf(svg.dataset.stage) + 1) % 3], 0.9));
  });
}

/* ---------- loader (first visit in a session) ---------- */
function loader() {
  const el = $('.loader');
  if (!root.classList.contains('first-visit') || reduced) {
    root.classList.remove('first-visit');
    return Promise.resolve();
  }
  store('akts-loaded', '1');
  lenis?.stop();
  return new Promise((done) => {
    const mk = $('.ld-mark', el);
    const base = $('.mk-base', mk);
    const glyphs = $$('.ld-word .g', el);
    const count = $('[data-ld-count]', el);
    const n = { v: 0 };
    gsap.set(base, { fill: 'transparent', stroke: '#a88a63', strokeWidth: 0.6 });
    gsap.set($('.mk-shadow', mk), { opacity: 0, x: -8 });
    gsap.set(glyphs, { opacity: 0, y: 26 });
    const tl = gsap.timeline({ defaults: { ease: 'chamber' } });
    tl.to(n, { v: 100, duration: 4.6, ease: 'power1.inOut', onUpdate: () => (count.textContent = String(Math.round(n.v)).padStart(2, '0')) }, 0)
      .from(base, { drawSVG: '0%', duration: 1.4, ease: 'power2.inOut' }, 0.1)
      .to(base, { fill: '#1f2a44', strokeWidth: 0, duration: 0.6 }, 1.3)
      .to($('.mk-shadow', mk), { opacity: 1, x: 0, duration: 0.8 }, 1.4)
      .to(glyphs, { opacity: 1, y: 0, duration: 0.9, stagger: 0.03 }, 1.2)
      .add(() => morphTo(mk, 'seal', 0.9), 2.3)
      .add(() => morphTo(mk, 'arc', 0.9), 3.3)
      .add(() => morphTo(mk, 'seal', 0.8), 4.2)
      .add(() => {
        // the seal's square opens out into the page
        const r = base.getBoundingClientRect();
        const W = innerWidth,
          H = innerHeight;
        const fill = $('.ld-fill', el);
        gsap.set(fill, { clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px)` });
        gsap.timeline({
          onComplete: () => {
            el.style.display = 'none';
            root.classList.remove('first-visit');
            lenis?.start();
          },
        })
          .to($('.ld-stage', el), { opacity: 0, duration: 0.35 }, 0)
          .to($('.ld-count', el), { opacity: 0, duration: 0.3 }, 0)
          .to(fill, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.9, ease: 'expo.inOut' }, 0.05)
          .add(done, 0.65)
          .to(el, { opacity: 0, duration: 0.5 }, 0.95);
      }, 5.15);
  });
}

/* ---------- iris page transitions ---------- */
function transitions() {
  const iris = $('.iris');
  const disc = $('.iris-disc', iris);
  const mk = $('.iris-mark', iris);
  if (root.classList.contains('arriving')) {
    store('akts-leave', null);
    const at = store('akts-at') || '50% 50%';
    gsap
      .timeline({ onComplete: () => (root.classList.remove('arriving'), gsap.set(iris, { visibility: 'hidden' })) })
      .to(mk, { opacity: 0, scale: 0.8, duration: 0.35 }, 0)
      .fromTo(disc, { clipPath: `circle(150% at ${at})` }, { clipPath: `circle(0% at ${at})`, duration: 1, ease: 'expo.inOut' }, 0.1);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.protocol !== location.protocol) return;
    if (url.pathname === location.pathname && url.hash) return;
    if (url.pathname === location.pathname && url.search === location.search) {
      e.preventDefault();
      scrollTo(0);
      return;
    }
    e.preventDefault();
    if (reduced) return void (location.href = url.href);
    const at = `${((e.clientX / innerWidth) * 100 || 50).toFixed(1)}% ${((e.clientY / innerHeight) * 100 || 50).toFixed(1)}%`;
    store('akts-leave', '1');
    store('akts-at', at);
    closeMenu?.();
    gsap.set(iris, { visibility: 'visible' });
    gsap
      .timeline({ onComplete: () => (location.href = url.href) })
      .fromTo(disc, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 0.85, ease: 'expo.inOut' }, 0)
      .fromTo(mk, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.5 }, 0.45);
  });
  // back/forward cache: never come back to a covered page
  addEventListener('pageshow', (e) => {
    if (e.persisted) {
      gsap.set(iris, { visibility: 'hidden' });
      gsap.set(disc, { clipPath: 'circle(0% at 50% 50%)' });
      store('akts-leave', null);
    }
  });
}

/* ---------- header and menu ---------- */
let closeMenu = null;
function header() {
  const h = $('[data-header]');
  const firstDark = $('main > [data-theme="dark"]:first-child');
  let last = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (st) => {
      const y = st.scroll();
      const limit = firstDark ? firstDark.offsetHeight - 80 : 40;
      h.classList.toggle('is-solid', y > limit);
      h.classList.toggle('is-hidden', y > 300 && y > last && !root.classList.contains('menu-open'));
      last = y;
    },
  });

  const burger = $('[data-burger]');
  const menu = $('[data-menu]');
  const tl = gsap
    .timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo($$('.menu-panels i', menu), { scaleY: 0 }, { scaleY: 1, duration: 0.7, stagger: 0.07, ease: 'expo.inOut' })
    .fromTo($$('.menu-links li', menu), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06 }, 0.35)
    .fromTo($('.menu-foot', menu), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.6);
  const set = (open) => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    open ? (tl.timeScale(1).play(), lenis?.stop()) : (tl.timeScale(1.6).reverse(), lenis?.start());
  };
  burger.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  addEventListener('keydown', (e) => e.key === 'Escape' && root.classList.contains('menu-open') && set(false));
  closeMenu = () => root.classList.contains('menu-open') && set(false);
}

/* ---------- cursor and magnetic buttons ---------- */
function cursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || reduced) return;
  const c = $('.cursor');
  const ring = $('.cursor-ring', c);
  const dot = $('.cursor-dot', c);
  const label = $('.cursor-label', c);
  const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.1 });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.1 });
  addEventListener(
    'pointermove',
    (e) => {
      gsap.set([ring, dot], { opacity: 1 });
      rx(e.clientX), ry(e.clientY), dx(e.clientX), dy(e.clientY);
      const t = e.target.closest?.('[data-cursor], a, button, summary, input, select, textarea');
      const text = t?.dataset?.cursor || '';
      c.classList.toggle('is-label', !!text);
      c.classList.toggle('is-link', !!t && !text);
      if (text) label.textContent = text;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => gsap.to([ring, dot], { opacity: 0 }));

  $$('[data-magnetic]').forEach((b) => {
    const x = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const y = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.25);
      y((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', () => (x(0), y(0)));
  });
}

/* ---------- text reveals ---------- */
function reveals() {
  $$('[data-split]').forEach((el) => {
    const split = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'split-line', wordsClass: 'word' });
    gsap.set(el, { visibility: 'visible' });
    if (el.closest('.phero')) return; // page-hero titles animate with the intro
    gsap.from(split.words, { yPercent: 115, duration: 1.2, stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  $$('[data-reveal]').forEach((el) => {
    if (el.closest('.phero')) return;
    gsap.fromTo(el, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1.1, scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
}

/* ---------- hero (home) ---------- */
function hero(intro) {
  const h = $('.hero');
  if (!h) return;
  const gl = fluteLight($('[data-gl]', h), { reduced });
  const title = $('[data-hero-title]', h);
  const split = SplitText.create(title, { type: 'lines,words', mask: 'lines', linesClass: 'split-line', wordsClass: 'word' });
  gsap.set(title, { visibility: 'visible' });
  const mk = $('.hero-mark', h);
  const items = $$('[data-hero-item]', h);
  const tl = gsap.timeline({ paused: true });
  if (gl) tl.to(gl, { intro: 1, duration: 2.6, ease: 'power2.out' }, 0);
  tl.from(split.words, { yPercent: 120, duration: 1.4, stagger: 0.07, ease: 'expo.out' }, 0.25)
    .to(items, { opacity: 1, duration: 1 }, 0.9)
    .from(items, { y: 30, duration: 1.2, stagger: 0.1 }, 0.9)
    .from($('.mk-base', mk), { drawSVG: '0%', duration: 1.6, ease: 'power2.inOut' }, 0.3)
    .from(mk, { opacity: 0, scale: 0.9, rotate: -8, duration: 1.6 }, 0.3)
    .add(() => brassSheen(split.words), 1.4);
  intro.then(() => tl.play());

  // scroll: the headline drifts and dims, the mark rises
  gsap.to(title, { yPercent: -18, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('[data-hero-mark]', { yPercent: -60, rotate: 14, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });

  // the mark turns gently towards the pointer
  if (!reduced) {
    const rx = gsap.quickTo(mk, 'rotationY', { duration: 1.2, ease: 'power3' });
    const ry = gsap.quickTo(mk, 'rotationX', { duration: 1.2, ease: 'power3' });
    gsap.set('[data-hero-mark]', { perspective: 600 });
    h.addEventListener('pointermove', (e) => {
      rx((e.clientX / innerWidth - 0.5) * 30);
      ry(-(e.clientY / innerHeight - 0.5) * 24);
    });
  }
}

// A band of brass light passes over the headline every few seconds.
function brassSheen(words) {
  if (reduced) return;
  gsap
    .timeline({ repeat: -1, repeatDelay: 4.5 })
    .fromTo(words, { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 1.8, stagger: 0.12, ease: 'power2.inOut' });
}

// Page heroes on inner pages
function pageHero(intro) {
  const h = $('.phero');
  if (!h) return;
  const gl = fluteLight($('[data-gl]', h), { reduced });
  const words = $$('.phero-title .word', h);
  const items = $$('.phero [data-reveal]', h);
  const tl = gsap.timeline({ paused: true });
  if (gl) tl.to(gl, { intro: 1, duration: 2.2, ease: 'power2.out' }, 0);
  tl.from(words, { yPercent: 120, duration: 1.3, stagger: 0.06, ease: 'expo.out' }, 0.2)
    .fromTo(items, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.5)
    .from($('.phero-mark .mk-base', h), { drawSVG: '0%', duration: 1.4, ease: 'power2.inOut' }, 0.3);
  intro.then(() => tl.play());
  gsap.to($('.phero-inner', h), { yPercent: -14, opacity: 0.4, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
}

/* ---------- ticker ---------- */
function ticker() {
  const track = $('[data-ticker]');
  if (!track) return;
  const row = track.children[0];
  let x = 0,
    boost = 0;
  if (lenis) lenis.on('scroll', ({ velocity }) => (boost = Math.min(Math.abs(velocity) * 0.6, 14)));
  gsap.ticker.add(() => {
    x -= 0.6 + boost;
    boost *= 0.92;
    const w = row.offsetWidth;
    if (-x >= w) x += w;
    gsap.set(track, { x });
  });
}

/* ---------- statement: words light up as you read ---------- */
function statement() {
  const el = $('[data-words]');
  if (!el) return;
  const split = SplitText.create(el, { type: 'words', wordsClass: 'word' });
  gsap.to(split.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  const sec = el.closest('.statement');
  // forum rules draw in, one tier after another
  $$('.sf-line', sec).forEach((l, i) =>
    gsap.from(l, { scaleX: 0, duration: 1.4, delay: i * 0.15, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 90%' } }),
  );
  if (reduced) return;
  const st = { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true };
  gsap.to('[data-st-ring]', { rotate: 220, ease: 'none', scrollTrigger: st });
  gsap.fromTo('[data-st-water]', { xPercent: 8 }, { xPercent: -22, ease: 'none', scrollTrigger: st });
  if (desktop()) gsap.from('[data-st-frame]', { x: -40, y: 40, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
}

/* ---------- story: the logo morphs through its three directions ---------- */
function story() {
  const sec = $('[data-story]');
  if (!sec) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const svg = $('[data-story-mark]', sec);
    const base = $('.mk-base', svg);
    const glyph = $('.mk-glyph', svg);
    const shadow = $('.mk-shadow', svg);
    const chapters = $$('.chapter', sec);
    const dots = $$('.story-dots li', sec);
    $$('path', svg).forEach((p) => (p.style.transition = 'none'));
    gsap.set(glyph, { opacity: 0, fill: '#f5efe2' });
    gsap.set(chapters.slice(1), { opacity: 0, y: 40 });
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut', duration: 1 },
      scrollTrigger: {
        trigger: sec,
        pin: '.story-pin',
        start: 'top top',
        end: '+=220%',
        scrub: 0.8,
        onUpdate: (st) => {
          const i = Math.min(2, Math.floor(st.progress * 2.999 + 0.25));
          dots.forEach((d, j) => d.classList.toggle('on', j === i));
        },
      },
    });
    tl.to({}, { duration: 0.4 })
      // column -> seal
      .to(base, { morphSVG: { shape: STAGES.seal.base, shapeIndex: 'auto' } })
      .to(shadow, { opacity: 0, x: -10, duration: 0.5 }, '<')
      .to(glyph, { opacity: 1, duration: 0.5 }, '<0.5')
      .to('.story-ring', { rotate: 120 }, '<-0.5')
      .to(chapters[0], { opacity: 0, y: -40, duration: 0.5 }, '<')
      .to(chapters[1], { opacity: 1, y: 0, duration: 0.5 }, '<0.5')
      .to({}, { duration: 0.5 })
      // seal -> arc
      .to(base, { morphSVG: { shape: STAGES.arc.base, shapeIndex: 'auto' } })
      .to(glyph, { morphSVG: { shape: STAGES.arc.glyph, shapeIndex: 'auto' }, fill: '#1f2a44' }, '<')
      .to('.story-ring', { rotate: 240 }, '<')
      .to(chapters[1], { opacity: 0, y: -40, duration: 0.5 }, '<')
      .to(chapters[2], { opacity: 1, y: 0, duration: 0.5 }, '<0.5')
      .to({}, { duration: 0.4 });
    return () => gsap.set(chapters, { clearProps: 'all' });
  });
}

/* ---------- practice filter (Flip) ---------- */
function practiceFilter() {
  const grid = $('[data-flip-grid]');
  if (!grid) return;
  const cards = $$('.pc:not([data-cta-tile])', grid);
  const cta = $('[data-cta-tile]', grid);
  // the contact tile spans whatever cells are left in the last row
  const fitCta = () => {
    if (!cta) return;
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const n = cards.filter((c) => !c.classList.contains('is-hidden')).length % cols;
    cta.style.gridColumn = `span ${n ? cols - n : cols}`;
  };
  fitCta();
  addEventListener('resize', fitCta);
  gsap.from([...cards, cta].filter(Boolean), { opacity: 0, y: 60, duration: 1.1, stagger: { each: 0.07, grid: 'auto' }, scrollTrigger: { trigger: grid, start: 'top 85%' } });
  $$('[data-filter]').forEach((b) =>
    b.addEventListener('click', () => {
      const f = b.dataset.filter;
      $$('[data-filter]').forEach((x) => x.setAttribute('aria-selected', x === b));
      const state = Flip.getState([...cards, cta].filter(Boolean));
      cards.forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.group !== f));
      fitCta();
      Flip.from(state, {
        duration: 0.8,
        ease: 'expo.inOut',
        absolute: true,
        scale: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.7 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.5 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    }),
  );
}

/* ---------- courts colonnade ---------- */
function colonnade() {
  $$('[data-colonnade]').forEach((c) => {
    const shafts = $$('.col-shaft', c);
    const texts = $$('.col-text', c);
    const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 75%' } });
    tl.from(shafts, { scaleY: 0, duration: 1.6, stagger: 0.18, ease: 'expo.out' })
      .from(texts, { opacity: 0, y: 30, duration: 1, stagger: 0.18 }, 0.5);
    const line = $('.col-line path', c);
    if (line) gsap.from(line, { drawSVG: '0%', ease: 'none', scrollTrigger: { trigger: c, start: 'top 70%', end: 'bottom 60%', scrub: true } });
  });
}

/* ---------- process: horizontal on desktop ---------- */
function processTrack() {
  const sec = $('[data-process]');
  if (!sec) return;
  const track = $('[data-process-track]', sec);
  const bar = $('[data-process-bar]', sec);
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap
      .timeline({ scrollTrigger: { trigger: sec, pin: '.process-pin', start: 'top top', end: () => `+=${dist() + innerHeight * 0.3}`, scrub: 0.6, invalidateOnRefresh: true } })
      .to(track, { x: () => -dist(), ease: 'none' }, 0)
      .to(bar, { scaleX: 1, ease: 'none' }, 0);
  });
  mm.add('(max-width: 760px)', () => {
    gsap.from($$('.step', sec), { opacity: 0, y: 40, stagger: 0.1, scrollTrigger: { trigger: track, start: 'top 85%' } });
  });
}

/* ---------- advocates: tilt ---------- */
function tilt() {
  if (reduced) return;
  $$('[data-tilt]').forEach((card) => {
    const f = $('.adv-frame', card);
    const rx = gsap.quickTo(f, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(f, 'rotationY', { duration: 0.8, ease: 'power3' });
    card.addEventListener('pointermove', (e) => {
      const r = f.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 12);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    });
    card.addEventListener('pointerleave', () => (rx(0), ry(0)));
    gsap.from(f, { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: card, start: 'top 85%' } });
    gsap.from($('img', f), { scale: 1.25, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
    gsap.from($('.adv-mark', f), { opacity: 0, rotate: -30, duration: 1.2, delay: 0.8, scrollTrigger: { trigger: card, start: 'top 85%' } });
  });
}

/* ---------- about photos: curtain reveal and parallax ---------- */
function photos() {
  $$('.ap').forEach((fig, i) => {
    const box = $('.ap-img', fig);
    gsap.from(box, { clipPath: 'inset(0 0 100% 0)', duration: 1.6, delay: i * 0.2, ease: 'expo.inOut', scrollTrigger: { trigger: fig, start: 'top 85%' } });
    gsap.from($('img', box), { scale: 1.3, duration: 2.2, delay: i * 0.2, ease: 'expo.out', scrollTrigger: { trigger: fig, start: 'top 85%' } });
    if (!reduced && desktop())
      gsap.to(fig, { yPercent: +fig.dataset.parallax, ease: 'none', scrollTrigger: { trigger: fig.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- FAQ: animated details ---------- */
function faq() {
  $$('.qa').forEach((d) => {
    const s = $('summary', d);
    const a = $('.qa-a', d);
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) {
        gsap.to(a, { height: 0, duration: 0.5, ease: 'power3.inOut', onComplete: () => ((d.open = false), gsap.set(a, { clearProps: 'height' }), ScrollTrigger.refresh()) });
      } else {
        d.open = true;
        gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.6, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
      }
    });
  });
}

/* ---------- details: timeline line, footer signature ---------- */
function lines() {
  $$('[data-timeline]').forEach((t) => {
    gsap.from($('.tl-line path', t), { drawSVG: '0%', ease: 'none', scrollTrigger: { trigger: t, start: 'top 75%', end: 'bottom 60%', scrub: true } });
  });
  const sign = $('.sign-name');
  if (sign) {
    gsap.from($$('.g', sign), { drawSVG: '0%', duration: 2.4, stagger: 0.05, ease: 'power2.inOut', scrollTrigger: { trigger: sign, start: 'top 95%' } });
  }
  $$('.cta-title').forEach((t) => gsap.from('.cta-glow', { scale: 0.4, opacity: 0, duration: 2, scrollTrigger: { trigger: t, start: 'top 85%' } }));
  const top = $('[data-to-top]');
  if (top) top.addEventListener('click', () => scrollTo(0));
}

/* ---------- disclaimer (Bar Council) ---------- */
function disclaimer(intro) {
  const box = $('[data-disclaimer]');
  const agreeKey = 'akts-agree';
  let agreed = false;
  try {
    agreed = localStorage.getItem(agreeKey) === '1';
  } catch {}
  const open = () => {
    box.hidden = false;
    lenis?.stop();
    gsap.fromTo($('.dc-card', box), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 });
    gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    $('[data-disclaimer-agree]', box).focus({ preventScroll: true });
  };
  $('[data-disclaimer-agree]', box).addEventListener('click', () => {
    try {
      localStorage.setItem(agreeKey, '1');
    } catch {}
    gsap.to(box, { opacity: 0, duration: 0.4, onComplete: () => ((box.hidden = true), lenis?.start()) });
  });
  $$('[data-disclaimer-open]').forEach((b) => b.addEventListener('click', open));
  if (!agreed) intro.then(() => setTimeout(open, 900));
}

/* ---------- contact form ---------- */
function form() {
  const f = $('[data-form]');
  if (!f) return;
  const status = $('[data-form-status]', f);
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', f).forEach((i) => {
      const bad = !i.value.trim() || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 10);
      i.closest('.field').classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) {
      status.textContent = 'Please fill in the highlighted fields.';
      gsap.fromTo(f, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
      return;
    }
    const d = Object.fromEntries(new FormData(f));
    const text = `Enquiry for the ${site.firm}\n\nName: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email || '-'}\nArea: ${d.area}\n\n${d.message}`;
    if (site.whatsapp) {
      open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      status.textContent = 'Thank you. WhatsApp has opened with your message ready to send.';
    } else if (site.email) {
      location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Consultation request: ${d.area}`)}&body=${encodeURIComponent(text)}`;
      status.textContent = 'Thank you. Your email app has opened with your message ready to send.';
    } else {
      status.textContent = 'Thank you. Online enquiries open shortly. In the meantime, please contact the chambers directly.';
    }
  });
}

/* ---------- boot ---------- */
async function boot() {
  transitions();
  header();
  const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1800))]);
  const intro = loader();
  await fonts;
  reveals();
  hero(intro);
  pageHero(intro);
  ticker();
  statement();
  story();
  practiceFilter();
  colonnade();
  processTrack();
  tilt();
  photos();
  faq();
  lines();
  cycleMarks();
  cursor();
  disclaimer(intro);
  form();
  ScrollTrigger.refresh();
}
boot();
