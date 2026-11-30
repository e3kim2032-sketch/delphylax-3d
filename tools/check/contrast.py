"""Works out the hero's text contrast from what tools/check/contrast.cjs saved.

usage: python3 tools/check/contrast.py <folder>

For every box of text it takes the pixels behind the text (three frames, because the
water moves) and reports the LOWEST contrast between the text colour and any of them,
after a light blur the size of a letter stroke. The limit is 4.5 to 1.
"""
import sys, json, re, pathlib
from PIL import Image, ImageFilter

def lum(c):
    def f(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = c[:3]
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def contrast(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

folder = pathlib.Path(sys.argv[1])
worst_all = 99
for boxes_file in sorted(folder.glob('boxes-*.json')):
    size = boxes_file.stem.replace('boxes-', '')
    frames = [Image.open(p).convert('RGB').filter(ImageFilter.GaussianBlur(1.2)) for p in sorted(folder.glob(f'behind-{size}-*.png'))]
    rows = {}
    for b in json.loads(boxes_file.read_text()):
        m = re.match(r'rgba?\(([\d.]+), ([\d.]+), ([\d.]+)', b['color'])
        col = tuple(float(x) for x in m.groups())
        lo = 99
        for im in frames:
            x0, y0 = max(0, int(b['x'])), max(0, int(b['y']))
            x1, y1 = min(im.width, int(b['x'] + b['w'])), min(im.height, int(b['y'] + b['h']))
            if x1 <= x0 or y1 <= y0:
                continue
            px = im.crop((x0, y0, x1, y1)).getdata()
            for p in list(px)[::3]:
                c = contrast(col, p)
                if c < lo:
                    lo = c
        key = b['text']
        rows[key] = min(rows.get(key, 99), lo)
    print(f'--- {size}')
    for text, c in sorted(rows.items(), key=lambda kv: kv[1]):
        flag = 'FAIL' if c < 4.5 else 'ok  '
        print(f'  {flag} {c:5.2f}  {text}')
        worst_all = min(worst_all, c)
print(f'\nLOWEST CONTRAST: {worst_all:.2f} (limit 4.5)')
sys.exit(0 if worst_all >= 4.5 else 1)
