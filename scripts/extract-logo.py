"""Extract the identity marks from LOGO/AT1.pdf, AT2.pdf and AT3.pdf (three logo directions).

Usage (from the project root):  python -I scripts/extract-logo.py      (needs: pip install pymupdf)
Writes src/marks.js, public/logo/*.svg and public/favicon.svg. Every mark is fitted to one 100x100 box
so MorphSVG can morph between the three directions:
  COLUMN_DISC / COLUMN_SHADOW - AT1, the navy disc with the Ionic column cut out, and its grey crescent
  SEAL_SQUARE / SEAL_AT       - AT2, the navy square and the cream serif "AT"
  ARC / ARC_AT                - AT3, the open arc and the navy "AT"
  NAME / CHAMBERS             - the lettering from AT1, one path per letter
"""
import re
import sys
from pathlib import Path

import pymupdf

ROOT = Path(sys.argv[0]).resolve().parent.parent
def near(c, ref, tol=0.02):
    return c is not None and all(abs(a - b) < tol for a, b in zip(c, ref))


def inside(d, box):
    r = d['rect']
    return r.x0 >= box[0] and r.y0 >= box[1] and r.x1 <= box[2] and r.y1 <= box[3]


def fmt(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def to_path(draws, fx):
    out = []
    for d in draws:
        cur = None
        for it in d['items']:
            k = it[0]
            if k in ('l', 'c'):
                pts = [fx(x) for x in it[1:]]
                p1 = pts[0]
                if cur is None or abs(cur[0] - p1[0]) > 1e-3 or abs(cur[1] - p1[1]) > 1e-3:
                    if cur is not None:
                        out.append('Z')
                    out.append(f'M{fmt(p1[0])} {fmt(p1[1])}')
                if k == 'l':
                    out.append(f'L{fmt(pts[1][0])} {fmt(pts[1][1])}')
                else:
                    out.append('C' + ' '.join(f'{fmt(x)} {fmt(y)}' for x, y in pts[1:4]))
                cur = pts[-1]
            elif k == 're':
                r = it[1]
                a, b = fx((r.x0, r.y0)), fx((r.x1, r.y1))
                if cur is not None:
                    out.append('Z')
                out.append(f'M{fmt(a[0])} {fmt(a[1])}H{fmt(b[0])}V{fmt(b[1])}H{fmt(a[0])}')
                cur = None
            elif k == 'qu':
                q = it[1]
                pts = [fx((p.x, p.y)) for p in (q.ul, q.ur, q.lr, q.ll)]
                if cur is not None:
                    out.append('Z')
                out.append('M' + 'L'.join(f'{fmt(x)} {fmt(y)}' for x, y in pts))
                cur = None
        out.append('Z')
    return re.sub(r'Z+', 'Z', ''.join(out))


def same_winding(d):
    """Make every subpath wind the same way so overlapping pieces fill solidly (nonzero rule)."""
    out = []
    for sub in re.findall(r'M[^M]*', d):
        sub = sub.rstrip('Z')
        start = [float(v) for v in re.match(r'M(-?[\d.]+) (-?[\d.]+)', sub).groups()]
        segs = []  # (kind, [points...]) where the last point is the segment end
        for k, body in re.findall(r'([LC])([^LC]*)', sub[len(re.match(r'M[^LC]*', sub).group(0)):]):
            nums = [float(v) for v in re.findall(r'-?\d*\.?\d+', body)]
            segs.append((k, [(nums[i], nums[i + 1]) for i in range(0, len(nums), 2)]))
        pts = [tuple(start)] + [s[1][-1] for s in segs]
        area = sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]))
        if area < 0:  # reverse the subpath
            rev, cur = [], pts[-1]
            for i in range(len(segs) - 1, -1, -1):
                k, ps = segs[i]
                prev = pts[i]
                rev.append((k, (list(reversed(ps[:-1])) + [prev]) if k == 'C' else [prev]))
            start, segs = cur, rev
        out.append(f'M{fmt(start[0])} {fmt(start[1])}' + ''.join(k + ' '.join(f'{fmt(x)} {fmt(y)}' for x, y in ps) for k, ps in segs) + 'Z')
    return ''.join(out)


def bbox(draws):
    r = pymupdf.Rect(draws[0]['rect'])
    for d in draws[1:]:
        r |= d['rect']
    return r


def fit(draws, size=60, pad=3):
    b = bbox(draws)
    s = (size - 2 * pad) / max(b.width, b.height)
    ox = (size - b.width * s) / 2 - b.x0 * s
    oy = (size - b.height * s) / 2 - b.y0 * s
    return lambda p: (p[0] * s + ox, p[1] * s + oy)


def glyphs(draws):
    """Split a text drawing into letters: subpaths whose x-extents overlap form one glyph."""
    b = bbox(draws)
    d = to_path(draws, lambda p: (p[0] - b.x0, p[1] - b.y0))

    def ext(sub):
        xs = [float(n) for n in re.findall(r'-?\d*\.?\d+', sub)][0::2]
        return min(xs), max(xs)

    out = []
    for x0, x1, sub in sorted(((*ext('M' + s), 'M' + s) for s in d.split('M') if s), key=lambda t: t[0]):
        if out and x0 <= out[-1][1] + 0.3:
            out[-1] = (out[-1][0], max(out[-1][1], x1), out[-1][2] + sub)
        else:
            out.append((x0, x1, sub))
    return [g[2] for g in out], f'0 0 {fmt(b.width)} {fmt(b.height)}'



def load(name):
    return pymupdf.open(ROOT / 'LOGO' / f'{name}.pdf')[0].get_drawings()


NAVY = (0.1216, 0.1647, 0.2667)
BRASS = (0.6588, 0.5412, 0.3882)
CREAM = (0.9608, 0.9373, 0.8863)
GREY = (0.7832, 0.7743, 0.7551)

A1, A2, A3 = load('AT1'), load('AT2'), load('AT3')
pick = lambda D, col, pred=lambda d: True: [d for d in D if near(d.get('fill'), col) and pred(d)]

disc = pick(A1, NAVY)
shadow = pick(A1, GREY)
name = [d for d in A1 if d.get('fill') == (0.0, 0.0, 0.0)]
chambers = pick(A1, BRASS)
square = pick(A2, NAVY)
seal_at = pick(A2, CREAM, lambda d: d['rect'].width < 200)
arc = [d for d in pick(A3, NAVY) if d['rect'].x1 < 190 and d['rect'].y0 < 150]
arc_at = [d for d in pick(A3, NAVY) if d['rect'].x0 > 120 and d['rect'].y0 > 155 and d['rect'].x1 < 215]
assert all(len(x) == 1 for x in (disc, shadow, square, seal_at, arc, arc_at)) and name and chambers, 'unexpected logo structure'

f1, f2, f3 = fit(disc + shadow, 100, 4), fit(square + seal_at, 100, 4), fit(arc + arc_at, 100, 4)
marks = {
    'COLUMN_DISC': same_winding(to_path(disc, f1)),
    'COLUMN_SHADOW': same_winding(to_path(shadow, f1)),
    'SEAL_SQUARE': same_winding(to_path(square, f2)),
    'SEAL_AT': same_winding(to_path(seal_at, f2)),
    'ARC': same_winding(to_path(arc, f3)),
    'ARC_AT': same_winding(to_path(arc_at, f3)),
}
NAME, NAME_VB = glyphs(name)
CHAMB, CHAMB_VB = glyphs(chambers)

arr = lambda xs: '[\n' + ''.join(f"  '{x}',\n" for x in xs) + ']'
(ROOT / 'src' / 'marks.js').write_text(
    '// Generated by scripts/extract-logo.py from LOGO/AT1-3.pdf. Do not edit by hand.\n'
    '// All marks share one 100x100 box so MorphSVG can morph between them.\n'
    + ''.join(f"export const {k} = '{v}';\n" for k, v in marks.items())
    + f"export const NAME_VIEWBOX = '{NAME_VB}';\nexport const NAME = {arr(NAME)};\n"
    f"export const CHAMBERS_VIEWBOX = '{CHAMB_VB}';\nexport const CHAMBERS = {arr(CHAMB)};\n",
    encoding='utf-8',
)

out = ROOT / 'public' / 'logo'
out.mkdir(parents=True, exist_ok=True)
svg = lambda vb, body: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{body}</svg>\n'
m = marks
(out / 'column.svg').write_text(svg('0 0 100 100', f'<path fill="#c8c5c0" d="{m["COLUMN_SHADOW"]}"/><path fill="#1f2a44" d="{m["COLUMN_DISC"]}"/>'))
(out / 'seal.svg').write_text(svg('0 0 100 100', f'<path fill="#1f2a44" d="{m["SEAL_SQUARE"]}"/><path fill="#f5efe2" d="{m["SEAL_AT"]}"/>'))
(out / 'arc.svg').write_text(svg('0 0 100 100', f'<path fill="#1f2a44" d="{m["ARC"]}"/><path fill="#1f2a44" d="{m["ARC_AT"]}"/>'))
(ROOT / 'public' / 'favicon.svg').write_text(svg('0 0 100 100', f'<path fill="#1f2a44" d="{m["SEAL_SQUARE"]}"/><path fill="#f5efe2" d="{m["SEAL_AT"]}"/>'))
print({k: len(v) for k, v in marks.items()}, 'name', len(NAME), 'chambers', len(CHAMB))
