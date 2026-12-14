"""Acabamento dos renders: halo nas luzes, vinheta e compressão.
Uso: python finish.py <pasta com f_{desktop,mobile}_{bg,fg}.png> <public/img>"""
import sys, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]

def bloom(rgb):
    a = np.asarray(rgb, float)
    hot = Image.fromarray((np.clip((a.max(-1, keepdims=True) - 190) / 65, 0, 1) * a).astype(np.uint8))
    glow = sum(np.asarray(hot.filter(ImageFilter.GaussianBlur(r)), float) * k for r, k in ((6, .5), (22, .6), (60, .5)))
    return 255 - (255 - a) * (1 - np.clip(glow, 0, 255) / 255)

for variant, name in (("desktop", "wide"), ("mobile", "tall")):
    a = bloom(Image.open(f"{src}/f_{variant}_bg.png").convert("RGB"))
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]
    a *= (1 - 0.32 * np.clip(((x / w - .5) ** 2 + (y / h - .55) ** 2) * 2.2 - .12, 0, 1))[..., None]
    Image.fromarray(a.astype(np.uint8)).save(f"{out}/library-{name}.webp", quality=80, method=6)
    fg = Image.open(f"{src}/f_{variant}_fg.png").convert("RGBA")
    rgb = Image.fromarray(bloom(fg.convert("RGB")).astype(np.uint8)); rgb.putalpha(fg.getchannel("A"))
    rgb.save(f"{out}/front-{name}.webp", quality=82, method=6)
