"""Build the Mohan Traders logo assets from the master artwork.

Usage: python3 scripts/build-logo.py <path-to-master-logo.png>

Outputs (all in public/):
  images/logo.svg, images/logo-dark.svg   navy + gold, for light backgrounds
  images/logo-light.svg                   white + gold, for the dark emerald header
  images/logo.png                         transparent PNG of the mark
  favicon.svg, favicon.ico, favicon-16x16.png, favicon-32x32.png
  apple-touch-icon.png                    180x180 on deep emerald
  images/og-image.jpg                     1200x630 social preview

The gold swoosh and navy monogram are traced to flat brand colours. The master's
metallic gradient is not reproduced in the vector files; the PNG keeps it.
"""
import os
import sys

import numpy as np
import potrace
from PIL import Image, ImageDraw

GOLD = '#C59A45'
NAVY = '#0B2545'
EMERALD = (9, 42, 33)      # #092A21, brand forest-dark
CREAM = (255, 250, 242)
PUBLIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')


def masks(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    spread = rgb.max(axis=-1) - rgb.min(axis=-1)
    navy = (b - r > 25) & (r < 90) & (b < 140)
    gold = (r - b > 70) & (r > 140)
    # Soft alpha from colour spread: cream background is ~13, ink is 58+.
    alpha = np.clip((spread - 18) / 40.0, 0, 1)
    return navy, gold, alpha


def xy(point):
    return (point.x, point.y) if hasattr(point, 'x') else tuple(point)


def svg_path(curves, scale_offset):
    ox, oy = scale_offset
    out = []
    for curve in curves:
        sx, sy = xy(curve.start_point)
        parts = [f'M{sx - ox:.2f} {sy - oy:.2f}']
        for seg in curve.segments:
            if seg.is_corner:
                cx, cy = xy(seg.c)
                ex, ey = xy(seg.end_point)
                parts.append(f'L{cx - ox:.2f} {cy - oy:.2f}L{ex - ox:.2f} {ey - oy:.2f}')
            else:
                c1x, c1y = xy(seg.c1)
                c2x, c2y = xy(seg.c2)
                ex, ey = xy(seg.end_point)
                parts.append(
                    f'C{c1x - ox:.2f} {c1y - oy:.2f} {c2x - ox:.2f} {c2y - oy:.2f} '
                    f'{ex - ox:.2f} {ey - oy:.2f}'
                )
        out.append(''.join(parts) + 'Z')
    return ''.join(out)


def trace(mask, offset):
    # potracer treats True as background, so trace the inverse of the ink mask.
    bitmap = potrace.Bitmap(~mask)
    plist = bitmap.trace(turdsize=6, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY,
                         alphamax=1.0, opticurve=True, opttolerance=0.2)
    return svg_path(plist, offset)


def write(path, text):
    with open(os.path.join(PUBLIC, path), 'w', encoding='utf-8') as fh:
        fh.write(text)


def svg_doc(width, height, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
            f'width="{width}" height="{height}">{body}</svg>\n')


def main(source):
    master = Image.open(source).convert('RGB')
    rgb = np.array(master).astype(int)
    navy, gold, alpha = masks(rgb)
    ink = navy | gold
    ys, xs = np.where(ink)
    pad = 8
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad, rgb.shape[1] - 1)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad, rgb.shape[0] - 1)
    crop_navy = navy[y0:y1 + 1, x0:x1 + 1]
    crop_gold = gold[y0:y1 + 1, x0:x1 + 1]
    w, h = x1 - x0 + 1, y1 - y0 + 1

    navy_d = trace(crop_navy, (0, 0))
    gold_d = trace(crop_gold, (0, 0))

    def mark(navy_fill, gold_fill):
        return (f'<path fill="{gold_fill}" d="{gold_d}"/>'
                f'<path fill="{navy_fill}" d="{navy_d}"/>')

    os.makedirs(os.path.join(PUBLIC, 'images'), exist_ok=True)
    write('images/logo.svg', svg_doc(w, h, mark(NAVY, GOLD)))
    write('images/logo-dark.svg', svg_doc(w, h, mark(NAVY, GOLD)))
    write('images/logo-light.svg', svg_doc(w, h, mark('#FFFFFF', GOLD)))

    # Transparent PNG of the mark, keeping the master colours.
    a_crop = alpha[y0:y1 + 1, x0:x1 + 1]
    rgba = np.dstack([rgb[y0:y1 + 1, x0:x1 + 1], (a_crop * 255).astype(np.uint8)]).astype(np.uint8)
    mark_png = Image.fromarray(rgba, 'RGBA')
    mark_png.thumbnail((1024, 1024), Image.LANCZOS)
    mark_png.save(os.path.join(PUBLIC, 'images', 'logo.png'), optimize=True)

    # Square favicon: the mark fitted into a square, transparent.
    side = max(w, h)
    square_svg = svg_doc(side, side,
        f'<g transform="translate({(side - w) / 2:.2f} {(side - h) / 2:.2f})">{mark(NAVY, GOLD)}</g>')
    write('favicon.svg', square_svg)

    square = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    square.paste(mark_png.resize((w, h), Image.LANCZOS) if mark_png.size != (w, h) else mark_png,
                 ((side - w) // 2, (side - h) // 2))
    square = square.resize((512, 512), Image.LANCZOS)
    square.resize((48, 48), Image.LANCZOS).save(os.path.join(PUBLIC, 'favicon.ico'),
                                                 sizes=[(16, 16), (32, 32), (48, 48)])
    square.resize((16, 16), Image.LANCZOS).save(os.path.join(PUBLIC, 'favicon-16x16.png'))
    square.resize((32, 32), Image.LANCZOS).save(os.path.join(PUBLIC, 'favicon-32x32.png'))

    touch = Image.new('RGBA', (180, 180), EMERALD + (255,))
    inner = square.resize((132, 132), Image.LANCZOS)
    touch.alpha_composite(inner, (24, 24))
    touch.convert('RGB').save(os.path.join(PUBLIC, 'apple-touch-icon.png'), optimize=True)

    og = Image.new('RGB', (1200, 630), CREAM)
    lw = 760
    lh = round(h * lw / w)
    mark_og = mark_png.resize((lw, round(mark_png.height * lw / mark_png.width)), Image.LANCZOS)
    og.paste(mark_og, ((1200 - lw) // 2, (630 - mark_og.height) // 2), mark_og)
    og.save(os.path.join(PUBLIC, 'images', 'og-image.jpg'), quality=90, optimize=True)
    print('ok', w, h, 'navy path chars', len(navy_d), 'gold path chars', len(gold_d))


if __name__ == '__main__':
    main(sys.argv[1])
