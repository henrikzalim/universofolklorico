"""Texturas originais e repetíveis (madeira, couro, papel, tecido) + mapa-atlas decorativo."""
import numpy as np, sys, random
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(3)
OUT = sys.argv[1]

def noise(h, w, sx, sy, beta=1.6):
    """ruído fractal periódico via FFT; sx, sy esticam o grão."""
    fx = np.fft.fftfreq(w)[None, :] * sx; fy = np.fft.fftfreq(h)[:, None] * sy
    f = np.sqrt(fx * fx + fy * fy); f[0, 0] = 1
    spec = np.fft.fft2(rng.standard_normal((h, w))) / f ** beta
    spec[0, 0] = 0
    n = np.real(np.fft.ifft2(spec)); return (n - n.mean()) / n.std()

def ramp(t, stops):
    t = np.clip(t, 0, 1); pos = [s[0] for s in stops]
    return np.stack([np.interp(t, pos, [s[1][c] for s in stops]) for c in range(3)], -1)

def shade(height, k):
    dx = np.roll(height, -1, 1) - np.roll(height, 1, 1); dy = np.roll(height, -1, 0) - np.roll(height, 1, 0)
    return 1 + k * (-dx - dy)

def save(a, name, q=82):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f"{OUT}/{name}.webp", quality=q, method=6)

# madeira: veios horizontais
h, w = 512, 1024
y = np.linspace(0, 1, h, endpoint=False)[:, None] * np.ones((1, w))
warp = noise(h, w, 5, 1, 2.0)
rings = 0.5 + 0.5 * np.sin(2 * np.pi * (y * 13 + warp * 0.55))
fine = noise(h, w, 14, 1, 1.1)
t = 0.42 + 0.22 * (rings ** 3 - 0.3) + 0.11 * fine + 0.1 * noise(h, w, 3, 1, 1.8)
wood = ramp(t, [(0, (22, 9, 5)), (0.45, (62, 28, 13)), (0.75, (101, 50, 22)), (1, (140, 77, 34))])
wood *= shade(rings * 0.5 + fine * 0.15, 0.25)[..., None]
save(wood, "wood")

# couro: poros em relevo, cinza neutro para mistura com a cor de cada livro
h = w = 420
pts = rng.random((1500, 2)) * [h, w]
yy, xx = np.mgrid[0:h, 0:w]
d1 = np.full((h, w), 1e9)
for py, px in pts:
    dy = np.minimum(abs(yy - py), h - abs(yy - py)); dx = np.minimum(abs(xx - px), w - abs(xx - px))
    d1 = np.minimum(d1, dy * dy + dx * dx)
cell = np.sqrt(d1); cell /= cell.max()
height = -cell * 2.2 + noise(h, w, 1, 1, 1.3) * 0.35
g = 138 * shade(height, 0.55) + noise(h, w, 1, 1, 1.9) * 11
save(np.stack([g] * 3, -1), "leather")

# papel envelhecido
h = w = 640
base = np.array([229, 211, 172], float)
p = base + noise(h, w, 1, 1, 1.9)[..., None] * [8, 9, 9] + noise(h, w, 1, 1, 0.5)[..., None] * 3.4
p += noise(h, w, 1, 9, 1.0)[..., None] * 1.6
spots = np.clip(noise(h, w, 1, 1, 1.2) - 2.1, 0, None)[..., None]
p -= spots * [18, 28, 36]
save(p, "paper")

# veludo / tecido escarlate
h = w = 512
folds = noise(h, w, 7, 1, 2.3)
weave = ((np.indices((h, w)).sum(0) % 2) - 0.5) * 5 + noise(h, w, 1, 1, 0.3) * 4
v = ramp(0.45 + folds * 0.17, [(0, (26, 2, 6)), (0.5, (66, 7, 15)), (1, (122, 16, 26))]) + weave[..., None]
save(v, "velvet")

# mapa-atlas decorativo, sem nomes: costas, relevo, rosa dos ventos
h, w = 900, 1600
n = noise(h, w, 1, 1, 2.1)
yy, xx = np.mgrid[0:h, 0:w]
fall = ((xx - w / 2) / (w * 0.55)) ** 2 + ((yy - h / 2) / (h * 0.55)) ** 2
land = n * 0.8 - fall * 2.0 + 0.9
paper = np.array([219, 196, 150], float) + noise(h, w, 1, 1, 1.9)[..., None] * [9, 10, 10] + noise(h, w, 1, 1, 0.5)[..., None] * 4
img = paper.copy()
img[land > 0] += [6, 2, -10]
img[land <= 0] -= [22, 12, 4]
def iso(level, thick, color, alpha):
    m = land > level
    e = (m ^ np.roll(m, 1, 0)) | (m ^ np.roll(m, 1, 1))
    for i in range(1, thick): e |= np.roll(e, i, 0) | np.roll(e, i, 1)
    img[e] = img[e] * (1 - alpha) + np.array(color) * alpha
iso(0, 3, (70, 32, 16), 0.92)
for k, a in ((-0.09, 0.45), (-0.19, 0.28), (-0.31, 0.16)): iso(k, 1, (60, 45, 40), a)
for k in (0.45, 0.85, 1.25): iso(k, 1, (125, 74, 34), 0.45)
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(im, "RGBA")
random.seed(5)
ink = (78, 40, 20, 215)
placed = []
for _ in range(20000):
    x, y = random.randrange(70, w - 70), random.randrange(70, h - 70)
    if land[y, x] < 0.18 or any((x - a) ** 2 + (y - b) ** 2 < 900 for a, b in placed): continue
    placed.append((x, y))
    if land[y, x] > 0.8:
        d.line([(x - 13, y + 9), (x, y - 11), (x + 13, y + 9)], fill=ink, width=2)
        d.polygon([(x, y - 11), (x + 13, y + 9), (x + 3, y + 9)], fill=(110, 60, 30, 90))
    else:
        d.line([(x, y + 3), (x, y + 9)], fill=ink, width=2)
        d.ellipse([x - 6, y - 9, x + 6, y + 4], outline=ink, fill=(55, 86, 48, 120))
    if len(placed) > 170: break
for gx in range(0, w, 200): d.line([(gx, 0), (gx, h)], fill=(90, 55, 30, 45))
for gy in range(0, h, 180): d.line([(0, gy), (w, gy)], fill=(90, 55, 30, 45))
cx, cy = 1390, 700
for k in range(16):
    a = k * np.pi / 8; L = 120 if k % 4 == 0 else 80 if k % 2 == 0 else 50
    tip = (cx + L * np.sin(a), cy - L * np.cos(a))
    l = (cx + 14 * np.sin(a - np.pi / 2), cy - 14 * np.cos(a - np.pi / 2))
    r = (cx + 14 * np.sin(a + np.pi / 2), cy - 14 * np.cos(a + np.pi / 2))
    d.polygon([tip, l, (cx, cy)], fill=(122, 20, 24, 235)); d.polygon([tip, r, (cx, cy)], fill=(176, 134, 58, 235))
for rr in (62, 70, 128): d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=ink, width=2)
for i, m in enumerate((18, 26)):
    d.rectangle([m, m, w - m, h - m], outline=(88, 36, 18, 230), width=4 - 2 * i)
vg = np.clip(1 - 0.34 * fall, 0.45, 1)[..., None]
save(np.array(im) * vg, "atlas", 80)
