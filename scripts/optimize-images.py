"""Create WebP and AVIF versions of every JPEG in public/images.

Run after adding or replacing a photo:  python3 scripts/optimize-images.py
Requires Pillow built with WebP and AVIF support (pip install pillow).

For each photo it writes:
  name.webp, name.avif          full size (used for large screens)
  name-1200.webp, name-1200.avif  1200px wide (used for phones, see CommercialImage)
The original JPEG stays in place as the <img> fallback.
"""
import glob
import os

from PIL import Image

IMAGE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'images')
SMALL_WIDTH = 1200

for jpg in sorted(glob.glob(os.path.join(IMAGE_DIR, '*.jpg'))):
    base = jpg[:-4]
    image = Image.open(jpg).convert('RGB')
    image.save(base + '.webp', 'WEBP', quality=80, method=6)
    image.save(base + '.avif', 'AVIF', quality=50, speed=4)
    if image.width > SMALL_WIDTH:
        height = round(image.height * SMALL_WIDTH / image.width)
        small = image.resize((SMALL_WIDTH, height), Image.LANCZOS)
        small.save(base + '-1200.webp', 'WEBP', quality=78, method=6)
        small.save(base + '-1200.avif', 'AVIF', quality=50, speed=4)
    print('ok', os.path.basename(jpg))
