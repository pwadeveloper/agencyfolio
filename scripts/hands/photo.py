"""Fit the photoreal cutout onto the dot hands and split it per hand.

    python3 -I photo.py <field.npz> <cutout.png> <out_dir>

Writes hand-left.webp / hand-right.webp (cropped, with alpha) and photo.json
holding where each crop sits on the 2400x1050 header canvas.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

FIELD, CUT, OUT = sys.argv[1:4]
W, H = 2400, 1050
PAD = 25  # the guide was the canvas padded by 25 px each side
S = 1920 / 1080 * 1.25
OY = 611 * 1.25

cut = Image.open(CUT).convert("RGBA").resize((W + 2 * PAD, H), Image.LANCZOS)
cut = np.asarray(cut).astype(np.float32)[:, PAD : PAD + W]
alpha = cut[..., 3] / 255

# Defringe: the photo was shot on black, so edge pixels carry black. Pull edge
# colour in from the solid interior and pull the matte in by about a pixel.
solid_in = (alpha > 0.97).astype(np.float32)
for c in range(3):
    num = ndi.gaussian_filter(cut[..., c] * solid_in, 3)
    den = ndi.gaussian_filter(solid_in, 3)
    fill = np.where(den > 0.01, num / np.maximum(den, 0.01), cut[..., c])
    cut[..., c] = np.where(alpha < 0.97, fill, cut[..., c])
alpha = ndi.gaussian_filter(ndi.minimum_filter(alpha, size=5), 0.8)

# Target silhouettes on the canvas.
f = np.load(FIELD)
yy, xx = np.mgrid[0:H, 0:W]
rx, ry = (xx + 0.5) / S, (yy + 0.5 + OY) / S
target = {
    k: ndi.map_coordinates(f[m].astype(np.float32), [ry, rx], order=1, mode="constant") > 0.5
    for k, m in (("L", "left"), ("R", "right"))
}

# Split the cutout into its two hands.
solid = alpha > 0.5
lab, n = ndi.label(solid)
sizes = ndi.sum(solid, lab, range(1, n + 1))
big = np.argsort(sizes)[::-1][:2] + 1
comps = sorted(big, key=lambda i: np.nonzero(lab == i)[1].mean())
owner = {"L": lab == comps[0], "R": lab == comps[1]}
# Soft edge pixels go to whichever hand is nearer.
dl = ndi.distance_transform_edt(~owner["L"])
dr = ndi.distance_transform_edt(~owner["R"])
near = {"L": dl <= dr, "R": dr < dl}

u = (np.arange(W) + 0.5) / W
e = np.clip(np.minimum(u, 1 - u) / 0.16, 0, 1)
edge = (e * e * (3 - 2 * e))[None, :]

meta = {}
for k in ("L", "R"):
    a = alpha * near[k]
    m = a > 0.5
    # Search a small shift/scale that best lays the photo over the dot silhouette.
    best = (-1, 0, 0, 1.0)
    cy, cx = ndi.center_of_mass(m)
    t = target[k]
    for sc in (0.97, 0.985, 1.0, 1.015, 1.03):
        for dy in range(-24, 25, 4):
            for dx in range(-24, 25, 4):
                mm = ndi.affine_transform(
                    m.astype(np.float32),
                    [1 / sc, 1 / sc],
                    offset=[cy - (cy + dy) / sc, cx - (cx + dx) / sc],
                    order=0,
                ) > 0.5
                iou = (mm & t).sum() / max(1, (mm | t).sum())
                if iou > best[0]:
                    best = (iou, dx, dy, sc)
    iou, dx, dy, sc = best
    base_iou = (m & t).sum() / max(1, (m | t).sum())
    print(k, "iou before", round(base_iou, 3), "after", round(iou, 3), "dx", dx, "dy", dy, "scale", sc)

    layer = np.dstack([cut[..., :3], a * 255])
    moved = np.stack(
        [
            ndi.affine_transform(
                layer[..., c], [1 / sc, 1 / sc], offset=[cy - (cy + dy) / sc, cx - (cx + dx) / sc], order=1
            )
            for c in range(4)
        ],
        axis=-1,
    )
    moved[..., 3] *= edge[0]
    rgba = np.clip(moved, 0, 255).astype(np.uint8)
    ys, xs = np.nonzero(rgba[..., 3] > 2)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    name = "hand-left" if k == "L" else "hand-right"
    Image.fromarray(rgba[y0:y1, x0:x1]).save(Path(OUT) / f"{name}.webp", quality=82, method=6)
    meta[k] = {"src": f"/hero/{name}.webp", "x": int(x0), "y": int(y0), "w": int(x1 - x0), "h": int(y1 - y0)}

    # Debug overlay: photo with the dot silhouette outline.
    dbg = Image.new("RGBA", (W, H), (255, 255, 255, 255))
    dbg.alpha_composite(Image.fromarray(rgba))
    d = np.asarray(dbg).copy()
    ring = t ^ ndi.binary_erosion(t, iterations=3)
    d[ring] = (255, 0, 0, 255)
    Image.fromarray(d).resize((1200, 525)).save(Path(OUT) / f"_fit_{k}.png")

json.dump(meta, open(Path(OUT) / "photo.json", "w"), indent=1)
print(meta)
