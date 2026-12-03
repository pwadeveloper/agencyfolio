"""Render the hands header loop as transparent RGBA frames, plus the data the
site needs to keep the photoreal hover layer in step with it.

    python3 -I render_loop.py <field.npz> <work_dir> <font.ttf> <out_dir> [frame ...]

Without frame numbers every frame of the loop is written. Layout is designed in
1920x840 units and written at OUT x that size.

Timeline (FPS 30, 8 s) — the site mirrors this in components/hands-reveal.tsx:
  0.0-0.4 s  boxes scattered, no hands            p = 0
  0.4-4.6 s  hands form and travel in               p: 0 -> 1
  4.6-6.9 s  settled, boxes occasionally glitch     p = 1
  6.9-8.0 s  dissolve back into the boxes           p: 1 -> 0
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

FIELD, WORK, FONT, OUTDIR = sys.argv[1:5]
ONLY = [int(x) for x in sys.argv[5:]]

DW, DH = 1920, 840  # design units
OUT = 1.25  # output scale → 2400x1050
SS = 2  # supersample for clean lines
K = OUT * SS  # design → buffer
W, H = round(DW * OUT), round(DH * OUT)
CELL = 4  # dither cell in design units (5 px out, 10 px in the buffer)
GW, GH = DW // CELL, DH // CELL
S = DW / 1080  # reference → design scale
OY = 611  # reference y offset so the hands sit centred
INK = (11, 11, 11)
FPS = 30
DURATION = 8.0
FRAMES = int(FPS * DURATION)
TRAVEL = {"L": -33, "R": 33}  # cells each hand starts from its resting place


def to_design(x, y):
    return x * S, y * S - OY


def clamp01(x):
    return min(max(x, 0.0), 1.0)


def ease_out(x):
    x = clamp01(x)
    return 1 - (1 - x) ** 3


def ease_in_out(x):
    x = clamp01(x)
    return 3 * x * x - 2 * x * x * x


def jround(x):
    """Math.round, so the site lands on the same cell."""
    return math.floor(x + 0.5)


def progress(f):
    t = f / FPS
    if t < 0.4:
        return 0.0, "scatter"
    if t < 4.6:
        return (t - 0.4) / 4.2, "form"
    if t < 6.9:
        return 1.0, "hold"
    return clamp01(1 - (t - 6.9) / 1.1), "dissolve"


def grow_of(p):
    return ease_in_out((p - 0.04) / 0.86)


def travel_of(p):
    return 1 - ease_out((p - 0.05) / 0.9)


# ───────────── hands → dithered cell maps ─────────────

field = np.load(FIELD)
tone = field["tone"]
masks = {"L": field["left"], "R": field["right"]}

cy, cx = np.mgrid[0:GH, 0:GW]
ref_x = (cx * CELL + CELL / 2) / S
ref_y = (cy * CELL + CELL / 2 + OY) / S
u = (cx * CELL + CELL / 2) / DW
edge = np.clip(np.minimum(u, 1 - u) / 0.16, 0, 1)
EDGE = edge * edge * (3 - 2 * edge)  # arms dissolve into the page


def floyd(t):
    t = t.copy()
    out = np.zeros_like(t, dtype=bool)
    h, w = t.shape
    for y in range(h):
        row = t[y]
        for x in range(w):
            old = row[x]
            new = 1.0 if old >= 0.5 else 0.0
            out[y, x] = new > 0
            e = old - new
            if x + 1 < w:
                row[x + 1] += e * 7 / 16
            if y + 1 < h:
                if x > 0:
                    t[y + 1, x - 1] += e * 3 / 16
                t[y + 1, x] += e * 5 / 16
                if x + 1 < w:
                    t[y + 1, x + 1] += e * 1 / 16
    return out


hands, inside = {}, {}
for k, m in masks.items():
    t = ndi.map_coordinates(tone * m, [ref_y, ref_x], order=1, mode="constant")
    ins = ndi.map_coordinates(m.astype(np.float32), [ref_y, ref_x], order=1) > 0.5
    t = np.clip((t - 0.04) / 0.92, 0, 1) ** 1.1 * 0.8 * EDGE
    hands[k] = floyd(t * ins) & ins
    inside[k] = ins

# ───────────── marks, boxes, lines ─────────────

shots = {p.stem: Image.open(p).convert("RGB") for p in Path(WORK).glob("*.jpg")}

CROPS = {
    "rayden-head": ("rayden", 440, 250, 720, 170),
    "vantar-face": ("vantar", 640, 230, 420, 560),
    "bnp-head": ("bnp", 50, 250, 560, 220),
    "heart-lime": ("heartbeat365", 400, 470, 820, 150),
    "oselu-cards": ("oselu", 300, 80, 760, 330),
    "hire-head": ("hirequick", 80, 230, 650, 190),
    "yunifi-card": ("yunifi", 400, 420, 820, 460),
    "yunifi-mark": ("yunifi", 960, 400, 260, 300),
    "film-hair": ("filmschool", 900, 260, 520, 600),
    "film-head": ("filmschool", 40, 330, 800, 360),
}
_crop_cache = {}


def crop(name, w, h):
    key = (name, w, h)
    if key not in _crop_cache:
        f, x, y, cw, ch = CROPS[name]
        _crop_cache[key] = shots[f].crop((x, y, x + cw, y + ch)).resize((w, h), Image.LANCZOS)
    return _crop_cache[key].copy()


MARKS = [
    ("lfa", "L", 70, 560, "pt", 0, 0, None, "3943"),
    ("lwr", "L", 215, 425, "box", 104, 60, "bnp-head", "bnp.kaykav"),
    ("lbk", "L", 330, 488, "box", 64, 86, "vantar-face", "vantar.co"),
    ("lkn", "L", 425, 458, "box", 128, 44, "rayden-head", "3984"),
    ("lmd", "L", 492, 628, "pt", 0, 0, None, "3961"),
    ("lrg", "L", 392, 638, "box", 92, 40, "oselu-cards", "oselu.studio"),
    ("ltp", "L", 543, 590, "pt", 0, 0, None, "3905"),
    ("rtp", "R", 570, 572, "pt", 0, 0, None, "3900"),
    ("rmk", "R", 640, 470, "box", 40, 46, "yunifi-mark", "0001"),
    ("rix", "R", 655, 560, "box", 100, 30, "hire-head", "hirequick"),
    ("rth", "R", 728, 618, "pt", 0, 0, None, "3958"),
    ("rkn", "R", 785, 532, "box", 132, 74, "yunifi-card", "yunifi"),
    ("rc1", "R", 702, 706, "box", 56, 70, "film-hair", "3936"),
    ("rc2", "R", 788, 700, "pt", 0, 0, None, "3962"),
    ("rwr", "R", 905, 545, "box", 112, 30, "heart-lime", "heartbeat365"),
    ("rfa", "R", 1040, 548, "pt", 0, 0, None, "3964"),
]
BOXES = [m[0] for m in MARKS if m[4] == "box"]

LINES = [
    ("ltp", "rtp"),  # the touch
    ("lwr", "rth"),
    ("lkn", "rmk"),
    ("rmk", "rkn"),
    ("lbk", "rc1"),
    ("rfa", "lrg"),
]

rng0 = np.random.default_rng(7)
SCATTER = {m[0]: np.clip(rng0.normal(size=2), -1.6, 1.6) * (170, 110) for m in MARKS}
DELAY = {m[0]: rng0.uniform(0, 0.25) for m in MARKS}

reveal = {}
for k in ("L", "R"):
    anchors = np.array([to_design(m[2], m[3]) for m in MARKS if m[1] == k], dtype=np.float32)
    px = cx * CELL + CELL / 2
    py = cy * CELL + CELL / 2
    d = np.min(
        np.hypot(px[None] - anchors[:, 0, None, None], py[None] - anchors[:, 1, None, None]),
        axis=0,
    )
    d = d / d[hands[k]].max()
    noise = np.random.default_rng(11 if k == "L" else 12).random(d.shape)
    reveal[k] = 0.72 * d + 0.28 * noise


# ───────────── frame ─────────────


def glitch(img, g, rng):
    a = np.asarray(img).copy()
    h, w, _ = a.shape
    if g <= 0.02:
        return Image.fromarray(a)
    for _ in range(rng.integers(2, 6)):
        y0 = rng.integers(0, h)
        hh = rng.integers(max(2, h // 14), max(3, h // 3))
        shift = int(rng.normal() * g * w * 0.35)
        a[y0 : y0 + hh] = np.roll(a[y0 : y0 + hh], shift, axis=1)
    k = int(round(g * 7 * K / 2 * rng.uniform(0.4, 1)))
    if k:
        a[..., 0] = np.roll(a[..., 0], k, axis=1)
        a[..., 2] = np.roll(a[..., 2], -k, axis=1)
    if rng.random() < g * 0.8:
        y0 = rng.integers(0, h)
        hh = max(4, h // 4)
        band = a[y0 : y0 + hh].mean(axis=2) > rng.uniform(90, 160)
        a[y0 : y0 + hh] = np.where(band[..., None], 245, 11)
    return Image.fromarray(a)


def tag(draw, font, x, y, text):
    l, t_, r, b = draw.textbbox((x, y), text, font=font)
    pad = 2 * K
    draw.rectangle([l - pad, t_ - pad, r + pad, b + pad], fill=(255, 255, 255, 255))
    draw.text((x, y), text, font=font, fill=(*INK, 255))


def clamp_pos(x, y, m=40):
    return min(max(x, m), DW - m), min(max(y, m + 10), DH - m)


FONT_OBJ = ImageFont.truetype(FONT, round(12 * K))


def render(f):
    p, mode = progress(f)
    step = f // 2  # glitch state changes at 15 Hz, motion runs at 30
    rng = np.random.default_rng(10_000 + step)
    grow = grow_of(p)
    travel = travel_of(p)
    settled = mode == "hold"

    # Hold: one box at a time flickers briefly so the loop never feels frozen.
    hold_box, hold_g = None, 0.0
    if settled:
        seg = int((f / FPS - 4.6) / 0.55)
        seg_rng = np.random.default_rng(500 + seg)
        local = (f / FPS - 4.6) - seg * 0.55
        if seg % 2 == 1 and local < 0.14:
            hold_box = BOXES[seg_rng.integers(0, len(BOXES))]
            hold_g = 0.55

    dots = np.zeros((GH, GW), dtype=bool)
    for k in ("L", "R"):
        off = jround(TRAVEL[k] * travel)
        shown = hands[k] & (reveal[k] < grow)
        if grow < 0.999:
            front = hands[k] & (np.abs(reveal[k] - grow) < 0.07) & (rng.random(reveal[k].shape) < 0.5)
            shown = shown | front
        if off:
            shifted = np.zeros_like(shown)
            if off > 0:
                shifted[:, off:] = shown[:, :-off]
            else:
                shifted[:, :off] = shown[:, -off:]
            shown = shifted
        dots |= shown

    gl = 0.0 if settled else max(0.0, 1 - grow)
    if gl > 0.05:
        for _ in range(int(2 + gl * 5)):
            y0 = rng.integers(0, GH)
            hh = rng.integers(1, 4)
            dots[y0 : y0 + hh] = np.roll(dots[y0 : y0 + hh], int(rng.normal() * 10 * gl), axis=1)

    big = Image.new("RGBA", (round(DW * K), round(DH * K)), (0, 0, 0, 0))
    cpx = round(CELL * K)
    up = np.kron(dots, np.ones((cpx, cpx), dtype=bool))
    layer = np.zeros((big.height, big.width, 4), np.uint8)
    layer[: up.shape[0], : up.shape[1]][up] = (*INK, 255)
    big.alpha_composite(Image.fromarray(layer))
    draw = ImageDraw.Draw(big)

    pos, settle = {}, {}
    for mid, hand, rx, ry, *_ in MARKS:
        x, y = to_design(rx, ry)
        loc = ease_out((p - DELAY[mid]) / (0.85 - DELAY[mid]))
        settle[mid] = loc
        sx, sy = SCATTER[mid] * (1 - loc)
        hx = TRAVEL[hand] * CELL * travel
        pos[mid] = clamp_pos(x + hx + sx, y + sy) if loc < 1 else (x + hx, y)

    for a_id, b_id in LINES:
        if not settled and rng.random() < 0.25 * (1 - grow):
            continue
        (x0, y0), (x1, y1) = pos[a_id], pos[b_id]
        draw.line([(x0 * K, y0 * K), (x1 * K, y1 * K)], fill=(*INK, 190), width=round(K))

    for mid, hand, rx, ry, kind, bw, bh, cname, label in MARKS:
        x, y = pos[mid]
        g = 0.0 if settled else max(0.0, 1 - settle[mid])
        if mid == hold_box:
            g = hold_g
        if kind == "pt":
            s = 7
            draw.rectangle(
                [(x - s / 2) * K, (y - s / 2) * K, (x + s / 2) * K, (y + s / 2) * K],
                fill=(255, 255, 255, 255),
                outline=(*INK, 255),
                width=round(K),
            )
            tag(draw, FONT_OBJ, (x + 7) * K, (y - 16) * K, label)
            continue

        pw, ph = round(bw * K), round(bh * K)
        img = crop(cname, pw, ph)
        if g > 0.15 and rng.random() < g:
            other = list(CROPS)[rng.integers(0, len(CROPS))]
            alt = crop(other, pw, ph)
            cut = int(rng.uniform(0.3, 0.7) * ph)
            img.paste(alt.crop((0, cut, pw, ph)), (0, cut))
        img = glitch(img, g, rng)
        jx = rng.normal() * 6 * g
        bx0 = round((x - bw / 2 + jx) * K)
        by0 = round((y - bh / 2) * K)
        big.paste(img, (bx0, by0))
        draw.rectangle([bx0, by0, bx0 + pw - 1, by0 + ph - 1], outline=(*INK, 255), width=round(K))
        tag(draw, FONT_OBJ, bx0, by0 - 17 * K, label)

    return big.resize((W, H), Image.LANCZOS)


out = Path(OUTDIR)
(out / "frames").mkdir(parents=True, exist_ok=True)

# Data for the photoreal layer: reveal order per hand (255 = not part of the hand).
rv = np.full((GH, GW, 3), 255, np.uint8)
for i, k in enumerate(("L", "R")):
    q = np.clip(np.floor(reveal[k] * 254 + 0.5), 0, 254).astype(np.uint8)
    rv[..., i] = np.where(inside[k], q, 255)
Image.fromarray(rv).save(out / "reveal.png")
json.dump(
    {"W": W, "H": H, "cell": CELL * OUT, "gw": GW, "gh": GH, "fps": FPS, "duration": DURATION, "travel": TRAVEL},
    open(out / "meta.json", "w"),
)

for f in ONLY or range(FRAMES):
    render(f).save(out / "frames" / f"{f:04d}.png")
    if f % 30 == 0 or ONLY:
        print("frame", f, progress(f))
