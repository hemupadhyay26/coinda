"""Draws the Coinda pixel-art pandas (32x32 sprites).
Run from the design folder: python3 pixel_pandas.py
Writes PixelN boards for the design canvas and preview.png."""
import struct
import zlib

N = 32
C = dict(ink='#1b1626', dark='#322a47', hi='#56497a', white='#ffffff', shade='#d3cce6', deep='#aaa0c6',
         pink='#ff8fab', gold='#ffc933', goldhi='#fff2b0', golddk='#d98a0b', red='#f2643d', redhi='#ff9168', reddk='#b83f22',
         note='#8fdcb4', notedk='#3f9e76', leaf='#5fc46b', leafdk='#2f8a46', visor='#1b1626', glint='#7ce0ff')


class Sprite:
    def __init__(self):
        self.g = [[None] * N for _ in range(N)]

    def px(self, x, y, c):
        if 0 <= x < N and 0 <= y < N:
            self.g[y][x] = c

    def ell(self, cx, cy, rx, ry, c, shade=None, dx=1.3, dy=1.6):
        for y in range(N):
            for x in range(N):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                    lit = ((x - cx + dx) / rx) ** 2 + ((y - cy + dy) / ry) ** 2 <= 1
                    self.g[y][x] = c if lit or not shade else shade

    def rect(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.px(i, j, c)

    def art(self, x, y, rows, key):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in key:
                    self.px(x + i, y + j, key[ch])

    def outline(self):
        """Dark one-pixel edge around everything drawn so far."""
        edge = [(x, y) for y in range(N) for x in range(N) if self.g[y][x] is None and any(
            0 <= x + a < N and 0 <= y + b < N and self.g[y + b][x + a] not in (None, 'ink') for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in edge:
            self.g[y][x] = 'ink'

    def head(self, dy=0, eyes='open'):
        for x in (6, 25):
            self.ell(x, 5 + dy, 3.3, 3.3, 'dark')
            self.rect(x - 1 if x < 16 else x, 4 + dy, 2, 2, 'hi')
        # inked gap so the ears read as separate from the face
        self.ell(15.5, 12 + dy, 11.6, 9.1, 'ink')
        self.ell(15.5, 12 + dy, 10.6, 8.2, 'white', 'shade')
        if eyes == 'open':
            self.art(8, 10 + dy, ['..ddd', '.dddd', 'ddwwd', 'ddwkd', 'dddd.', '.dd..'], dict(d='dark', w='white', k='ink'))
            self.art(19, 10 + dy, ['ddd..', 'dddd.', 'dwwdd', 'dwkdd', '.dddd', '..dd.'], dict(d='dark', w='white', k='ink'))
        elif eyes == 'happy':
            self.art(8, 10 + dy, ['..ddd', '.dddd', 'ddwdd', 'dwdwd', 'dddd.', '.dd..'], dict(d='dark', w='white'))
            self.art(19, 10 + dy, ['ddd..', 'dddd.', 'ddwdd', 'dwdwd', '.dddd', '..dd.'], dict(d='dark', w='white'))
        self.rect(6, 16 + dy, 2, 1, 'pink')
        self.rect(24, 16 + dy, 2, 1, 'pink')
        self.rect(14, 14 + dy, 4, 1, 'ink')
        self.rect(15, 15 + dy, 2, 1, 'ink')
        self.art(12, 16 + dy, ['...kk...', 'k..kk..k', '.kk..kk.'], dict(k='ink'))

    def coin(self, cx, cy, r):
        self.ell(cx, cy, r + 1, r + 1, 'ink')
        self.ell(cx, cy, r, r, 'golddk')
        self.ell(cx - .4, cy - .4, r - .6, r - .6, 'gold')


def saver():
    s = Sprite()
    s.ell(15.5, 24, 8.6, 6, 'white', 'shade')
    s.ell(9, 28.5, 3.4, 2.2, 'dark')
    s.ell(22, 28.5, 3.4, 2.2, 'dark')
    s.head(0)
    s.ell(8, 23.5, 2.2, 2.8, 'dark')
    s.ell(23, 23.5, 2.2, 2.8, 'dark')
    s.coin(15.5, 24.5, 5)
    s.rect(15, 22, 2, 5, 'golddk')
    s.px(12, 22, 'goldhi'); s.px(12, 23, 'goldhi'); s.px(13, 21, 'goldhi'); s.px(14, 21, 'goldhi')
    s.rect(9, 24, 3, 2, 'dark'); s.rect(20, 24, 3, 2, 'dark')
    s.px(9, 26, 'dark'); s.px(22, 26, 'dark')
    s.outline()
    return s


def peek():
    s = Sprite()
    for x, c, d in ((2, 'note', 'notedk'), (25, 'gold', 'golddk')):
        s.rect(x, 11, 5, 12, c)
        s.rect(x + 1, 13, 3, 3, d)
    s.head(0, 'happy')
    s.rect(3, 21, 26, 9, 'ink')
    s.rect(4, 22, 24, 8, 'red')
    s.rect(4, 28, 24, 2, 'reddk')
    s.rect(2, 19, 28, 4, 'ink')
    s.rect(3, 20, 26, 2, 'redhi')
    s.rect(3, 21, 26, 1, 'red')
    s.rect(13, 23, 6, 5, 'gold')
    s.rect(13, 27, 6, 1, 'golddk')
    s.rect(15, 24, 2, 3, 'ink')
    for x in (7, 21):
        s.rect(x, 18, 4, 4, 'dark')
        s.rect(x + 1, 18, 2, 1, 'hi')
    s.outline()
    return s


def bank():
    s = Sprite()
    s.ell(7, 9, 3.3, 3.3, 'dark')
    s.ell(24, 9, 3.3, 3.3, 'dark')
    s.rect(6, 8, 2, 2, 'hi'); s.rect(24, 8, 2, 2, 'hi')
    s.ell(9.5, 28, 3.6, 2.2, 'dark')
    s.ell(21.5, 28, 3.6, 2.2, 'dark')
    s.ell(15.5, 18.5, 13.4, 10.6, 'ink')
    s.ell(15.5, 18.5, 12.4, 9.7, 'white', 'shade')
    s.coin(15.5, 6, 4.4)
    s.rect(15, 4, 2, 4, 'golddk')
    s.px(12, 5, 'goldhi'); s.px(13, 4, 'goldhi')
    s.rect(9, 9, 14, 3, 'white')
    s.rect(10, 10, 12, 1, 'ink')
    s.rect(10, 11, 12, 1, 'deep')
    s.art(8, 15, ['..ddd', '.dddd', 'ddwwd', 'ddwkd', 'dddd.', '.dd..'], dict(d='dark', w='white', k='ink'))
    s.art(19, 15, ['ddd..', 'dddd.', 'dwwdd', 'dwkdd', '.dddd', '..dd.'], dict(d='dark', w='white', k='ink'))
    s.rect(5, 21, 2, 1, 'pink'); s.rect(25, 21, 2, 1, 'pink')
    s.rect(14, 19, 4, 1, 'ink'); s.rect(15, 20, 2, 1, 'ink')
    s.art(12, 21, ['...kk...', 'k..kk..k', '.kk..kk.'], dict(k='ink'))
    s.outline()
    return s


def cool():
    s = Sprite()
    s.ell(15.5, 25, 8.6, 5.6, 'white', 'shade')
    s.ell(9, 28.5, 3.4, 2.2, 'dark')
    s.ell(22, 28.5, 3.4, 2.2, 'dark')
    s.head(0, 'none')
    # stepped "8-bit" sunglasses
    s.rect(4, 9, 24, 2, 'visor')
    for x in (7, 17):
        s.rect(x, 10, 8, 2, 'visor')
        s.rect(x + 1, 12, 6, 1, 'visor')
        s.px(x + 1, 11, 'glint'); s.px(x + 2, 10, 'glint'); s.px(x + 4, 11, 'glint'); s.px(x + 5, 10, 'glint')
    # gold chain
    s.art(10, 21, ['g..........g', '.g........g.', '..gg....gg..', '....gggg....'], dict(g='gold'))
    s.rect(14, 24, 4, 4, 'gold'); s.rect(14, 27, 4, 1, 'golddk'); s.rect(15, 25, 2, 2, 'ink')
    # arm up with notes
    s.rect(26, 15, 5, 7, 'note'); s.rect(27, 17, 3, 3, 'notedk'); s.rect(24, 17, 1, 3, 'notedk')
    s.ell(7.5, 24, 2.2, 3, 'dark')
    s.rect(23, 22, 5, 3, 'dark'); s.rect(26, 20, 3, 4, 'dark')
    s.outline()
    return s


SPRITES = [
    ('PixelSaver', '1. Coin keeper', 'Hugs one big shiny coin. Clear and friendly.', '#ffd84d', saver()),
    ('PixelPeek', '2. Box buddy', 'Pops out of your savings box, happy to see you.', '#6fd3a8', peek()),
    ('PixelBank', '3. Panda bank', 'Round money bank with a coin going in.', '#ff9d8a', bank()),
    ('PixelCool', '4. Boss panda', 'Shades, gold chain and a fistful of notes.', '#9a88f5', cool()),
]


def svg(sprite, size, attrs):
    out = []
    for y, row in enumerate(sprite.g):
        x = 0
        while x < N:
            c, start = row[x], x
            while x < N and row[x] == c:
                x += 1
            if c:
                out.append(f'<rect x="{start}" y="{y}" width="{x - start}" height="1" fill="{C[c]}"></rect>')
    return f'<svg {attrs} width="{size}" height="{size}" viewBox="0 0 {N} {N}" shape-rendering="crispEdges">{"".join(out)}</svg>'


PAGE = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Pixel mascot: {name}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@600;700&amp;family=Inter:wght@400;600&amp;display=swap">
<style>
body{{margin:0}}
@keyframes hop{{50%{{transform:translateY(-10px)}}}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}}}
</style>
</helmet>
<div style="width: 420px; height: 620px; box-sizing: border-box; background: #ffffff; color: #1b1626; font-family: Inter, sans-serif; display: flex; flex-direction: column">
<div style="height: 390px; background: {bg}; display: flex; align-items: center; justify-content: center">
<div style="width: 320px; height: 320px; animation: hop 1s steps(1) infinite">{big}</div>
</div>
<div style="flex: 1; padding: 20px 28px 24px; display: flex; flex-direction: column; justify-content: space-between">
<div style="display: flex; flex-direction: column; gap: 4px">
<h1 style="margin: 0; font-family: 'Pixelify Sans', monospace; font-size: 36px; font-weight: 700; line-height: 1.1">{name}</h1>
<p style="margin: 0; font-size: 17px; line-height: 1.4">{text}</p>
</div>
<div style="display: flex; align-items: center; gap: 14px">
<div style="width: 76px; height: 76px; border-radius: 18px; background: {bg}; display: flex; align-items: center; justify-content: center">{mid}</div>
<div style="width: 44px; height: 44px; border-radius: 11px; background: {bg}; display: flex; align-items: center; justify-content: center">{small}</div>
<span style="font-size: 15px">As an app icon</span>
</div>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":420,"height":620}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''


def preview(path, scale=10):
    rgb = lambda h: bytes(int(h[i:i + 2], 16) for i in (1, 3, 5))
    rows = b''
    for y in range(N):
        line = b''.join(rgb(C[c] if c else bg) * scale for *_, bg, s in SPRITES for c in s.g[y])
        rows += (b'\0' + line) * scale
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', N * scale * len(SPRITES), N * scale, 8, 2, 0, 0, 0))
                + chunk(b'IDAT', zlib.compress(rows)) + chunk(b'IEND', b''))


for file, name, text, bg, s in SPRITES:
    with open(file + '.dc.html', 'w', encoding='utf-8', newline='\n') as f:
        f.write(PAGE.format(name=name, text=text, bg=bg, big=svg(s, 320, f'role="img" aria-label="{name}"'),
                            mid=svg(s, 64, 'aria-hidden="true"'), small=svg(s, 32, 'aria-hidden="true"')))
preview('preview.png')
