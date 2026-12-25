"""Draws the RealityCheck logo (a magnifying glass with a check mark) as PNG files.

Run from the project folder:  python3 scripts/make-icons.py
Needs only Python itself. Edit the numbers below to change the logo.
"""
import math
import struct
import zlib

SIZE = 1024
EMERALD, LIME, WHITE, CHARCOAL = (0, 245, 160), (200, 255, 61), (242, 255, 250), (1, 8, 6)


def segment_distance(x, y, ax, ay, bx, by):
    """Distance from a point to the line between a and b."""
    dx, dy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(x - ax - t * dx, y - ay - t * dy)


def logo_pixel(x, y, pixel):
    """Colour and opacity of the logo at (x, y), where 0..1 spans the drawing."""
    ring = abs(math.hypot(x - 0.44, y - 0.44) - 0.27) - 0.040
    handle = segment_distance(x, y, 0.65, 0.65, 0.82, 0.82) - 0.052
    check = min(segment_distance(x, y, 0.32, 0.45, 0.41, 0.54),
                segment_distance(x, y, 0.41, 0.54, 0.57, 0.35)) - 0.038
    nearest = min(ring, handle, check)
    opacity = max(0.0, min(1.0, 0.5 - nearest / pixel))  # soft, smooth edges
    if check <= min(ring, handle):
        return WHITE, opacity
    mix = max(0.0, min(1.0, (x + y - 0.3) / 1.4))  # emerald to lime, diagonally
    return tuple(round(a + (b - a) * mix) for a, b in zip(EMERALD, LIME)), opacity


def write_png(path, scale, background=None, one_colour=None, draw=True):
    """scale: how much of the image the logo fills. background=None is transparent."""
    rows = bytearray()
    for py in range(SIZE):
        rows.append(0)
        for px in range(SIZE):
            x = ((px + 0.5) / SIZE - 0.5) / scale + 0.49
            y = ((py + 0.5) / SIZE - 0.5) / scale + 0.49
            colour, opacity = logo_pixel(x, y, 1 / (SIZE * scale)) if draw else (EMERALD, 0.0)
            if one_colour:
                colour = one_colour
            if background:
                colour = tuple(round(b + (c - b) * opacity) for c, b in zip(colour, background))
                opacity = 1.0
            rows.extend((*colour, round(opacity * 255)))

    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))

    header = struct.pack('>IIBBBBB', SIZE, SIZE, 8, 6, 0, 0, 0)
    with open(path, 'wb') as file:
        file.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header)
                   + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b''))
    print('wrote', path)


write_png('assets/icon.png', 0.85, background=CHARCOAL)
write_png('assets/splash-icon.png', 1.1)
write_png('assets/android-icon-foreground.png', 0.68)
write_png('assets/android-icon-monochrome.png', 0.68, one_colour=(255, 255, 255))
write_png('assets/android-icon-background.png', 1.0, background=CHARCOAL, draw=False)
