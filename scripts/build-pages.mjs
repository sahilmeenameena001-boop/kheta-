// Generates every HTML page from src/content.mjs and writes pages.json for Vite.
// Run with `npm run pages` (also runs automatically before `npm run dev` and `npm run build`).
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { site, intro, statement, forumStrip, courts, forums, values, chapters, process, groups, practice, counsel, about, faqs, disclaimer } from '../src/content.mjs';
import { COLUMN_DISC, COLUMN_SHADOW, SEAL_SQUARE, SEAL_AT, ARC, ARC_AT, NAME, NAME_VIEWBOX, CHAMBERS, CHAMBERS_VIEWBOX } from '../src/marks.js';

const ROOT = join(import.meta.dirname, '..');
const YEAR = new Date().getFullYear();
const FONTS = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/* ---------- marks and lettering ---------- */
const SHAPES = { column: [COLUMN_DISC, SEAL_AT], seal: [SEAL_SQUARE, SEAL_AT], arc: [ARC, ARC_AT] };
// A morphing mark. JS (src/marks-motion.js) morphs .mk-base and .mk-glyph between the three directions.
const mark = (stage = 'column', cls = '', attrs = '') => {
  const [base, glyph] = SHAPES[stage];
  return `<svg class="mk ${cls}" viewBox="0 0 100 100" data-stage="${stage}" aria-hidden="true"${attrs}><path class="mk-shadow" d="${COLUMN_SHADOW}"/><path class="mk-base" d="${base}"/><path class="mk-glyph" d="${glyph}"/></svg>`;
};
// Lettering is defined once per page (in the footer signature and a hidden <defs>) and reused with <use>.
const round = (d) => d.replace(/(\.\d)\d+/g, '$1');
const glyphUses = (vb, paths, id, cls, label) =>
  `<svg class="${cls}" viewBox="${vb}" role="img" aria-label="${esc(label)}">${paths.map((_, i) => `<use class="g" href="#${id}-${i}"/>`).join('')}</svg>`;
const wordmark = (cls = '') =>
  `<span class="wordmark ${cls}">${glyphUses(CHAMBERS_VIEWBOX, CHAMBERS, 'ch', 'wm-chambers', 'Chambers of')}${glyphUses(NAME_VIEWBOX, NAME, 'nm', 'wm-name', site.name)}</span>`;
const sprite = () =>
  `<svg class="sprite" width="0" height="0" aria-hidden="true"><defs>${CHAMBERS.map((d, i) => `<path id="ch-${i}" d="${round(d)}"/>`).join('')}<symbol id="seal" viewBox="0 0 100 100"><path d="${SEAL_SQUARE}"/><path class="s-at" d="${SEAL_AT}"/></symbol></defs></svg>`;
const sealUse = (cls) => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><use href="#seal"/></svg>`;

const arrow = `<svg class="ic-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const roll = (t) => `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
const btn = (href, label, variant = 'solid') => `<a class="btn btn-${variant}" href="${href}" data-magnetic>${roll(label)}<span class="btn-ic">${arrow}</span></a>`;
const eyebrow = (text, n) => `<p class="eyebrow" data-reveal>${n ? `<span class="eb-n">${n}</span>` : ''}<span class="eb-t">${text}</span></p>`;
const title = (tag, html, cls = '') => `<${tag} class="title ${cls}" data-split>${html}</${tag}>`;

const NAV = [
  ['/', 'Home'],
  ['/about/', 'About'],
  ['/practice/', 'Practice'],
  ['/contact/', 'Contact'],
];


/* ---------- legal procedures are written as proper nouns ---------- */
// Longest phrases first, so "Special Leave Petitions (Criminal)" wins over "Special Leave Petitions".
const PROCEDURES = [
  'criminal miscellaneous petitions', 'criminal miscellaneous cases', 'criminal miscellaneous matters', 'criminal miscellaneous applications',
  'special leave petitions', 'special leave petition', 'transfer petitions', 'transfer petition', 'review petitions', 'review petition',
  'writ petitions', 'writ petition', 'quashing petitions', 'quashing petition', 'criminal petitions', 'criminal petition',
  'arbitration petitions', 'arbitration petition', 'arbitration proceedings', 'arbitral proceedings', 'execution applications', 'execution application',
  'bail applications', 'bail application', 'anticipatory bail', 'regular bail', 'interim bail', 'interim relief', 'original applications', 'original application',
  'criminal appeals', 'criminal appeal', 'civil appeals', 'civil appeal', 'insolvency appeals', 'arbitration appeals',
  'criminal trials', 'criminal trial', 'criminal litigation', 'civil litigation', 'miscellaneous litigation', 'civil proceedings', 'commercial recovery',
  'recovery of commercial debts', 'enforcement of contracts', 'enforcement of contractual obligations', 'specific performance',
  'appointment of arbitrators', 'enforcement and challenge of arbitral awards', 'enforcement and challenge of awards',
  'counter-affidavits', 'counter-affidavit', 'rejoinders', 'status reports', 'status report', 'final hearing', 'oral arguments',
  'cheque bounce', 'insolvency', 'company law', 'arbitration', 'execution', 'quashing', 'bail', 'service matters', 'matrimonial disputes',
  'parole', 'mediation', 'divorce', 'maintenance', 'child custody', 'domestic violence', 'legal notice', 'injunctions', 'recovery suits',
].sort((a, b) => b.length - a.length);
const SMALL = new Set(['and', 'of', 'in', 'the', 'to', 'for', 'on', 'under']);
const proper = (m) =>
  m.replace(/[A-Za-z]+/g, (w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w === w.toUpperCase() && w.length > 1 ? w : w[0].toUpperCase() + w.slice(1)));
const PROC_RE = new RegExp(String.raw`(?<![\w-])(` + PROCEDURES.map((p) => p.replace(/-/g, String.raw`\-`).replace(/ /g, String.raw`\s+`)).join('|') + String.raw`)(?![\w-])`, 'gi');
// Applies to visible text in <body> only: never to tags, attributes, scripts or SVG.
function capitaliseProcedures(html) {
  const at = html.indexOf('<body');
  let skip = 0;
  const body = html.slice(at).split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      if (/^<(script|style|svg)\b/i.test(part) && !part.endsWith('/>')) skip++;
      else if (/^<\/(script|style|svg)>/i.test(part)) skip = Math.max(0, skip - 1);
      return part;
    }
    return skip ? part : part.replace(PROC_RE, proper);
  });
  return html.slice(0, at) + body.join('');
}

/* ---------- shared chrome ---------- */
function head({ title: t, description, path }) {
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#14213d">
<link rel="canonical" href="${site.url}${path}">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<script>(function(d){d.classList.add('js');try{var s=sessionStorage;if(!s.getItem('akts-loaded'))d.classList.add('first-visit');if(s.getItem('akts-leave'))d.classList.add('arriving');}catch(e){}})(document.documentElement)</script>
<script type="module" src="/src/main.js"></script>
</head>`;
}

const chrome = () => `${sprite()}
<div class="loader" aria-hidden="true">
  <div class="ld-fill"></div>
  <div class="ld-stage">
    ${mark('column', 'ld-mark')}
    ${wordmark('ld-word')}
  </div>
  <p class="ld-count"><span data-ld-count>00</span></p>
</div>
<div class="iris" aria-hidden="true"><div class="iris-disc"></div>${mark('seal', 'iris-mark')}</div>
<div class="cursor" aria-hidden="true"><div class="cursor-ring"><span class="cursor-label"></span></div><div class="cursor-dot"></div></div>
<div class="flutes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>`;

function header(path) {
  const on = (href) => (href === '/' ? path === '/' : path.startsWith(href));
  return `
<header class="header" data-header>
  <div class="header-inner">
    <a class="brand" href="/" aria-label="${esc(site.firm)}, home">${mark('column', 'brand-mark', ' data-cycle')}${wordmark()}</a>
    <nav class="nav" aria-label="Main">
      ${NAV.map(([href, label]) => `<a href="${href}"${on(href) ? ' aria-current="page"' : ''}>${roll(label)}</a>`).join('')}
    </nav>
    <a class="btn btn-small header-cta" href="/contact/" data-magnetic>${roll('Consult the chambers')}<span class="btn-ic">${arrow}</span></a>
    <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" data-burger><span></span><span></span></button>
  </div>
</header>
<div class="menu" data-menu aria-hidden="true">
  <div class="menu-panels"><i></i><i></i><i></i></div>
  <div class="menu-inner">
    <ol class="menu-links">
      ${NAV.map(([href, label], i) => `<li><a href="${href}"><span class="ml-n">${ROMAN[i]}</span><span class="ml-t">${label}</span></a></li>`).join('')}
    </ol>
    <div class="menu-foot">
      ${mark('seal', 'menu-mark')}
      <p>${esc(site.descriptor)}<br>${esc(site.city)}</p>
    </div>
  </div>
</div>`;
}

const contactLines = () =>
  [
    site.phone && `<a href="tel:${site.phone.replace(/\s/g, '')}">${esc(site.phone)}</a>`,
    site.email && `<a href="mailto:${site.email}">${esc(site.email)}</a>`,
    site.address && `<span>${esc(site.address)}</span>`,
  ]
    .filter(Boolean)
    .join('');

function footer() {
  return `
<section class="cta" data-theme="dark">
  <div class="cta-glow" aria-hidden="true"></div>
  <div class="wrap cta-inner">
    ${mark('seal', 'cta-mark', ' data-cycle="slow"')}
    ${title('h2', 'Speak to the <em>chambers.</em>', 'cta-title')}
    <p class="cta-text" data-reveal>Tell us what has happened. Discretion is one of the values the chambers works by: a first conversation stays within the chambers.</p>
    <div class="cta-actions" data-reveal>${btn('/contact/', 'Request a consultation', 'brass')}</div>
  </div>
</section>
<footer class="footer" data-theme="dark">
  <div class="wrap">
    <div class="footer-top">
      <a class="footer-brand" href="/" aria-label="${esc(site.firm)}, home">${mark('column', 'footer-mark')}${wordmark('footer-word')}</a>
      <nav class="footer-nav" aria-label="Footer">
        <p class="fn-h">Chambers</p>
        ${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}
      </nav>
      <nav class="footer-nav" aria-label="Practice areas">
        <p class="fn-h">Practice</p>
        ${practice.map((p) => `<a href="/practice/${p.slug}/">${esc(p.title)}</a>`).join('')}
      </nav>
      <div class="footer-nav">
        <p class="fn-h">Courts</p>
        ${forums.map(([n]) => `<span>${esc(n)}</span>`).join('')}
        ${contactLines() ? `<p class="fn-h fn-gap">Contact</p>${contactLines()}` : `<span class="fn-gap">${esc(site.city)}</span>`}
      </div>
    </div>
    <div class="footer-sign" aria-hidden="true"><svg class="sign-name" viewBox="${NAME_VIEWBOX}">${NAME.map((d, i) => `<path class="g" id="nm-${i}" d="${round(d)}"/>`).join('')}</svg></div>
    <div class="footer-bottom">
      <p>© ${YEAR} ${esc(site.firm)}</p>
      <p class="footer-note">This website is for information only and is not advertising or solicitation, as required by the Bar Council of India. Nothing here is legal advice. <button type="button" class="link-btn" data-disclaimer-open>Read the disclaimer</button></p>
      <button type="button" class="to-top" data-to-top aria-label="Back to top">${arrow}</button>
    </div>
  </div>
</footer>
<div class="disclaimer" data-disclaimer role="dialog" aria-modal="true" aria-labelledby="dc-title" hidden>
  <div class="dc-card">
    ${mark('arc', 'dc-mark')}
    <h2 id="dc-title">Disclaimer</h2>
    <p>${disclaimer[0]}</p>
    <ul>${disclaimer.slice(1).map((d) => `<li>${d}</li>`).join('')}</ul>
    <button type="button" class="btn btn-solid" data-disclaimer-agree>${roll('I agree')}<span class="btn-ic">${arrow}</span></button>
  </div>
</div>`;
}

const page = (meta, body) =>
  capitaliseProcedures(`${head(meta)}
<body data-page="${meta.id}">
${chrome()}
${header(meta.path)}
<div class="smooth">
<main id="main">
${body}
</main>
${footer()}
</div>
</body>
</html>
`);

/* ---------- sections ---------- */
const practiceCard = (p, i) => `
<a class="pc" href="/practice/${p.slug}/" data-group="${p.group}" data-cursor="Read">
  <span class="pc-n">${pad(i + 1)}</span>
  <span class="pc-group">${groups.find(([k]) => k === p.group)[1]}</span>
  <h3 class="pc-title">${esc(p.title)}</h3>
  <p class="pc-tag">${esc(p.tagline)}</p>
  <p class="pc-text">${esc(p.short)}</p>
  <span class="pc-more">${roll('Read more')}${arrow}</span>
  <span class="pc-flutes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
</a>`;

const practiceGrid = (head = true) => `
<section class="practice" id="practice">
  <div class="wrap">
    ${
      head
        ? `<div class="sec-head">
      ${eyebrow('Practice', 'III')}
      ${title('h2', 'Where we <em>practise.</em>')}
    </div>`
        : ''
    }
    <div class="filters" role="tablist" aria-label="Filter practice areas" data-reveal>
      ${groups.map(([k, label], i) => `<button type="button" role="tab" class="filter" data-filter="${k}" aria-selected="${i === 0}">${label}<sup>${k === 'all' ? practice.length : practice.filter((p) => p.group === k).length}</sup></button>`).join('')}
    </div>
    <div class="pc-grid" data-flip-grid>
      ${practice.map(practiceCard).join('')}
      <a class="pc pc-cta" href="/contact/" data-cta-tile data-cursor="Talk">
        ${mark('seal', 'pc-cta-mark', ' data-cycle="slow"')}
        <span class="pc-group">Not listed?</span>
        <h3 class="pc-title">Your matter, <em>heard first.</em></h3>
        <p class="pc-text">If your matter is not listed here, tell us what has happened. A first conversation stays within the chambers.</p>
        <span class="pc-more">${roll('Speak to the chambers')}${arrow}</span>
      </a>
    </div>
  </div>
</section>`;

const colonnade = () => `
<section class="courts" data-theme="dark">
  <div class="wrap">
    <div class="sec-head">
      ${eyebrow('Forums', 'IV')}
      ${title('h2', 'One brief, <em>every tier.</em>')}
      <p class="sec-lede" data-reveal>We take a matter from the court where it begins to the court where it ends, so the strategy never changes hands.</p>
    </div>
    <div class="colonnade" data-colonnade>
      <svg class="col-line" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path d="M60 360 C 260 360, 300 250, 500 230 S 800 60, 950 40"/></svg>
      ${courts
        .map(
          (c, i) => `
      <article class="col" style="--h:${45 + i * 25}%;--hp:${110 + i * 60}px">
        <div class="col-shaft" aria-hidden="true"><span class="col-capital"></span><span class="col-body"></span><span class="col-base"></span></div>
        <div class="col-text">
          <p class="col-tier">${c.tier}</p>
          <h3>${esc(c.name)}</h3>
          <p>${esc(c.note)}</p>
        </div>
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>`;

const processSection = () => `
<section class="process" data-process>
  <div class="process-pin">
    <div class="wrap process-head">
      ${eyebrow('Method', 'V')}
      ${title('h2', 'The way <em>we work.</em>')}
      <div class="process-bar" aria-hidden="true"><i data-process-bar></i></div>
    </div>
    <div class="process-track" data-process-track>
      ${process
        .map(
          (s, i) => `
      <article class="step">
        <p class="step-n">${ROMAN[i]}</p>
        <h3>${esc(s.t)}</h3>
        <p>${esc(s.d)}</p>
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>`;

const counselSection = () => `
<section class="counsel">
  <div class="wrap">
    <div class="sec-head">
      ${eyebrow('Counsel', 'VI')}
      ${title('h2', 'The <em>advocates.</em>')}
    </div>
    <div class="counsel-grid">
      ${counsel
        .map(
          (c) => `
      <article class="advocate" data-tilt>
        <div class="adv-frame">
          <img src="/images/${c.photo}.webp" alt="${esc(c.name)}, Advocate, in court robes" width="900" height="1035" loading="lazy" decoding="async">
          <span class="adv-shade" aria-hidden="true"></span>
          ${mark('arc', 'adv-mark')}
        </div>
        <div class="adv-text">
          <h3>${esc(c.name)}</h3>
          <p class="adv-role">${esc(c.role)}</p>
          <ul class="adv-notes">${c.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
          ${c.link ? `<a class="adv-link" href="${c.link[1]}" target="_blank" rel="noopener">${roll(c.link[0])}${arrow}</a>` : ''}
        </div>
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>`;

const faqSection = () => `
<section class="faq">
  <div class="wrap faq-grid">
    <div class="sec-head">
      ${eyebrow('Questions', 'VII')}
      ${title('h2', 'Before you <em>call.</em>')}
    </div>
    <div class="faq-list">
      ${faqs
        .map(
          ([q, a]) => `
      <details class="qa" data-reveal>
        <summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary>
        <div class="qa-a"><p>${esc(a)}</p></div>
      </details>`,
        )
        .join('')}
    </div>
  </div>
</section>`;

const pageHero = (kicker, h1, lede, crumbs = []) => `
<section class="phero" data-theme="dark">
  <canvas class="hero-gl" data-gl aria-hidden="true"></canvas>
  <div class="wrap phero-inner">
    <nav class="crumbs" aria-label="Breadcrumb" data-reveal><a href="/">Home</a>${crumbs.map(([h, l]) => (h ? `<a href="${h}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`)).join('')}</nav>
    ${eyebrow(kicker)}
    <h1 class="title phero-title" data-split>${h1}</h1>
    ${lede ? `<p class="phero-lede" data-reveal>${lede}</p>` : ''}
  </div>
  ${mark('column', 'phero-mark', ' data-cycle="slow"')}
</section>`;

const forumList = () => `
<section class="forums">
  <div class="wrap forums-grid">
    <div>
      ${eyebrow('Where we appear', '')}
      ${title('h2', 'Courts & <em>jurisdiction.</em>')}
    </div>
    <dl class="info-list" data-reveal>
      ${forums.map(([n, w]) => `<div><dt>${esc(n)}</dt><dd>${esc(w)}</dd></div>`).join('')}
    </dl>
  </div>
</section>`;

/* ---------- pages ---------- */
const pages = [];
const add = (path, meta, body) => pages.push({ path, html: page({ ...meta, path }, body) });

add(
  '/',
  {
    id: 'home',
    title: `${site.firm} | ${site.descriptor}, ${site.city}`,
    description: `${site.firm}: advocates in ${site.city} practising before the Supreme Court of India, the High Court and the District Courts.`,
  },
  `
<section class="hero" data-theme="dark">
  <canvas class="hero-gl" data-gl aria-hidden="true"></canvas>
  <div class="hero-vignette" aria-hidden="true"></div>
  <div class="wrap hero-inner">
    <p class="hero-kicker" data-hero-item><span class="hk-line"></span>${esc(site.descriptor)} · ${esc(site.city)}</p>
    <h1 class="hero-title" data-hero-title>Litigation. Appeals. <em>Arbitration.</em></h1>
    <div class="hero-foot">
      <p class="hero-lede" data-hero-item>${esc(intro)}</p>
      <div class="hero-actions" data-hero-item>${btn('/contact/', 'Request a consultation', 'brass')}${btn('/practice/', 'Practice areas', 'ghost')}</div>
    </div>
  </div>
  <div class="hero-mark-wrap" data-hero-mark>${mark('column', 'hero-mark')}</div>
  <div class="hero-courts" data-hero-item>
    ${forumStrip.map((c) => `<span>${esc(c)}</span>`).join('<i aria-hidden="true"></i>')}
  </div>
  <a class="scroll-cue" href="#statement" aria-label="Scroll to content"><span></span></a>
</section>

<section class="ticker" aria-label="Practice areas">
  <div class="ticker-track" data-ticker>
    ${[0, 1]
      .map(
        (k) =>
          `<div class="ticker-row"${k ? ' aria-hidden="true"' : ''}>${practice.map((p) => `<span>${esc(p.title)}</span>${sealUse('ticker-mark')}`).join('')}</div>`,
      )
      .join('')}
  </div>
</section>

<section class="statement" id="statement">
  <div class="st-watermark" aria-hidden="true" data-st-water>Kheta <em>&amp;</em> Srivastava</div>
  <div class="wrap st-grid">
    <div class="st-visual">
      <span class="st-frame" aria-hidden="true" data-st-frame></span>
      ${counsel
        .map(
          (c, i) =>
            `<figure class="ap st-ph st-ph-${i}" data-parallax="${i ? 16 : -6}"><div class="ap-img"><img src="/images/${c.office}.webp" alt="${esc(c.name)} in chambers" width="900" height="1125" loading="lazy" decoding="async"></div><figcaption>${esc(c.name)}</figcaption></figure>`,
        )
        .join('')}
      <div class="st-badge" aria-hidden="true">
        <svg class="st-ring" viewBox="0 0 200 200" data-st-ring><defs><path id="st-circ" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/></defs><text><textPath href="#st-circ" textLength="500">Chambers · Kheta &amp; Srivastava · New Delhi ·</textPath></text></svg>
        ${mark('seal', 'st-seal', ' data-cycle="slow"')}
      </div>
    </div>
    <div class="st-copy">
      ${eyebrow('The chambers', 'I')}
      <p class="statement-text" data-words>${esc(statement).replace(/\*(.+?)\*/g, '<em>$1</em>')}</p>
      <ol class="st-forums">
        ${forumStrip.map((c, i) => `<li data-reveal><span class="sf-n">${ROMAN[2 - i]}</span><span class="sf-t">${esc(c)}</span><span class="sf-line" aria-hidden="true"></span></li>`).join('')}
      </ol>
      <div class="statement-foot" data-reveal>${btn('/about/', 'About the chambers', 'line')}</div>
    </div>
  </div>
</section>

<section class="story" data-story>
  <div class="story-pin">
    <div class="wrap story-grid">
      <div class="story-visual">
        <div class="story-ring" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96"/></svg></div>
        ${mark('column', 'story-mark', ' data-story-mark')}
        <ol class="story-dots" aria-hidden="true">${chapters.map((c, i) => `<li${i ? '' : ' class="on"'}>${ROMAN[i]}</li>`).join('')}</ol>
      </div>
      <div class="story-text">
        ${eyebrow('Three marks, one practice', 'II')}
        <div class="story-chapters">
          ${chapters
            .map(
              (c, i) => `
          <article class="chapter${i ? '' : ' on'}" data-chapter="${c.mark}">
            <div class="chapter-sticky">${mark(c.mark, 'chapter-mark')}</div>
            <p class="chapter-kicker">${esc(c.kicker)}</p>
            <h3 class="chapter-title">${esc(c.title)}</h3>
            <p class="chapter-text">${esc(c.text)}</p>
          </article>`,
            )
            .join('')}
        </div>
      </div>
    </div>
  </div>
</section>

${practiceGrid()}
${colonnade()}
${processSection()}
${counselSection()}
${faqSection()}`,
);

add(
  '/about/',
  { id: 'about', title: `About | ${site.firm}`, description: `About the ${site.firm}, ${site.descriptor.toLowerCase()} in ${site.city}.` },
  `
${pageHero('About the chambers', 'Supreme Court. High Court. <em>District Courts.</em>', esc(intro), [[null, 'About']])}

<section class="about-intro">
  <div class="wrap about-grid">
    <div>
      ${eyebrow('Who we are', 'I')}
      ${title('h2', 'Two advocates, <em>one chambers.</em>')}
      <div class="about-photos">
        ${counsel
          .map(
            (c, i) => `<figure class="ap ap-${i}" data-parallax="${i ? -12 : 6}"><div class="ap-img"><img src="/images/${c.office}.webp" alt="${esc(c.name)} in chambers" width="900" height="1125" loading="lazy" decoding="async"></div><figcaption>${esc(c.name)}</figcaption></figure>`,
          )
          .join('')}
      </div>
    </div>
    <div class="prose" data-reveal>
      ${about.map((t) => `<p>${esc(t)}</p>`).join('')}
    </div>
  </div>
</section>

<section class="values" data-theme="dark">
  <div class="wrap">
    <div class="sec-head">
      ${eyebrow('Philosophy', 'II')}
      ${title('h2', 'Integrity, trust, <em>discretion.</em>')}
    </div>
    <div class="values-grid">
      ${values
        .map(
          (v, i) => `
      <article class="value" data-reveal>
        <p class="value-n">${ROMAN[i]}</p>
        <h3>${esc(v.k)}</h3>
        <p>${esc(v.t)}</p>
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>

${counselSection()}
${colonnade()}
${forumList()}
${processSection()}`,
);

add(
  '/practice/',
  { id: 'practice', title: `Practice areas | ${site.firm}`, description: `Practice areas of the ${site.firm}: ${practice.map((p) => p.title).join(', ')}.` },
  `
${pageHero('Practice areas', 'What we <em>do.</em>', 'Criminal, civil and commercial matters, from the District Courts to the Supreme Court of India.', [[null, 'Practice']])}
${practiceGrid(false)}
${faqSection()}`,
);

practice.forEach((p, i) => {
  const next = practice[(i + 1) % practice.length];
  add(
    `/practice/${p.slug}/`,
    { id: 'practice-detail', title: `${p.title} | ${site.firm}`, description: p.short },
    `
${pageHero(`Practice · ${pad(i + 1)} · ${p.tagline}`, esc(p.title), esc(p.short), [['/practice/', 'Practice'], [null, p.title]])}

<section class="detail">
  <div class="wrap detail-grid">
    <aside class="detail-aside">
      <div class="aside-card" data-reveal>
        ${mark('seal', 'aside-mark', ' data-cycle="slow"')}
        <p class="aside-h">Forums</p>
        <ul>${p.forums.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="aside-h">Statutes</p>
        <ul>${p.law.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        ${btn('/contact/', 'Discuss your matter', 'solid')}
      </div>
    </aside>
    <div class="detail-main">
      <div class="prose lead" data-reveal>${p.intro.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
      ${eyebrow('Services', 'I')}
      ${title('h2', 'Matters & <em>proceedings.</em>')}
      <div class="svc-list">
        ${p.services
          .map(
            ([t, d], j) => `
        <article class="svc" data-reveal>
          <span class="svc-n">${pad(j + 1)}</span>
          <h3>${esc(t)}</h3>
          <p>${esc(d)}</p>
        </article>`,
          )
          .join('')}
      </div>
      ${eyebrow('Procedure', 'II')}
      ${title('h2', 'How a matter <em>moves.</em>')}
      <ol class="timeline" data-timeline>
        <svg class="tl-line" viewBox="0 0 4 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 0V100"/></svg>
        ${p.steps.map((s, j) => `<li data-reveal><span class="tl-dot">${ROMAN[j]}</span><p>${esc(s)}</p></li>`).join('')}
      </ol>
    </div>
  </div>
</section>

<a class="next" href="/practice/${next.slug}/" data-theme="dark" data-cursor="Next">
  <div class="wrap next-inner">
    <p class="next-k">Next practice</p>
    <p class="next-t">${esc(next.title)}</p>
    <span class="next-ic">${arrow}</span>
  </div>
</a>`,
  );
});

add(
  '/contact/',
  { id: 'contact', title: `Contact | ${site.firm}`, description: `Request a consultation with the ${site.firm}, ${site.city}.` },
  `
${pageHero('Contact', 'Request a <em>consultation.</em>', 'Tell us briefly what has happened. Everything you share is confidential.', [[null, 'Contact']])}

<section class="contact">
  <div class="wrap contact-grid">
    <div class="contact-info">
      ${eyebrow('The chambers', 'I')}
      ${title('h2', `${esc(site.city)}.`)}
      <dl class="info-list" data-reveal>
        ${site.phone ? `<div><dt>Telephone</dt><dd><a href="tel:${site.phone.replace(/\s/g, '')}">${esc(site.phone)}</a></dd></div>` : ''}
        ${site.email ? `<div><dt>Email</dt><dd><a href="mailto:${site.email}">${esc(site.email)}</a></dd></div>` : ''}
        ${site.address ? `<div><dt>Office</dt><dd>${esc(site.address)}</dd></div>` : ''}
${forums.map(([n, w]) => `        <div><dt>${esc(n)}</dt><dd>${esc(w)}</dd></div>`).join('')}
        <div><dt>LinkedIn</dt><dd><a href="${site.linkedin}" target="_blank" rel="noopener">Anmol Anil Kheta</a></dd></div>
      </dl>
    </div>
    <form class="form" data-form novalidate>
      <div class="field" data-reveal><input id="f-name" name="name" required autocomplete="name" placeholder=" "><label for="f-name">Your name</label></div>
      <div class="field" data-reveal><input id="f-phone" name="phone" type="tel" required autocomplete="tel" placeholder=" "><label for="f-phone">Phone number</label></div>
      <div class="field" data-reveal><input id="f-email" name="email" type="email" autocomplete="email" placeholder=" "><label for="f-email">Email (optional)</label></div>
      <div class="field" data-reveal>
        <select id="f-area" name="area" required><option value="" disabled selected></option>${practice.map((p) => `<option>${esc(p.title)}</option>`).join('')}<option>Something else</option></select>
        <label for="f-area">Area of law</label>
      </div>
      <div class="field field-wide" data-reveal><textarea id="f-msg" name="message" rows="5" required placeholder=" "></textarea><label for="f-msg">Briefly, what has happened?</label></div>
      <div class="form-foot" data-reveal>
        <p class="form-note">Sending this form does not create an advocate–client relationship.</p>
        <button class="btn btn-solid" type="submit" data-magnetic>${roll('Send enquiry')}<span class="btn-ic">${arrow}</span></button>
      </div>
      <p class="form-status" data-form-status role="status"></p>
    </form>
  </div>
</section>`,
);

pages.push({
  path: '/404.html',
  html: page(
    { id: 'notfound', path: '/404.html', title: `Page not found | ${site.firm}`, description: 'This page could not be found.' },
    `${pageHero('Error 404', 'This page is <em>not on the record.</em>', 'The page you were looking for has moved or never existed.', [[null, 'Not found']])}
<section class="nf"><div class="wrap">${btn('/', 'Back to the home page', 'solid')}</div></section>`,
  ),
});

/* ---------- write ---------- */
// practice/ holds generated pages only: clear it so renamed or removed practice areas leave nothing behind.
rmSync(join(ROOT, 'practice'), { recursive: true, force: true });
const entries = [];
for (const { path, html } of pages) {
  const file = path.endsWith('.html') ? path.slice(1) : join(path.slice(1), 'index.html');
  const out = join(ROOT, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  entries.push(file.replace(/\\/g, '/'));
}
writeFileSync(join(ROOT, 'pages.json'), JSON.stringify(entries, null, 2) + '\n');
console.log(`pages: ${entries.length} written`);
