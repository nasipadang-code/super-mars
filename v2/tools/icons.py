# Membuat ikon aplikasi Super Mars 2 (wajah Mars bertopeng biru di atas sinar matahari oranye).
# Jalankan: python3 tools/icons.py  (butuh Pillow). Hasil: icons/*.png
import math
from PIL import Image, ImageDraw
LINE = (43, 35, 80); ORANGE = (255, 138, 31); YELLOW = (255, 209, 64); GRAY = (176, 184, 201)
GRAY2 = (148, 156, 176); PINK = (255, 154, 178); BLUE = (52, 120, 230); WHITE = (255, 255, 255)

def icon(size, maskable=False):
    S = size * 4  # gambar besar lalu diperkecil supaya tepinya halus
    im = Image.new("RGBA", (S, S), ORANGE + (255,))
    d = ImageDraw.Draw(im)
    c = S / 2
    for i in range(16):  # sinar matahari
        a0 = i * math.pi * 2 / 16; a1 = a0 + math.pi / 16
        d.polygon([(c, c), (c + math.cos(a0) * S, c + math.sin(a0) * S), (c + math.cos(a1) * S, c + math.sin(a1) * S)], fill=(255, 168, 64))
    k = 0.72 if maskable else 0.9  # ikon maskable diberi ruang aman di tepi
    R = S * 0.3 * k; cy = c + S * 0.05 * k; lw = max(4, int(S * 0.018 * k))
    def ear(sign):
        bx = c + sign * R * 0.62
        pts = [(bx - sign * R * 0.42, cy - R * 0.55), (bx + sign * R * 0.3, cy - R * 1.45), (bx + sign * R * 0.5, cy - R * 0.35)]
        d.polygon(pts, fill=GRAY, outline=LINE, width=lw)
        inner = [(bx - sign * R * 0.2, cy - R * 0.6), (bx + sign * R * 0.25, cy - R * 1.2), (bx + sign * R * 0.35, cy - R * 0.5)]
        d.polygon(inner, fill=PINK)
    ear(-1); ear(1)
    d.ellipse([c - R, cy - R * 0.92, c + R, cy + R * 0.92], fill=GRAY, outline=LINE, width=lw)
    # topeng biru
    d.rounded_rectangle([c - R * 0.98, cy - R * 0.42, c + R * 0.98, cy + R * 0.02], radius=R * 0.2, fill=BLUE, outline=LINE, width=lw)
    for sx in (-1, 1):
        ex = c + sx * R * 0.4; ey = cy - R * 0.2; er = R * 0.2
        d.ellipse([ex - er, ey - er, ex + er, ey + er], fill=WHITE, outline=LINE, width=lw)
        pr = er * 0.55
        d.ellipse([ex - pr, ey - pr + er * 0.1, ex + pr, ey + pr + er * 0.1], fill=LINE)
        d.ellipse([ex - pr * 0.2 - pr * 0.3, ey - pr * 0.4, ex + pr * 0.2 - pr * 0.3, ey], fill=WHITE)
    # pipi, hidung, senyum
    for sx in (-1, 1):
        d.ellipse([c + sx * R * 0.62 - R * 0.14, cy + R * 0.2, c + sx * R * 0.62 + R * 0.14, cy + R * 0.34], fill=PINK)
    d.polygon([(c - R * 0.09, cy + R * 0.12), (c + R * 0.09, cy + R * 0.12), (c, cy + R * 0.22)], fill=PINK, outline=LINE)
    d.arc([c - R * 0.32, cy + R * 0.05, c + R * 0.32, cy + R * 0.55], 20, 160, fill=LINE, width=lw)
    # bintang di dahi
    sr = R * 0.16; sxx = c; syy = cy - R * 0.66
    pts = []
    for i in range(10):
        r = sr if i % 2 == 0 else sr * 0.45; a = -math.pi / 2 + i * math.pi / 5
        pts.append((sxx + math.cos(a) * r, syy + math.sin(a) * r))
    d.polygon(pts, fill=YELLOW, outline=LINE, width=max(2, lw // 2))
    return im.resize((size, size), Image.LANCZOS)

icon(192).save("icons/icon-192.png")
icon(512).save("icons/icon-512.png")
icon(512, True).save("icons/icon-maskable-512.png")
icon(180).convert("RGB").save("icons/apple-touch-icon.png")
print("ok")
