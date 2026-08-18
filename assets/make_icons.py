#!/usr/bin/env python3
"""Generate the extension icons: teal rounded square + white subtitle bar
with text lines + amber AI sparkle. Drawn at 4x, downscaled with LANCZOS."""
from PIL import Image, ImageDraw

MASTER = 512
TEAL = (15, 118, 110, 255)        # #0f766e
DARK_TEAL = (19, 78, 74, 255)     # #134e4a (text lines)
WHITE = (255, 255, 255, 255)
AMBER = (245, 158, 11, 255)       # #f59e0b


def sparkle_points(cx, cy, r):
    k = 0.22
    return [
        (cx, cy - r),
        (cx + r * k, cy - r * k),
        (cx + r, cy),
        (cx + r * k, cy + r * k),
        (cx, cy + r),
        (cx - r * k, cy + r * k),
        (cx - r, cy),
        (cx - r * k, cy - r * k),
    ]


def draw_master():
    img = Image.new("RGBA", (MASTER, MASTER), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    S = MASTER

    # Background: rounded square (slight radius)
    r_bg = int(S * 0.22)
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=r_bg, fill=TEAL)

    # Subtitle caption bar (white)
    bx0, bx1 = int(S * 0.14), int(S * 0.86)
    by0, by1 = int(S * 0.56), int(S * 0.84)
    r_bar = int(S * 0.06)
    d.rounded_rectangle([bx0, by0, bx1, by1], radius=r_bar, fill=WHITE)

    # Two "text lines" inside the bar
    line_h = int(S * 0.055)
    r_line = int(S * 0.03)
    lx0, lx1 = int(S * 0.24), int(S * 0.76)
    d.rounded_rectangle([lx0, int(S * 0.62), lx1, int(S * 0.62) + line_h], radius=r_line, fill=DARK_TEAL)
    d.rounded_rectangle([lx0, int(S * 0.72), int(S * 0.60), int(S * 0.72) + line_h], radius=r_line, fill=DARK_TEAL)

    # AI sparkle (4-point star, amber), top right
    d.polygon(sparkle_points(int(S * 0.80), int(S * 0.235), int(S * 0.135)), fill=AMBER)

    return img


def main():
    master = draw_master()
    sizes = [128, 48, 32, 16]
    for s in sizes:
        icon = master.resize((s, s), Image.LANCZOS)
        path = f"assets/icon{s}.png"
        icon.save(path, "PNG")
        print(f"wrote {path} ({s}x{s})")


if __name__ == "__main__":
    main()
