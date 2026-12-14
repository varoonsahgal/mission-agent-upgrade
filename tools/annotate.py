#!/usr/bin/env python3
"""Draw red "click here" marks on lab screenshots.

Originals stay untouched in assets/img/shots/. Marked copies are written to
assets/img/marked/ (same file name). Pages that want the marked copy point
their <img src> at ../assets/img/marked/NAME.webp.

Specs live in tools/marks/*.json, one file per mission:
{
  "m03-05-add-action-condition.webp": [
    {"box": [x0, y0, x1, y1]},            # rounded red rectangle around a control
    {"ring": [cx, cy, r]},               # red circle around a small control (+, ⋮, icon)
    {"arrow": [x_tail, y_tail, x_head, y_head]},   # thick red arrow pointing at the head
    {"badge": [cx, cy, "1"]},            # red numbered dot (match the step number in the text)
    {"label": [x, y, "Select +"], "anchor": "lm"}  # red pill with white text; anchor = PIL text anchor
  ],
  "m09-filter-query.webp": {"src": "m06-14-get-items-filter.webp", "marks": [...]}   # a second marked copy
}
All coordinates are pixels of the ORIGINAL image.

Commands
  python3 tools/annotate.py grid NAME [step]           -> scratch PNG with a labelled coordinate grid
  python3 tools/annotate.py zoom NAME x0 y0 x1 y1 [step] -> scratch PNG of a crop with a fine grid
  python3 tools/annotate.py render [marks/m03.json ...]  -> write marked images (all spec files if none given)
  python3 tools/annotate.py preview NAME                 -> scratch PNG of the marked image (to check it)
Scratch files go to $ANNOTATE_SCRATCH (default /tmp/annotate).
"""
import json, os, sys, glob, math
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "img", "shots")
OUT = os.path.join(ROOT, "assets", "img", "marked")
SPECS = os.path.join(ROOT, "tools", "marks")
SCRATCH = os.environ.get("ANNOTATE_SCRATCH", "/tmp/annotate")
RED = (230, 20, 40, 255)
WHITE = (255, 255, 255, 255)
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def font(px):
    try:
        return ImageFont.truetype(FONT, int(px))
    except Exception:
        return ImageFont.load_default()


def unit(w):
    # stroke width scaled to the image so marks look the same once the page shrinks it
    return max(4, round(w / 260))


def draw_marks(im, marks):
    im = im.convert("RGBA")
    w, h = im.size
    s = unit(w)
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    halo = max(2, s // 2)  # white outline so red shows on red/dark UI too

    def rrect(box, width, color):
        x0, y0, x1, y1 = box
        rad = min(s * 3, (x1 - x0) // 2, (y1 - y0) // 2)
        d.rounded_rectangle([x0, y0, x1, y1], radius=rad, outline=color, width=width)

    def arrow(x0, y0, x1, y1, width, color, head):
        ang = math.atan2(y1 - y0, x1 - x0)
        # stop the shaft inside the head so the tip stays sharp
        bx, by = x1 - head * 0.8 * math.cos(ang), y1 - head * 0.8 * math.sin(ang)
        d.line([x0, y0, bx, by], fill=color, width=width)
        left = (x1 - head * math.cos(ang - 0.45), y1 - head * math.sin(ang - 0.45))
        right = (x1 - head * math.cos(ang + 0.45), y1 - head * math.sin(ang + 0.45))
        d.polygon([(x1, y1), left, right], fill=color)

    for m in marks:
        if "box" in m:
            x0, y0, x1, y1 = m["box"]
            pad = m.get("pad", s)
            b = [x0 - pad, y0 - pad, x1 + pad, y1 + pad]
            rrect([b[0] - halo, b[1] - halo, b[2] + halo, b[3] + halo], s + 2 * halo, WHITE)
            rrect(b, s, RED)
        elif "ring" in m:
            cx, cy, r = m["ring"]
            r = r + m.get("pad", s)
            d.ellipse([cx - r - halo, cy - r - halo, cx + r + halo, cy + r + halo], outline=WHITE, width=s + 2 * halo)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=RED, width=s)
        elif "arrow" in m:
            x0, y0, x1, y1 = m["arrow"]
            head = s * 5
            arrow(x0, y0, x1, y1, s + 2 * halo + 2, WHITE, head + 2 * halo + 2)
            arrow(x0, y0, x1, y1, s + 2, RED, head)
        elif "badge" in m:
            cx, cy, txt = m["badge"]
            r = max(14, round(w / 68)) if "r" not in m else m["r"]
            d.ellipse([cx - r - halo, cy - r - halo, cx + r + halo, cy + r + halo], fill=WHITE)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=RED)
            d.text((cx, cy + 1), str(txt), font=font(r * 1.25), fill=WHITE, anchor="mm")
        elif "label" in m:
            x, y, txt = m["label"]
            f = font(m.get("size", max(14, round(w / 62))))
            anchor = m.get("anchor", "lm")
            bb = d.textbbox((x, y), txt, font=f, anchor=anchor)
            px, py = s * 2, s
            box = [bb[0] - px, bb[1] - py, bb[2] + px, bb[3] + py]
            d.rounded_rectangle([box[0] - halo, box[1] - halo, box[2] + halo, box[3] + halo], radius=s * 3, fill=WHITE)
            d.rounded_rectangle(box, radius=s * 3, fill=RED)
            d.text((x, y), txt, font=f, fill=WHITE, anchor=anchor)
        else:
            raise SystemExit("unknown mark: %r" % (m,))
    return Image.alpha_composite(im, layer)


def load_specs(paths):
    spec = {}
    for p in paths:
        with open(p) as fh:
            data = json.load(fh)
        for k, v in data.items():
            if k.startswith("_"):
                continue
            if k in spec:
                raise SystemExit("%s is marked in two spec files" % k)
            spec[k] = v
    return spec


def render(paths):
    spec = load_specs(paths)
    os.makedirs(OUT, exist_ok=True)
    for name, marks in sorted(spec.items()):
        src = os.path.join(SRC, name)
        if isinstance(marks, dict):  # {"src": "other.webp", "marks": [...]}: a second marked copy of one shot
            src = os.path.join(SRC, marks["src"])
            marks = marks["marks"]
        if not os.path.exists(src):
            raise SystemExit("missing source image: " + src)
        im = draw_marks(Image.open(src), marks)
        im.convert("RGB").save(os.path.join(OUT, name), "WEBP", quality=88, method=6)
        print("marked", name, len(marks), "marks")


def grid(name, x0=0, y0=0, x1=None, y1=None, step=None, marked=False):
    base = os.path.join(OUT if marked else SRC, name)
    im = Image.open(base).convert("RGB")
    W, H = im.size
    x1 = W if x1 is None else x1
    y1 = H if y1 is None else y1
    crop = im.crop((x0, y0, x1, y1))
    cw = x1 - x0
    step = step or (100 if cw > 1000 else 50 if cw > 400 else 20)
    # upscale small crops so text is readable
    scale = max(1, 1400 // max(cw, 1)) if cw < 1400 else 1
    if scale > 1:
        crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
    d = ImageDraw.Draw(crop, "RGBA")
    f = font(max(12, 14 * (1 if scale == 1 else 1)))
    start_x = (x0 // step + 1) * step
    for gx in range(start_x - step, x1 + 1, step):
        if gx < x0:
            continue
        X = (gx - x0) * scale
        d.line([X, 0, X, crop.height], fill=(0, 160, 255, 110), width=1)
        d.text((X + 2, 2), str(gx), font=f, fill=(0, 90, 220, 255))
    start_y = (y0 // step + 1) * step
    for gy in range(start_y - step, y1 + 1, step):
        if gy < y0:
            continue
        Y = (gy - y0) * scale
        d.line([0, Y, crop.width, Y], fill=(0, 160, 255, 110), width=1)
        d.text((2, Y + 2), str(gy), font=f, fill=(0, 90, 220, 255))
    os.makedirs(SCRATCH, exist_ok=True)
    tag = "grid" if (x0, y0, x1, y1) == (0, 0, W, H) else "zoom-%d-%d-%d-%d" % (x0, y0, x1, y1)
    out = os.path.join(SCRATCH, "%s.%s.png" % (os.path.splitext(name)[0], tag))
    crop.save(out)
    print(out, "(original %dx%d, grid every %dpx)" % (W, H, step))


def preview(name):
    im = Image.open(os.path.join(OUT, name)).convert("RGB")
    os.makedirs(SCRATCH, exist_ok=True)
    if im.width > 1600:
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    out = os.path.join(SCRATCH, os.path.splitext(name)[0] + ".preview.png")
    im.save(out)
    print(out)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        raise SystemExit(__doc__)
    cmd = a[0]
    if cmd == "grid":
        grid(a[1], step=int(a[2]) if len(a) > 2 else None)
    elif cmd == "zoom":
        x0, y0, x1, y1 = map(int, a[2:6])
        grid(a[1], x0, y0, x1, y1, step=int(a[6]) if len(a) > 6 else None)
    elif cmd == "render":
        render(a[1:] or sorted(glob.glob(os.path.join(SPECS, "*.json"))))
    elif cmd == "preview":
        preview(a[1])
    else:
        raise SystemExit(__doc__)
