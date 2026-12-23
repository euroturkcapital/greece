"""python pack.py RENDER_FOLDER ../../img/ic : makes s/NAME.webp (200 px), and NAME.webp (400 px) for those in BIG."""
import sys, os, glob
from PIL import Image, ImageChops
import numpy as np
BIG = ("guide",)  # the ones shown larger than 100 px
src, dst = sys.argv[1:3]
os.makedirs(dst + "/s", exist_ok=True)
for f in sorted(glob.glob(src + "/*.png")):
    im = Image.open(f).convert("RGBA")
    a = np.asarray(im).astype("float32")
    n = im.width
    # the soft shadow must fade out before the edge of the picture, or it shows as a cut line
    d = np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * .13)
    edge = np.clip(np.minimum.outer(d, d), 0, 1)
    edge = edge * edge * (3 - 2 * edge)
    shadow = (a[..., :3].max(2) < 40) & (a[..., 3] < 225)
    a[..., 3] = np.where(shadow, a[..., 3] * edge * .7, a[..., 3])
    im = Image.fromarray(a.round().astype("uint8"))
    name = os.path.basename(f)[:-4]
    for size, out in ((400, dst), (200, dst + "/s")):
        if size == 400 and name not in BIG:
            continue
        im.resize((size, size), Image.LANCZOS).save(f"{out}/{name}.webp", quality=84, alpha_quality=90, method=6)
