"""Cut the full-page screenshots into pieces a reviewer can read.

usage: python3 tools/check/slices.py <folder with full-page PNGs> [<out folder>]

A 1440-wide page becomes 1440x1800 pieces, top to bottom (NN = 01, 02, ...).
A 390-wide page becomes sheets of three 390x1700 pieces side by side, read left to right.
"""
import sys, pathlib
from PIL import Image

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else src / 'slices'
out.mkdir(parents=True, exist_ok=True)

for png in sorted(src.glob('*.png')):
    im = Image.open(png).convert('RGB')
    w, h = im.size
    stem = png.stem
    if w >= 1000:
        step, n = 1800, 0
        for y in range(0, h, step):
            n += 1
            im.crop((0, y, w, min(y + step, h))).save(out / f'{stem}-{n:02d}.png')
    else:
        step, per, gap = 1700, 3, 24
        pieces = [im.crop((0, y, w, min(y + step, h))) for y in range(0, h, step)]
        for s in range(0, len(pieces), per):
            group = pieces[s : s + per]
            sheet = Image.new('RGB', (per * w + (per - 1) * gap, step), (120, 120, 120))
            for i, p in enumerate(group):
                sheet.paste(p, (i * (w + gap), 0))
            sheet.save(out / f'{stem}-{s // per + 1:02d}.png')
    print(stem, w, h)
