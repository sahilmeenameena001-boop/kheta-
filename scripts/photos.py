"""Crop and grade the advocates' photos from PHOTOS/ into public/images/*.webp.

Usage (from the project root):  python -I scripts/photos.py      (needs: pip install pillow)
Every crop keeps the face (fx, fy, as fractions of the source) at the top third of the frame.
All photos are graded to monochrome so the colour and black-and-white sources match.
"""
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(sys.argv[0]).resolve().parent.parent
SRC = ROOT / 'PHOTOS'
OUT = ROOT / 'public' / 'images'

# name: (source file, face x, face y, aspect w/h, output width)
CROPS = {
    'ts-court': ('Indian Advocate Before Historic Courthouse.png', 0.55, 0.50, 4 / 4.6, 900),
    'ak-court': ('Monochrome Portrait at the Courthouse.png', 0.55, 0.31, 4 / 4.6, 900),
    'ts-office': ('Warm Corporate Office Portrait.png', 0.43, 0.31, 4 / 5, 900),
    'ak-office': ('Monochrome Professional Office Portrait.png', 0.50, 0.36, 4 / 5, 900),
}


def crop(im, fx, fy, aspect):
    W, H = im.size
    w = min(W, H * aspect)
    h = w / aspect
    if h > H:
        h, w = H, H * aspect
    x = min(max(fx * W - w / 2, 0), W - w)
    y = min(max(fy * H - h * 0.32, 0), H - h)
    return im.crop((round(x), round(y), round(x + w), round(y + h)))


def grade(im):
    g = ImageOps.grayscale(im)
    g = ImageOps.autocontrast(g, cutoff=0.6)
    g = ImageEnhance.Contrast(g).enhance(1.06)
    return g.convert('RGB')


OUT.mkdir(parents=True, exist_ok=True)
for name, (file, fx, fy, aspect, width) in CROPS.items():
    im = crop(Image.open(SRC / file).convert('RGB'), fx, fy, aspect)
    im = grade(im)
    im = im.resize((width, round(width / aspect)), Image.LANCZOS)
    im.save(OUT / f'{name}.webp', 'WEBP', quality=80, method=6)
    print(name, im.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')
