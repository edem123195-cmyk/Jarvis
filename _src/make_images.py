"""Значки сайта и картинка для превью ссылок (og.png) в стиле иконки приложения."""
import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(SITE, "assets", "img")
TEAL = (46, 230, 230)

open(os.path.join(IMG, "favicon.svg"), "w", encoding="utf-8").write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><rect width="108" height="108" rx="24" fill="#03141B"/>'
    '<path d="M65,34.95 A22,22 0 1,1 43,34.95" fill="none" stroke="#2EE6E6" stroke-width="6" stroke-linecap="round"/>'
    '<circle cx="54" cy="54" r="7" fill="#2EE6E6"/></svg>\n')


def ring(d, cx, cy, r, w):
    d.arc([cx - r, cy - r, cx + r, cy + r], -60, 240, fill=TEAL, width=w)
    for a in (-60, 240):
        rr = r - w / 2
        x, y = cx + rr * math.cos(math.radians(a)), cy + rr * math.sin(math.radians(a))
        d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=TEAL)
    k = r * 0.25
    d.ellipse([cx - k, cy - k, cx + k, cy + k], fill=TEAL)


def bg(w, h):
    img = Image.new("RGB", (w, h), (3, 20, 27))
    g = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse([w * 0.55, -h * 0.5, w * 1.3, h * 0.9], fill=(9, 72, 84, 200))
    img.paste(g.filter(ImageFilter.GaussianBlur(h * 0.25)), (0, 0), g.filter(ImageFilter.GaussianBlur(h * 0.25)))
    return img


S = 4
ic = bg(180 * S, 180 * S)
ring(ImageDraw.Draw(ic), 90 * S, 90 * S, 50 * S, 9 * S)
ic.resize((180, 180), Image.LANCZOS).save(os.path.join(IMG, "icon-180.png"))

W, H = 1200 * 2, 630 * 2
og = bg(W, H).convert("RGBA")
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(glow).ellipse([W * 0.08, H * 0.18, W * 0.42, H * 0.82], fill=TEAL + (60,))
og.alpha_composite(glow.filter(ImageFilter.GaussianBlur(120)))
d = ImageDraw.Draw(og)
ring(d, W * 0.25, H * 0.5, H * 0.24, int(H * 0.035))
title = ImageFont.truetype("C:/Windows/Fonts/bahnschrift.ttf", int(H * 0.15))
try:
    title.set_variation_by_name("SemiBold")
except Exception:
    pass
sub = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", int(H * 0.065))
d.text((W * 0.48, H * 0.30), "J.A.R.V.I.S.", font=title, fill=(255, 255, 255))
d.text((W * 0.48, H * 0.55), "Скажите. Джарвис сделает.", font=sub, fill=(191, 247, 242))
d.text((W * 0.48, H * 0.65), "Голосовой ассистент для Android", font=sub, fill=(134, 162, 166))
og.resize((1200, 630), Image.LANCZOS).convert("RGB").save(os.path.join(IMG, "og.png"))
print("ok")
