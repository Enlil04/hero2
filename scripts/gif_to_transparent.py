"""Convert a ring GIF into a transparent animated WebP with smooth alpha.

BG can be "black" (glow-on-black: alpha from brightness) or "light"
(dark ring on light bg: alpha from darkness). RGB is preserved.
"""

from PIL import Image, ImageSequence

SRC = "public/orbit2.gif"
DST = "public/orbit2.webp"
BG = "light"  # "black" or "light"
FLOOR = 58    # values below this alpha are clamped to 0 (clean background)
GAIN = 1.7    # boost remaining alpha so the ring stays crisp

src = Image.open(SRC)

frames = []
durations = []

for frame in ImageSequence.Iterator(src):
    rgba = frame.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, _ = px[x, y]
            if BG == "light":
                # Darkness drives alpha: light bg -> transparent, dark ring -> opaque
                alpha = 255 - max(r, g, b)
            else:
                # Brightness drives alpha: black bg -> transparent, bright -> opaque
                alpha = max(r, g, b)
            if alpha < FLOOR:
                alpha = 0
            else:
                alpha = min(255, int(alpha * GAIN))
            px[x, y] = (r, g, b, alpha)
    frames.append(rgba)
    durations.append(frame.info.get("duration", 60))

frames[0].save(
    DST,
    save_all=True,
    append_images=frames[1:],
    duration=durations,
    loop=0,
    format="WEBP",
    lossless=True,
    method=6,
)

print(f"Wrote {DST} with {len(frames)} frames ({src.size[0]}x{src.size[1]})")
