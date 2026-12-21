#!/usr/bin/env python3
"""Make one 1200x900 title card per journal post for Google Business Profile posts.

Writes assets/journal-cards/<slug>.jpg for every journal/*.html that has no card yet
(--all rebuilds every card). No prices and no savings figures on a card: title and logo only.
"""
import glob, html, os, re, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "journal-cards")
NAVY, GREEN, SAGE = (20, 40, 62), (124, 144, 80), (190, 205, 165)


def font(name, size):
    return ImageFont.truetype(os.path.join(ROOT, "scripts", "fonts", "Poppins-%s.ttf" % name), size)


def title_of(path):
    s = open(path, encoding="utf-8").read()
    m = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S) or re.search(r"<title>(.*?)</title>", s, re.S)
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", m.group(1))).split())


def wrap(draw, text, f, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if cur and draw.textlength(t, font=f) > width:
            lines.append(cur)
            cur = w
        else:
            cur = t
    return lines + [cur]


def card(title, dest):
    im = Image.new("RGB", (1200, 900), NAVY)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 1200, 16), fill=GREEN)
    mark = Image.open(os.path.join(ROOT, "assets", "logo-mark-light.png")).convert("RGBA")
    mark = mark.resize((96, round(96 * mark.height / mark.width)), Image.LANCZOS)
    im.paste(mark, (90, 80), mark)
    d.text((212, 132), "Refined Cost Segregation", font=font("Bold", 38), fill="white", anchor="lm")
    for size in range(76, 43, -4):
        f = font("Bold", size)
        lines = wrap(d, title, f, 1020)
        if len(lines) * size * 1.25 <= 480:
            break
    y = 500 - len(lines) * size * 1.25 / 2
    for ln in lines:
        d.text((90, y), ln, font=f, fill="white")
        y += size * 1.25
    d.text((90, 800), "From the journal  ·  refinedcostseg.com", font=font("Medium", 30), fill=SAGE)
    im.save(dest, quality=86, optimize=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    made = 0
    for p in sorted(glob.glob(os.path.join(ROOT, "journal", "*.html"))):
        slug = os.path.basename(p)[:-5]
        dest = os.path.join(OUT, slug + ".jpg")
        if slug == "index" or (os.path.exists(dest) and "--all" not in sys.argv):
            continue
        card(title_of(p), dest)
        made += 1
    print("cards made: %d" % made)


if __name__ == "__main__":
    main()
