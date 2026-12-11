# Chambers of Anmol Kheta & Tanya Srivastava

Multipage website built with Vite, GSAP (MorphSVG, DrawSVG, SplitText, Flip, ScrollTrigger, CustomEase), Lenis and a small WebGL shader.

```bash
npm install
npm run dev       # http://localhost:5177
npm run build     # production build in dist/
npm run preview   # serve dist/ on http://localhost:4177
```

`npm run dev` and `npm run build` first run `npm run pages`, which generates every HTML page.

| What | Where |
| --- | --- |
| All copy, practice areas, contact details | `src/content.mjs`, written from `CONTENT/inex-*.json` (verified blocks only; empty phone/email/address are hidden) |
| Page templates | `scripts/build-pages.mjs` |
| Styles | `src/style.css` |
| Animation | `src/main.js`, hero shader in `src/gl.js` |
| Advocate photos | `public/images/*.webp`, cropped and graded from `PHOTOS/` by `python -I scripts/photos.py` (git-ignored originals) |
| Logo marks and lettering | `src/marks.js`, generated from `LOGO/AT1-3.pdf` by `python -I scripts/extract-logo.py` |

The three logo directions (Ionic column, AT seal, AT arc) share one 100×100 box and morph into each other: in the first-visit loader, the scroll-pinned "Three marks" story on the home page, the header and in-page marks, and the page-transition iris.

Palette from the identity proposal: midnight navy `#1f2a44` / `#14213d`, antique brass `#a88a63`, parchment `#f5efe2`. Fonts: Cormorant Garamond and Jost.

`_legacy-export/` (git-ignored) is the client's template export the copy was reworded from.

## Updates

`src/updates.mjs` holds the chambers' updates (matters and press), written from the advocates' LinkedIn posts in one card format. Add a new entry at the top of `matters` or `press`; the Updates page and the home page section are generated from it.
