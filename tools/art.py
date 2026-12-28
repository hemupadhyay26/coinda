"""Turns the artwork on the design board into app/art.js and the app icons.
Run from the project folder: python3 tools/art.py  (only needed after the artwork changes)"""
import re
import struct
import zlib

html = open('design/NewHome.dc.html', encoding='utf-8').read()
svgs = re.findall(r'<svg[^>]*?viewBox="([^"]*)"[^>]*>(.*?)</svg>', html, re.S)


def squares(body):
    return [(*map(int, m[:4]), m[4]) for m in re.findall(r'<rect x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="(\d+)" fill="([^"]*)"></rect>', body)]


def small(body):
    """Joins neighbouring squares of one colour into one path, keeping the drawing order."""
    out, last = [], None
    for x, y, w, h, c in squares(body):
        d = f'M{x} {y}h{w}v{h}h-{w}z'
        if c == last:
            out[-1] = out[-1][:-3] + d + '"/>'
        else:
            out.append(f'<path fill="{c}" d="{d}"/>')
        last = c
    return ''.join(out)


def sprite(body):
    """Same, for sprites: their squares never overlap, so all of one colour can be joined."""
    by = {}
    for q in squares(body):
        by.setdefault(q[4], []).append(q)
    return ''.join(f'<path fill="{c}" d="' + ''.join(f'M{x} {y}h{w}v{h}h-{w}z' for x, y, w, h, _ in q) + '"/>' for c, q in by.items())


def scene(body):
    parts = re.split(r'(<g class="\w+">.*?</g>)', body, flags=re.S)
    return ''.join(re.sub(r'(<g class="\w+">)(.*)(</g>)', lambda m: m[1] + small(m[2]) + m[3], p, flags=re.S) if p.startswith('<g') else small(p) for p in parts)


box32 = [b for v, b in svgs if v == '0 0 32 32']
one = lambda view: next(b for v, b in svgs if v == view)
assert len(box32) == 4, len(box32)
art = dict(scene=scene(one('0 0 98 86')), panda=sprite(box32[0]), box=sprite(box32[1]), happy=sprite(box32[2]), serious=sprite(box32[3]),
           paws=small(one('0 0 32 5')), party=small(one('0 0 50 25')), face=sprite(one('0 0 12 9')), coin=small(one('0 0 14 3')), cointop=small(one('0 0 14 4')),
           leaf=small(one('0 0 6 4')), chest=small(one('0 0 13 11')), walker=small(one('-1 -1 14 11')))
assert all(art.values())
with open('app/art.js', 'w', encoding='utf-8', newline='\n') as f:
    f.write("'use strict';\n// Made by tools/art.py from the design board. Do not edit by hand.\nconst ART = {\n")
    f.write(''.join(f"  {k}: '{v}',\n" for k, v in art.items()) + '};\n')

# ---------- App icon: Box buddy in the midday colours ----------
css = re.search(r':root,\[data-time=midday\]\{(.*?)\}', html)[1]
V = dict(re.findall(r'--(\w+):(#\w{6})', css))
rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def colour(c):
    m = re.fullmatch(r'color-mix\(in srgb, var\(--(\w+)\) (\d+)%, (#\w{6})\)', c)
    if m:
        p = int(m[2]) / 100
        return tuple(round(a * p + b * (1 - p)) for a, b in zip(rgb(V[m[1]]), rgb(m[3])))
    m = re.fullmatch(r'var\(--(\w+)\)', c)
    return rgb(V[m[1]] if m else c)


def icon(name, size, cell):
    px = [[rgb(V['leaf']) if y > size * .74 else rgb(V['sky']) for _ in range(size)] for y in range(size)]
    off = (size - 32 * cell) // 2
    for part in box32[:2]:
        for x, y, w, h, c in squares(part):
            for j in range(off + y * cell, off + (y + h) * cell):
                px[j][off + x * cell:off + (x + w) * cell] = [colour(c)] * (w * cell)
    raw = b''.join(b'\0' + bytes(v for p in row for v in p) for row in px)
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    with open(f'app/icons/{name}.png', 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>2I5B', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))


# Android may cut the maskable icon to a circle, so its drawing is smaller and stays inside it.
for name, size, cell in (('icon-180', 180, 4), ('icon-192', 192, 4), ('icon-512', 512, 12), ('icon-maskable-512', 512, 10)):
    icon(name, size, cell)
print({k: len(v) for k, v in art.items()})
