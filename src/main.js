import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { fluteLight } from './gl.js';
import { site } from './content.mjs';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, Flip, CustomEase);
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

/* ---------- loader (first visit in a session) ---------- */
// The column mark is drawn in brass on the closed doors of the chambers, the name rises under it,
// and the two doors part on the home page.
function loader() {
  const el = $('.loader');
  if (!root.classList.contains('first-visit') || reduced) {
    root.classList.remove('first-visit');
    return Promise.resolve();
  }
  store('akts-loaded', '1');
  lenis?.stop();
  // a stall while the page loads must not skip the intro
  gsap.ticker.lagSmoothing(500, 33);
  return new Promise((done) => {
    const mk = $('.ld-mark', el);
    const base = $('.mk-base', mk);
    const glyphs = $$('.ld-word .g', el);
    const stage = $('.ld-stage', el);
    gsap.set(base, { fill: 'rgba(245,239,226,0)', stroke: '#cfae7c', strokeWidth: 0.5 });
    gsap.set($('.mk-shadow', mk), { opacity: 0, x: -6 });
    gsap.set(glyphs, { opacity: 0, y: 22 });
    gsap
      .timeline({
        defaults: { ease: 'chamber' },
        onComplete: () => {
          el.style.display = 'none';
          root.classList.remove('first-visit');
          gsap.ticker.lagSmoothing(0);
          lenis?.start();
        },
      })
      .from(base, { drawSVG: '0%', duration: 1.25, ease: 'power2.inOut' }, 0.15)
      .to($('[data-ld-rule]', el), { scaleX: 1, duration: 2.1, ease: 'power1.inOut' }, 0.15)
      .to(glyphs, { opacity: 1, y: 0, duration: 0.8, stagger: 0.025 }, 0.55)
      .to(base, { fill: 'rgba(245,239,226,1)', strokeWidth: 0, duration: 0.7 }, 1.2)
      .to($('.mk-shadow', mk), { opacity: 1, x: 0, duration: 0.8 }, 1.25)
      .to(stage, { opacity: 0, y: -18, duration: 0.5, ease: 'power2.in' }, 2.35)
      .add(done, 2.75)
      .to($('.ld-door-l', el), { xPercent: -101, duration: 1.25, ease: 'lift' }, 2.7)
      .to($('.ld-door-r', el), { xPercent: 101, duration: 1.25, ease: 'lift' }, 2.7);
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
  const items = $$('[data-hero-item]', h);
  const tl = gsap.timeline({ paused: true });
  if (gl) tl.to(gl, { intro: 1, duration: 2.6, ease: 'power2.out' }, 0);
  tl.from(split.words, { yPercent: 120, duration: 1.4, stagger: 0.07, ease: 'expo.out' }, 0.25)
    .to(items, { opacity: 1, duration: 1 }, 0.9)
    .from(items, { y: 30, duration: 1.2, stagger: 0.1 }, 0.9)
    .add(() => brassSheen(split.words), 1.4);
  intro.then(() => tl.play());

  // scroll: the headline drifts and dims
  gsap.to(title, { yPercent: -18, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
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
    .fromTo(items, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.5);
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

/* ---------- statute shelf ---------- */
function shelf() {
  const sec = $('[data-shelf]');
  if (!sec) return;
  const books = $$('.book', sec);
  const slots = $$('.shelf-row li', sec);
  const caption = $('[data-shelf-caption]', sec);
  const act = $('.sc-act', caption);
  const area = $('.sc-area', caption);
  const idle = [act.textContent, area.textContent];
  const say = (a, b) => {
    if (act.textContent === a) return;
    gsap.killTweensOf([act, area]);
    gsap.to([act, area], {
      opacity: 0,
      y: -6,
      duration: 0.18,
      ease: 'power1.in',
      onComplete: () => {
        act.textContent = a;
        area.textContent = b;
        gsap.fromTo([act, area], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05 });
      },
    });
  };
  books.forEach((b) => {
    const on = () => say(b.dataset.act, b.dataset.area);
    b.addEventListener('pointerenter', on);
    b.addEventListener('focus', on);
  });
  const row = $('.shelf-row', sec);
  row.addEventListener('pointerleave', () => say(...idle));
  row.addEventListener('focusout', (e) => !row.contains(e.relatedTarget) && say(...idle));

  // the books are shelved one by one, then the board's brass edge draws under them
  gsap
    .timeline({ scrollTrigger: { trigger: '.shelf-case', start: 'top 78%' } })
    .from(slots, { yPercent: -18, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out' })
    .from('.shelf-board', { scaleX: 0, duration: 1.4, ease: 'expo.out' }, 0.1)
    .from('.shelf-glow', { opacity: 0, duration: 1.6 }, 0.3);

  // a reading lamp follows the pointer along the spines
  if (reduced) return;
  const box = $('.shelf-case', sec);
  const lx = gsap.quickTo(box, '--lx', { duration: 0.9, ease: 'power3' });
  gsap.set(box, { '--lx': 50 });
  box.addEventListener('pointermove', (e) => {
    const r = box.getBoundingClientRect();
    lx(((e.clientX - r.left) / r.width) * 100);
  });
}

/* ---------- engraved decoration and the desk lamp ---------- */
function decor() {
  // guilloche rosette: bands of phase-shifted waves around a circle, like the lathe-work on stamp paper
  const sym = $('#rosette');
  if (sym && $('[data-rosette]')) {
    const wave = (R, amp, k, copies) => {
      let out = '';
      for (let j = 0; j < copies; j++) {
        const ph = (j / copies) * Math.PI * 2;
        let d = '';
        for (let s = 0; s <= 360; s++) {
          const a = (s / 360) * Math.PI * 2;
          const r = R + amp * Math.sin(k * a + ph);
          d += (s ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1);
        }
        out += '<path d="' + d + 'Z"/>';
      }
      return out;
    };
    sym.innerHTML =
      [100, 81, 59, 30, 26].map((r) => '<circle r="' + r + '"/>').join('') + wave(90.5, 7, 24, 5) + wave(70, 9, 12, 6) + wave(44.5, 12, 8, 6);
  }
  $$('[data-rosette]').forEach((r, i) => {
    gsap.from(r, { opacity: 0, scale: 0.86, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: r.parentElement, start: 'top 80%' } });
    if (reduced) return;
    gsap.to(r, { rotate: i % 2 ? -70 : 70, ease: 'none', scrollTrigger: { trigger: r.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
  });

  // the portico is drawn line by line as its section arrives
  $$('[data-portico]').forEach((p) => {
    gsap.from($$('path, circle', p), { drawSVG: '0%', duration: 1.8, stagger: 0.035, ease: 'power2.inOut', scrollTrigger: { trigger: p.parentElement, start: 'top 75%' } });
  });

  // the scales are drawn, then left gently swaying
  $$('[data-scales]').forEach((s) => {
    const sec = s.closest('section');
    gsap.from($$('path, circle', s), { drawSVG: '0%', duration: 1.6, stagger: 0.05, ease: 'power2.inOut', scrollTrigger: { trigger: sec, start: 'top 70%' } });
    if (reduced) return;
    const tilt = { a: -5 };
    const L = $('.sc-pan-l', s),
      R = $('.sc-pan-r', s),
      beam = $('.sc-beam', s);
    const apply = () => {
      const rad = (tilt.a * Math.PI) / 180;
      gsap.set(beam, { rotation: tilt.a, svgOrigin: '200 78' });
      // the pans hang straight down from the beam ends
      gsap.set(L, { x: 138 - 138 * Math.cos(rad), y: -138 * Math.sin(rad) });
      gsap.set(R, { x: 138 * Math.cos(rad) - 138, y: 138 * Math.sin(rad) });
    };
    apply();
    const sway = gsap.to(tilt, { a: 5, duration: 4.5, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: apply, paused: true });
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (st) => (st.isActive ? sway.play() : sway.pause()) });
  });

  // ruled ledger lines drift behind the method cards
  const ledger = $('.ledger');
  if (ledger && !reduced) gsap.to(ledger, { backgroundPositionY: '-170px', ease: 'none', scrollTrigger: { trigger: ledger.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });

  // a pool of lamp light follows the pointer across the paper
  const lamp = $('[data-lamp]');
  if (lamp && !reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lamp.classList.add('is-held');
    const x = gsap.quickTo(lamp, 'x', { duration: 1.6, ease: 'power3' });
    const y = gsap.quickTo(lamp, 'y', { duration: 1.6, ease: 'power3' });
    gsap.set(lamp, { x: innerWidth * 0.7, y: innerHeight * 0.4 });
    addEventListener('pointermove', (e) => (x(e.clientX), y(e.clientY)), { passive: true });
  }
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
  shelf();
  practiceFilter();
  colonnade();
  processTrack();
  tilt();
  photos();
  faq();
  lines();
  decor();
  cursor();
  disclaimer(intro);
  form();
  ScrollTrigger.refresh();
}
boot();
