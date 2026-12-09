"""Place the advocates' robed portraits in front of the Supreme Court of India.

Usage (from the project root):  python scripts/court-backdrop.py
Needs: pip install pillow numpy onnxruntime, and the ISNet cut-out model (isnet-general-use.onnx, the
model rembg downloads to ~/.rembg/models/isnet-general-use/).

The backdrop is "Supreme Court of India 01.jpg" by Subhashish Panigrahi (Wikimedia Commons,
CC BY-SA 4.0): https://commons.wikimedia.org/wiki/File:Supreme_Court_of_India_01.jpg
Save the original as PHOTOS/backdrop/supreme-court-of-india-01.jpg. The licence requires the credit
shown in the site footer, and the composites are shared under the same licence.

Writes public/images/{ts,ak}-supreme-court.webp (a new name, so browsers do not show a cached older portrait). These are composites: the advocates were photographed
elsewhere. Nothing about the people is redrawn; only what is behind them changes.
"""
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(sys.argv[0]).resolve().parent.parent
SRC = ROOT / 'PHOTOS'
OUT = ROOT / 'public' / 'images'
BACKDROP = SRC / 'backdrop' / 'supreme-court-of-india-01.jpg'
MODEL = Path.home() / '.rembg' / 'models' / 'isnet-general-use' / 'isnet-general-use.onnx'

ASPECT, WIDTH = 4 / 4.6, 900
# Where the dome sits in the backdrop photograph (pixels), and how tall the building is below it.
DOME_X, DOME_TOP = 1253, 53

# name: source, face x, face y (fractions of the source, as in photos.py),
#       dome x and dome top (fractions of the frame), backdrop width taken (px), blur (px at output size)
SHOTS = {
    'ts-supreme-court': ('Indian Advocate Before Historic Courthouse.png', 0.55, 0.50, 0.27, 0.11, 1890, 2.4),
    'ak-supreme-court': ('Monochrome Portrait at the Courthouse.png', 0.55, 0.31, 0.76, 0.09, 1640, 4.2),
}


def crop_box(size, fx, fy):
    W, H = size
    w = min(W, H * ASPECT)
    h = w / ASPECT
    x = min(max(fx * W - w / 2, 0), W - w)
    y = min(max(fy * H - h * 0.32, 0), H - h)
    return round(x), round(y), round(x + w), round(y + h)


def matte(im, sess):
    """ISNet alpha matte for the person, at the image's own size (0..1)."""
    x = np.asarray(im.resize((1024, 1024), Image.BILINEAR), np.float32) / 255 - 0.5
    y = sess.run(None, {sess.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
    y = (y - y.min()) / (y.max() - y.min() + 1e-6)
    a = Image.fromarray((y * 255).astype(np.uint8)).resize(im.size, Image.BICUBIC)
    # pull the edge in by a pixel and soften it, so no rim of the old background survives
    a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
    a = np.asarray(a, np.float32) / 255
    return np.clip((a - 0.06) / 0.88, 0, 1)


def blur(arr, r):
    """Gaussian blur of a float array (Pillow cannot blur float images)."""
    n = max(1, int(r * 3))
    k = np.exp(-0.5 * (np.arange(-n, n + 1) / r) ** 2)
    k /= k.sum()
    out = arr.astype(np.float32)
    for axis in (0, 1):
        pad = [(n, n) if i == axis else (0, 0) for i in (0, 1)]
        p = np.pad(out, pad, mode='edge')
        acc = np.zeros_like(out)
        for i, wgt in enumerate(k):
            acc += wgt * (p[i : i + out.shape[0]] if axis == 0 else p[:, i : i + out.shape[1]])
        out = acc
    return out


def foreground(gray, a):
    """Remove the old background's contribution from semi-transparent edge pixels (hair)."""
    bgw = (a < 0.04).astype(np.float32)
    old = blur(gray * bgw, 14) / np.maximum(blur(bgw, 14), 1e-3)
    f = (gray - (1 - a) * old) / np.maximum(a, 0.08)
    edge = (a > 0.04) & (a < 0.97)
    return np.where(edge, np.clip(f, 0, 1), gray)


def backdrop(dome_fx, dome_fy, take_w, blur_px, rng):
    src = np.asarray(ImageOps.grayscale(Image.open(BACKDROP)), np.float32) / 255
    h, w = src.shape
    top, bottom = 1700, 900
    # more sky above: the top rows of the photograph, smoothed and stretched upwards
    strip = Image.fromarray((src[:36] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(30))
    sky = np.asarray(strip.resize((w, top), Image.BICUBIC), np.float32) / 255
    # below the photograph: its bottom edge (planting) melted into an out-of-focus foreground. It sits
    # behind the figure and only shows in the lower corners. The backdrop is never mirrored or widened.
    low = Image.fromarray((src[-90:] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(70))
    ground = np.asarray(low.resize((w, bottom), Image.BICUBIC), np.float32) / 255
    ground *= np.linspace(1, 0.72, bottom, dtype=np.float32)[:, None]
    canvas = np.vstack([sky, src, ground])
    seam = top + h
    canvas[seam - 60 : seam + 200] = blur(canvas[seam - 140 : seam + 280], 26)[80:340]
    take_h = take_w / ASPECT
    x0 = DOME_X - dome_fx * take_w
    y0 = top + DOME_TOP - dome_fy * take_h
    box = tuple(round(v) for v in (x0, y0, x0 + take_w, y0 + take_h))
    assert box[0] >= 0 and box[1] >= 0 and box[2] <= canvas.shape[1] and box[3] <= canvas.shape[0], box
    im = Image.fromarray((canvas * 255).astype(np.uint8)).crop(box).resize((WIDTH, round(WIDTH / ASPECT)), Image.LANCZOS)
    im = im.filter(ImageFilter.GaussianBlur(blur_px))
    b = np.asarray(im, np.float32) / 255
    # distance: lift the shadows and ease the contrast a little, as haze does
    return 0.07 + 0.90 * (0.5 + (b - 0.5) * 0.92)


def grade(arr):
    g = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))
    g = ImageOps.autocontrast(g, cutoff=0.6)
    return ImageEnhance.Contrast(g).enhance(1.06).convert('RGB')


def main():
    sess = ort.InferenceSession(str(MODEL), providers=['CPUExecutionProvider'])
    rng = np.random.default_rng(7)
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (file, fx, fy, dfx, dfy, take_w, blur_px) in SHOTS.items():
        im = Image.open(SRC / file).convert('RGB')
        a = matte(im, sess)
        gray = np.asarray(ImageOps.grayscale(im), np.float32) / 255
        fg = foreground(gray, a)
        box = crop_box(im.size, fx, fy)
        size = (WIDTH, round(WIDTH / ASPECT))
        cut = lambda arr: np.asarray(Image.fromarray(arr.astype(np.float32), 'F').crop(box).resize(size, Image.LANCZOS), np.float32)
        fg, a = cut(fg), np.clip(cut(a), 0, 1)
        bg = backdrop(dfx, dfy, take_w, blur_px, rng)
        # light wrap: a breath of the new background spills onto the very edge of the figure
        wrap = blur(bg, 10) * np.clip(blur(1 - a, 3) * a * 1.4, 0, 0.35)
        out = (fg * (1 - np.clip(blur(1 - a, 3) * a * 1.4, 0, 0.35)) + wrap) * a + bg * (1 - a)
        # one layer of grain over figure and backdrop alike
        out = out + rng.normal(0, 0.011, out.shape).astype(np.float32)
        res = grade(out)
        res.save(OUT / f'{name}.webp', 'WEBP', quality=82, method=6)
        print(name, res.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')


main()
