"""Builds the Coinda "new look" design boards around the Box buddy panda.
Run from the design folder: python3 new_look.py"""
import re

from pixel_pandas import C, Sprite, svg


KEYS = 'sky hill cloud leaf leafdk main gold ink edge page shine note100 note200 note500'.split()
PALETTES = [
    ('Bamboo', 'Bamboo', '#cddccb #b5cab2 #f6faf4 #93b08c #5f7f5e #dc9a85 #e5c783 #2d3430 #5d6b61 #f8faf6 #ffffff #dcd6e8 #f0e3bd #d2e3d2'),
    ('Mist', 'Mist blue', '#cbdce6 #b2c8d6 #f7fbfd #97b3a4 #628173 #e3a886 #e8cf95 #27323d #566676 #f7fafc #ffffff #d9d6ea #f1e4c0 #cfe2dc'),
    ('Dusk', 'Lavender dusk', '#d8d2e6 #c2bad8 #fbf9fd #a3b29e #6d7f6d #d298a8 #e5c98f #312c40 #6a6280 #faf8fc #ffffff #dad2ec #f0e2c2 #d3e0d6'),
    ('Clay', 'Clay rose', '#ecd6ce #dfc1b6 #fdf7f4 #abb48f #77805f #cc8873 #e3c07f #3b2b28 #7a605a #fdf8f6 #ffffff #e0d6e6 #f2e0b9 #d7e0cd'),
    ('Honey', 'Soft honey', '#eee0bb #e0cd9d #fdf9ec #aab37f #757f4e #93b3a0 #dfb262 #37301f #756a4e #fcfbf6 #ffffff #dcd5e6 #f3dfa6 #d5e1cb'),
    ('Night', 'Night forest', '#56627f #4a5571 #5f6b87 #4f6b58 #3a5043 #98523f #cda962 #eeeaf4 #7f86a0 #1f2230 #4a5068 #4a4363 #5f5236 #3a5548'),
]


# The phone's clock picks one of these six muted colour sets: (first hour, sun colour, sun position)
P = {f: vals for f, _, vals in PALETTES}
TIMES = {
    'dawn': (5, P['Clay'], '#e59a7c', (15, 50)),
    'morning': (7, P['Mist'], '#f3d27a', (15, 27)),
    'midday': (11, P['Bamboo'], '#f1cd74', (76, 22)),
    'afternoon': (15, P['Honey'], '#eda94a', (77, 34)),
    'evening': (18, P['Dusk'], '#e2845f', (71, 50)),
    'night': (20, P['Night'], '#e2845f', (71, 95)),
}


def css(vals):
    return ';'.join(f'--{k}:{v}' for k, v in zip(KEYS, vals.split()))


def buddy_top():
    s = Sprite()
    for x, c, d in ((2, 'note', 'notedk'), (25, 'gold', 'golddk')):
        s.rect(x, 11, 5, 14, c)
        s.rect(x + 1, 13, 3, 3, d)
    s.head(0, 'happy')
    s.outline()
    return s


def peeker(mood):
    """Panda looking over the top of a pop-up, paws on its edge."""
    s = Sprite()
    s.head(0, 'happy' if mood == 'happy' else 'open')
    if mood != 'happy':  # small straight mouth: a serious question
        s.rect(12, 16, 8, 3, 'white')
        s.rect(14, 17, 4, 1, 'ink')
    s.outline()
    paws = ''.join(R(x, 0, 5, 5, C['ink']) + R(x + 1, 0, 3, 4, C['dark']) + R(x + 1, 0, 2, 1, C['hi']) for x in (6, 21))
    at = 'position: absolute; left: 50%; margin-left: -64px; width: 128px'
    return (f'<div aria-hidden="true" style="{at}; top: -76px; height: 76px; overflow: hidden">{svg(s, 128, "")}</div>'
            f'<svg aria-hidden="true" width="128" height="20" viewBox="0 0 32 5" shape-rendering="crispEdges" style="{at}; top: -8px">{paws}</svg>')


def buddy_box():
    s = Sprite()
    s.rect(4, 22, 24, 8, 'red')
    s.rect(4, 28, 24, 2, 'reddk')
    s.rect(3, 19, 26, 2, 'redhi')
    s.rect(3, 20, 26, 1, 'red')
    s.rect(3, 21, 26, 1, 'ink')
    s.rect(13, 23, 6, 5, 'gold')
    s.rect(13, 27, 6, 1, 'golddk')
    s.rect(15, 24, 2, 3, 'ink')
    for x in (7, 21):
        s.rect(x, 17, 4, 4, 'dark')
        s.rect(x + 1, 17, 2, 1, 'hi')
    s.outline()
    return s


def rects(rows, key):
    out = []
    for y, r in enumerate(rows):
        x = 0
        while x < len(r):
            ch, a = r[x], x
            while x < len(r) and r[x] == ch:
                x += 1
            if ch in key:
                out.append(f'<rect x="{a}" y="{y}" width="{x - a}" height="1" fill="{key[ch]}"></rect>')
    return ''.join(out)


FACE = rects(['dd........dd', 'ddwwwwwwwwdd', '.wwwwwwwwww.', '.wwddwwddww.', '.wdddwwdddw.', '.wddwwwwddw.', '.wwwwddwwww.', '.pwwwddwwwp.', '..wwwwwwww..'],
             dict(d=C['ink'], w='#ffffff', p=C['pink']))
R = lambda x, y, w, h, c: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"></rect>'


def sky_things():
    stars = ''.join(R(x, y, 1, 1, '#f3ecd2') for x, y in ((9, 8), (15, 17), (22, 25), (10, 25), (20, 40), (26, 36), (88, 7), (82, 15), (73, 37), (79, 44), (90, 34), (-8, 14), (-20, 30), (104, 18), (116, 32)))
    disc = lambda c: ''.join(R(x, y, w, h, c) for x, y, w, h in ((3, 0, 6, 12), (1, 1, 10, 10), (0, 3, 12, 6)))
    moon = ''.join(R(x, y, w, 1, '#f3ecd2') for y, (x, w) in enumerate(((4, 4), (2, 4), (1, 4), (1, 3), (0, 4), (0, 4), (0, 5), (1, 5), (1, 9), (2, 7), (4, 4))))
    return f'<g class="stars">{stars}</g><g class="sun">{disc("var(--sun)")}</g><g class="moon">{moon}</g>'


def coin():
    e, c, hi, lo = '#3d3750', 'var(--c)', 'color-mix(in srgb, var(--c) 45%, #ffffff)', 'color-mix(in srgb, var(--c) 68%, #3d3750)'
    o = [R(4, 0, 4, 12, e), R(2, 1, 8, 10, e), R(1, 2, 10, 8, e), R(0, 4, 12, 4, e)]
    o += [R(4, 1, 4, 10, c), R(2, 2, 8, 8, c), R(1, 4, 10, 4, c)]
    o += [R(4, 1, 3, 1, hi), R(2, 2, 2, 1, hi), R(2, 3, 1, 1, hi), R(1, 4, 1, 3, hi), R(5, 10, 3, 1, lo), R(8, 9, 2, 1, lo), R(10, 5, 1, 3, lo)]
    o += [R(4, 3, 4, 1, lo), R(4, 5, 4, 1, lo), R(6, 4, 1, 1, lo), R(5, 6, 1, 1, lo), R(6, 7, 1, 1, lo), R(7, 8, 1, 1, lo)]  # rupee sign
    return ''.join(o)


def move(rects_text, x, y, k):
    """Shift and scale a run of R() rects."""
    return re.sub(r'x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"', lambda m: 'x="%d" y="%d" width="%d" height="%d"' % (x + k * int(m[1]), y + k * int(m[2]), k * int(m[3]), k * int(m[4])), rects_text)


def tower_coin():
    """One coin of the History tower, seen from the side (14x3)."""
    e, c, hi, lo = '#3d3750', 'var(--c)', 'color-mix(in srgb, var(--c) 45%, #ffffff)', 'color-mix(in srgb, var(--c) 68%, #3d3750)'
    return ''.join([R(0, 0, 14, 3, e), R(1, 0, 12, 2, c), R(1, 0, 2, 2, hi)] + [R(i, 0, 1, 2, lo) for i in (5, 8, 11)])


def tower_top():
    """The face of the top coin (14x4)."""
    e, hi, lo = '#3d3750', 'color-mix(in srgb, var(--c) 45%, #ffffff)', 'color-mix(in srgb, var(--c) 68%, #3d3750)'
    return ''.join([R(3, 0, 8, 1, e), R(1, 1, 12, 1, e), R(3, 1, 8, 1, hi), R(0, 2, 14, 2, e), R(1, 2, 12, 1, hi), R(5, 2, 4, 1, lo), R(2, 3, 10, 1, hi)])


def option(kind, n):
    """The coin tower drawn in a 52x52 stamp, for the design card."""
    e, c, hi, lo = '#3d3750', 'var(--c)', 'color-mix(in srgb, var(--c) 45%, #ffffff)', 'color-mix(in srgb, var(--c) 68%, #3d3750)'
    o = [R(0, 0, 52, 52, 'var(--sky)'), R(0, 44, 52, 8, 'var(--leaf)'), R(40, 2, 8, 12, 'var(--sun)'), R(38, 4, 12, 8, 'var(--sun)')]
    if kind == 'tower':
        t = []
        for m in range(n):
            x, y = 3 + m % 2, 21 - 3 * m
            t += [R(x, y, 14, 3, e), R(x + 1, y, 12, 2, c), R(x + 1, y, 2, 2, hi)] + [R(x + i, y, 1, 2, lo) for i in (5, 8, 11)]
        t += [R(x + 3, y - 4, 8, 1, e), R(x + 1, y - 3, 12, 1, e), R(x + 3, y - 3, 8, 1, hi), R(x, y - 2, 14, 2, e), R(x + 1, y - 2, 12, 1, hi), R(x + 5, y - 2, 4, 1, lo), R(x + 2, y - 1, 10, 1, hi)]
        o.append(move(''.join(t), 2, 0, 2))
    return ''.join(o)


def scene():
    o = [sky_things()]
    for x, y in ((8, 12), (70, 20), (112, 8), (-34, 24)):  # clouds
        o += [R(x + 3, y, 9, 2, 'var(--cloud)'), R(x, y + 2, 17, 3, 'var(--cloud)'), R(x + 2, y + 5, 13, 1, 'color-mix(in srgb, var(--cloud) 55%, var(--sky))')]
    for i, h in enumerate((6, 9, 12, 14, 15, 15, 14, 12, 9, 7, 6, 7, 10, 13, 15, 16, 16, 15, 12, 9, 7, 6, 8, 11, 13, 14, 13, 11)):  # hills
        o.append(R(-42 + i * 7, 72 - h, 7, h, 'var(--hill)'))
    for x, top in ((5, 30), (12, 42), (84, 26), (91, 40), (-16, 34), (112, 34)):  # bamboo
        o.append(R(x, top, 3, 44, 'var(--leaf)'))
        o.append(R(x + 2, top, 1, 44, 'var(--leafdk)'))
        o += [R(x - 1, y, 5, 1, 'var(--leafdk)') for y in range(top + 6, 72, 9)]
        o += [R(x + 3, top + 4, 5, 1, 'var(--leaf)'), R(x + 4, top + 3, 5, 1, 'var(--leafdk)'), R(x - 5, top + 11, 5, 1, 'var(--leaf)'), R(x - 6, top + 10, 5, 1, 'var(--leafdk)')]
    o.append(R(-42, 72, 200, 14, 'var(--leaf)'))
    o.append(R(-42, 72, 200, 1, 'color-mix(in srgb, var(--leaf) 72%, var(--cloud))'))
    o += [R(x, 75 + (x * 7) % 6, 3, 1, 'var(--leafdk)') for x in range(-40, 150, 9)]
    return ''.join(o)


old = open('Main.dc.html', encoding='utf-8').read()
script = old[old.index('<script type="text/x-dc"'):old.index('</script>', old.index('<script type="text/x-dc"'))] + '</script>\n</body>\n</html>\n'
script = re.sub(r"  constructor\(props\) \{.*?\n  \}\n", '''  constructor(props) {
    super(props);
    const start = this.props.start ?? 'home', full = start === 'full', cheer = start === 'cheer';
    const saved = sample(full ? 100 : 37);
    const free = VALUES.findIndex((v, i) => v === 1500 && !saved.some((s) => s.i === i));
    if (cheer) saved.push({ i: free, day: 38 });
    this.state = { saved, today: full ? 100 : 38, past: [], ask: start === 'restart', tab: start === 'history' || start === 'restart' ? 'history' : 'box', filter: 0, open: start === 'add' ? free : null, last: cheer ? free : null, time: this.timeNow(0) };
  }
  // time prop: dawn, morning, midday, afternoon, evening or night; "clock" follows the phone, "cycle" plays a whole day
  timeNow(step) {
    const t = this.props.time ?? 'midday', h = new Date().getHours();
    if (t === 'cycle') return ['dawn', 'morning', 'midday', 'afternoon', 'evening', 'night'][step % 6];
    return t !== 'clock' ? t : h < 5 || h >= 20 ? 'night' : h < 7 ? 'dawn' : h < 11 ? 'morning' : h < 15 ? 'midday' : h < 18 ? 'afternoon' : 'evening';
  }
  // mode prop: light, dark, or auto (the phone's own light or dark setting)
  isDark() {
    const m = this.props.mode ?? 'light';
    return m === 'dark' || (m === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  componentDidMount() {
    const t = this.props.time;
    let step = 0;
    if (t === 'clock' || t === 'cycle') this.timer = setInterval(() => this.setState({ time: this.timeNow(++step) }), t === 'cycle' ? 3000 : 30000);
  }
  componentWillUnmount() { clearInterval(this.timer); }
''', script, count=1, flags=re.S)
script, n = re.subn(r"return \{\n      today,", '''const cheering = last !== null && !full;
    return {
      segs: Array.from({ length: 10 }, (_, k) => ({ w: Math.max(0, Math.min(100, (total - k * 10000) / 100)) + '%', leaf: k % 2 && k < 9 && total >= (k + 1) * 10000 ? 1 : 0 })),
      walk: 'max(0px, calc((100% - 48px) * ' + total / 100000 + ' - 21px))',
      rise: 'translateY(' + Math.round(8 * Math.pow(1 - total / 100000, 1.6) - 3) * 6 + 'px)',
      hop: cheering || full ? 'hop .5s steps(2) 4' : 'none', party: cheering || full,
      say: full ? 'We did it!' : cheering ? 'Yum! +' + rs(VALUES[last]) : saved.length === 0 ? 'Feed me!' : rs(100000 - total) + ' to go',
      // the sky follows the time; everything else follows light or dark mode only
      time: this.state.time, ui: this.isDark() ? 'night' : this.state.time === 'night' ? 'evening' : this.state.time, ask: this.state.ask, canRestart: saved.length > 0, noHistory: saved.length === 0,
      askRestart: set({ ask: true, last: null }), keepGoing: set({ ask: false }),
      past: this.state.past, hasPast: this.state.past.length > 0,
      pct: Math.round(total / 1000) + '%',
      today,''', script)
assert n == 1
script, n = re.subn(r"bg: s \? INK : bg, line: .*?, open: set", "bg: s ? 'var(--gold)' : bg, small: s, open: set", script)
assert n == 1
script = script.replace("bg: a === filter ? INK : 'transparent', fg: a === filter ? 'var(--page)' : INK", "bg: a === filter ? 'var(--ink)' : 'transparent', fg: a === filter ? 'var(--page)' : 'var(--ink)'")

# Pixelify digits are hard to tell apart (5 and 8), so that font is loaded with letters only
# and amounts fall back to Inter. The big total uses Press Start 2P, whose digits are clear.
# small panda head with a dark edge, for the bamboo path
WALKER = ''.join(re.sub('fill="[^"]*"', 'fill="' + C['ink'] + '"', move(FACE, dx, dy, 1)) for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1))) + FACE
PIX = "box-shadow: 0 -3px 0 var(--edge), 0 3px 0 var(--edge), -3px 0 0 var(--edge), 3px 0 0 var(--edge)"
PIXT = PIX.replace('var(--edge)', 'color-mix(in srgb, var(--t) 66%, var(--ink))')
HEAD_FONT = "font-family: 'Pixelify Sans', Inter, sans-serif"
TAB = 'height: 54px; border: 0; border-radius: 28px; color: var(--ink); font-family: inherit; font-size: 13px; font-weight: 600; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer'

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Coinda new look</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&amp;family=Inter:wght@400;500;600;700;800&amp;display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;600;700&amp;text=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!?.&amp;display=swap">
<style>
/* ALL APP COLOURS: change them here, every new-look screen follows */
{chr(10).join((':root,' if t == 'midday' else '') + f'[data-time={t}]' + chr(123) + css(v) + ';--sun:' + sun + chr(125) for t, (_, v, sun, _) in TIMES.items())}
/* where the sun, moon and stars sit at each time */
.moon{{transform:translate(76px,95px)}} .stars{{opacity:0}}
{chr(10).join(f'.sky[data-time={t}] .sun' + chr(123) + f'transform:translate({x}px,{y}px)' + chr(125) for t, (_, _, _, (x, y)) in TIMES.items())}
.sky[data-time=night] .moon{{transform:translate(77px,24px)}} .sky[data-time=night] .stars{{opacity:1}}
/* history stamp: the sky when you saved, and a tower with one coin for each note you put in */
.stamp{{position:relative;flex:none;width:52px;height:52px;overflow:hidden;background:var(--sky);border-bottom:0}}
.stamp .ground{{position:absolute;left:0;right:0;bottom:0;height:8px;background:var(--leaf)}}
.stamp .orb{{position:absolute;right:2px;top:4px;width:12px;height:12px;background:linear-gradient(var(--sun),var(--sun)) 2px 0px/8px 12px no-repeat,linear-gradient(var(--sun),var(--sun)) 0px 2px/12px 8px no-repeat}}
.stamp[data-time=dawn] .orb,.stamp[data-time=evening] .orb{{top:12px}}
.stamp[data-time=night] .orb{{background:linear-gradient(#f3ecd2,#f3ecd2) 0px 2px/4px 8px no-repeat,linear-gradient(#f3ecd2,#f3ecd2) 2px 0px/4px 4px no-repeat,linear-gradient(#f3ecd2,#f3ecd2) 2px 8px/8px 4px no-repeat,linear-gradient(#f3ecd2,#f3ecd2) 8px 6px/4px 4px no-repeat}}
.stamp .pile{{position:absolute;left:8px;bottom:4px;display:flex;flex-direction:column-reverse}}
.sky{{transition:background-color 1.2s}} .sky rect{{transition:fill 1.2s}} .sun,.moon{{transition:transform 1.2s ease-in-out}} .stars{{transition:opacity 1.2s}}
body{{margin:0}}
.gl{{background:color-mix(in srgb,var(--page) 60%,transparent);-webkit-backdrop-filter:blur(20px) saturate(1.8);backdrop-filter:blur(20px) saturate(1.8);border:.5px solid var(--shine);box-shadow:inset 0 1px 1px var(--shine),0 8px 24px rgba(20,18,30,.16)}}
.gl.thick{{background:color-mix(in srgb,var(--page) 82%,transparent)}}
@keyframes hop{{50%{{transform:translateY(-18px)}}}}
@keyframes pop{{from{{transform:translateY(60px)}}}}
@media (prefers-reduced-transparency:reduce){{.gl,.gl.thick{{background:var(--page);-webkit-backdrop-filter:none;backdrop-filter:none}}}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important;transition:none!important}}}}
button:focus-visible{{outline:3px solid #0a6cff;outline-offset:4px}}
</style>
</helmet>
<div data-time="{{{{ui}}}}" style="position: relative; width: 100%; height: 100vh; min-height: 560px; overflow: hidden; background: var(--page); color: var(--ink); font-family: Inter, -apple-system, Roboto, sans-serif; font-size: 17px; line-height: 1.35">
<div style="position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; scrollbar-width: none">

<div class="sky" data-time="{{{{time}}}}" style="color: var(--ink); position: relative; height: 416px; background-color: var(--sky); overflow: hidden">
<svg aria-hidden="true" width="100%" height="390" viewBox="0 0 98 86" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" style="position: absolute; left: 0; top: 0">{scene()}</svg>
<div style="position: absolute; left: 0; right: 0; bottom: 0; height: 27px; background: var(--leaf)"></div>
<div style="position: absolute; left: 0; right: 0; top: calc(22px + env(safe-area-inset-top, 0px)); text-align: center">
<div style="font-size: 15px; font-weight: 600">Day {{{{today}}}} of 100</div>
<h1 style="margin: 0; font-family: 'Press Start 2P', Inter, sans-serif; font-size: 31px; font-weight: 400; line-height: 1.5; letter-spacing: -1px; padding-top: 6px">{{{{savedText}}}}</h1>
</div>
<div style="position: absolute; left: 50%; bottom: 46px; width: 192px; height: 192px; margin-left: -96px; animation: {{{{hop}}}}">
<div style="position: absolute; inset: 0; transform: {{{{rise}}}}">{svg(buddy_top(), 192, 'aria-hidden="true"')}</div>
<div style="position: absolute; inset: 0">{svg(buddy_box(), 192, 'role="img" aria-label="Coinda the panda in your savings box"')}</div>
</div>
<div style="position: absolute; left: 50%; top: 122px; transform: translateX(-50%); background: var(--page); {PIX}; padding: 5px 14px; {HEAD_FONT}; font-size: 19px; font-weight: 600; white-space: nowrap">{{{{say}}}}</div>
<sc-if value="{{{{party}}}}" hint-placeholder-val="{{{{ false }}}}">
<svg aria-hidden="true" width="300" height="150" viewBox="0 0 50 25" shape-rendering="crispEdges" style="position: absolute; left: 50%; top: 130px; margin-left: -150px; animation: pop .5s steps(5)">{''.join(R(x, y, 2, 2, c) for x, y, c in ((2, 8, '#ffc933'), (6, 15, '#ff8fab'), (3, 21, '#ffffff'), (9, 4, '#ff7f56'), (11, 20, '#ffc933'), (39, 4, '#ffc933'), (45, 9, '#ff7f56'), (42, 16, '#ffffff'), (47, 20, '#ff8fab'), (37, 21, '#ffc933')))}</svg>
</sc-if>
</div>

<div style="position: relative; margin-top: -30px; border-radius: 30px 30px 0 0; background: var(--page); box-shadow: 0 -4px 16px rgba(20, 18, 30, 0.1)">
<div style="max-width: 720px; margin: 0 auto; box-sizing: border-box; padding: 30px 19px calc(118px + env(safe-area-inset-bottom, 0px))">
<div role="img" aria-label="{{{{countText}}}}" style="position: relative; height: 50px; margin: 0 0 12px">
<div style="position: absolute; left: 3px; right: 45px; bottom: 5px; height: 14px; display: flex; background: var(--page); {PIX}">
<sc-for list="{{{{segs}}}}" as="g" hint-placeholder-count="10"><div style="position: relative; flex: 1; box-sizing: border-box; border-right: 3px solid var(--edge)">
<div style="width: {{{{g.w}}}}; height: 14px; background: var(--leaf); box-shadow: inset 0 -4px 0 var(--leafdk)"></div>
<svg aria-hidden="true" width="18" height="12" viewBox="0 0 6 4" shape-rendering="crispEdges" style="position: absolute; right: -9px; top: -15px; opacity: {{{{g.leaf}}}}">{R(3, 1, 1, 3, 'var(--leafdk)') + R(4, 0, 2, 1, 'var(--leaf)') + R(4, 1, 1, 1, 'var(--leaf)') + R(0, 1, 2, 1, 'var(--leaf)') + R(1, 2, 2, 1, 'var(--leafdk)')}</svg>
</div></sc-for>
</div>
<svg aria-hidden="true" width="39" height="33" viewBox="0 0 13 11" shape-rendering="crispEdges" style="position: absolute; right: 0; bottom: 2px">{R(0, 0, 13, 4, C['ink']) + R(1, 1, 11, 2, C['redhi']) + R(1, 3, 11, 8, C['ink']) + R(2, 4, 9, 6, C['red']) + R(2, 8, 9, 2, C['reddk']) + R(5, 4, 3, 4, C['gold']) + R(6, 5, 1, 2, C['ink'])}</svg>
<svg aria-hidden="true" width="42" height="33" viewBox="-1 -1 14 11" shape-rendering="crispEdges" style="position: absolute; bottom: 17px; left: {{{{walk}}}}">{WALKER}</svg>
</div>
<div style="display: flex; justify-content: space-between; font-size: 15px; font-weight: 500; margin-bottom: 22px"><span>{{{{countText}}}}</span><span>{{{{pct}}}}</span></div>

<sc-if value="{{{{isBox}}}}" hint-placeholder-val="{{{{ true }}}}">
<div>
<h2 style="margin: 0 0 12px; {HEAD_FONT}; font-size: 25px; font-weight: 700; line-height: 1.15">{{{{prompt}}}}</h2>
<div class="gl" style="position: sticky; top: calc(10px + env(safe-area-inset-top, 0px)); z-index: 2; border-radius: 26px; overflow: hidden; margin: 0 -4px 20px">
<div style="display: flex; gap: 2px; overflow-x: auto; padding: 4px; scrollbar-width: none">
<sc-for list="{{{{filters}}}}" as="f" hint-placeholder-count="5"><button onClick="{{{{f.pick}}}}" aria-pressed="{{{{f.on}}}}" style="flex: 1 0 auto; height: 44px; padding: 0 13px; border-radius: 22px; border: 0; background: {{{{f.bg}}}}; color: {{{{f.fg}}}}; font-family: inherit; font-size: 15px; font-weight: 600; cursor: pointer">{{{{f.label}}}}</button></sc-for>
</div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(56px, 1fr)); gap: 16px 14px">
<sc-for list="{{{{cells}}}}" as="c" hint-placeholder-count="30">
<button onClick="{{{{c.open}}}}" aria-label="{{{{c.aria}}}}" style="height: 50px; padding: 0; border: 0; --t: {{{{c.bg}}}}; background: var(--t); color: var(--ink); {PIXT}, inset 0 -5px 0 rgba(27, 22, 38, 0.07); display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: inherit; font-size: 15px; font-weight: 700; line-height: 1; letter-spacing: -0.4px; cursor: pointer">
<sc-if value="{{{{c.saved}}}}" hint-placeholder-val="{{{{ false }}}}"><svg aria-hidden="true" width="48" height="36" viewBox="0 0 12 9" shape-rendering="crispEdges">{FACE}</svg></sc-if>
<sc-if value="{{{{c.todo}}}}" hint-placeholder-val="{{{{ true }}}}"><span>{{{{c.label}}}}</span></sc-if>
</button>
</sc-for>
</div>
</div>
</sc-if>

<sc-if value="{{{{isHistory}}}}" hint-placeholder-val="{{{{ false }}}}">
<div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; margin: -10px 0 4px">
<h2 style="margin: 0; {HEAD_FONT}; font-size: 25px; font-weight: 700; line-height: 1.15">What Coinda ate</h2>
<sc-if value="{{{{canRestart}}}}" hint-placeholder-val="{{{{ true }}}}"><button onClick="{{{{askRestart}}}}" style="height: 44px; padding: 0 4px; border: 0; background: none; color: color-mix(in srgb, var(--ink) 80%, var(--page)); font-family: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">Start Again</button></sc-if>
</div>
<sc-if value="{{{{noHistory}}}}" hint-placeholder-val="{{{{ false }}}}"><p style="margin: 8px 0 20px">Nothing yet. Fill your first square and it shows up here.</p></sc-if>
<sc-for list="{{{{history}}}}" as="h" hint-placeholder-count="5">
<div style="display: flex; align-items: center; gap: 16px; padding: 13px 3px; border-bottom: 2px dotted color-mix(in srgb, var(--ink) 25%, transparent)">
<div class="stamp" aria-hidden="true" data-time="{{{{h.time}}}}" style="margin: 3px; {PIX}"><div class="orb"></div><div class="ground"></div><div class="pile" style="--c: {{{{h.c}}}}"><sc-for list="{{{{h.pile}}}}" as="n" hint-placeholder-count="2"><svg aria-hidden="true" width="28" height="6" viewBox="0 0 14 3" shape-rendering="crispEdges" style="display: block; margin-left: {{{{n.x}}}}">{tower_coin()}</svg></sc-for><svg aria-hidden="true" width="28" height="8" viewBox="0 0 14 4" shape-rendering="crispEdges" style="display: block; margin-left: {{{{h.topx}}}}">{tower_top()}</svg></div></div>
<div style="flex: 1"><div style="font-weight: 600">{{{{h.day}}}}</div><div style="font-size: 15px; color: color-mix(in srgb, var(--ink) 72%, var(--page))">{{{{h.date}}}}</div></div>
<div style="{HEAD_FONT}; font-size: 21px; font-weight: 700">{{{{h.amount}}}}</div>
</div>
</sc-for>
<sc-if value="{{{{hasPast}}}}" hint-placeholder-val="{{{{ false }}}}"><div>
<h2 style="margin: 26px 0 4px; {HEAD_FONT}; font-size: 21px; font-weight: 700">Earlier boxes</h2>
<sc-for list="{{{{past}}}}" as="b" hint-placeholder-count="1"><div style="padding: 13px 3px; border-bottom: 2px dotted color-mix(in srgb, var(--ink) 25%, transparent)"><div style="font-weight: 700">{{{{b.amount}}}}</div><div style="font-size: 15px">{{{{b.text}}}}</div></div></sc-for>
</div></sc-if>
</div>
</sc-if>

<sc-if value="{{{{isFull}}}}" hint-placeholder-val="{{{{ false }}}}">
<div style="text-align: center; padding-top: 6px">
<h2 style="margin: 0 0 8px; {HEAD_FONT}; font-size: 40px; font-weight: 700; line-height: 1.05">Your box is full!</h2>
<p style="margin: 0 auto 26px; max-width: 300px">You filled all 100 squares and saved ₹1,00,000 in 100 days.</p>
<button onClick="{{{{restart}}}}" style="width: calc(100% - 6px); height: 54px; border: 0; --t: var(--main); background: var(--main); color: var(--ink); {PIXT}, inset 0 -6px 0 rgba(27, 22, 38, 0.1); {HEAD_FONT}; font-size: 22px; font-weight: 700; cursor: pointer">Start New Box</button>
</div>
</sc-if>
</div>
</div>
</div>

<div class="gl" style="position: absolute; z-index: 3; left: 50%; transform: translateX(-50%); bottom: calc(18px + env(safe-area-inset-bottom, 0px)); width: min(260px, 80%); box-sizing: border-box; border-radius: 32px; padding: 4px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px">
<button onClick="{{{{goBox}}}}" aria-pressed="{{{{isBoxTab}}}}" style="{TAB}; background: {{{{boxBg}}}}"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges" fill="currentColor"><path d="M1 2h10v3H1zM2 6h3v2h2V6h3v5H2z"></path></svg>Box</button>
<button onClick="{{{{goHistory}}}}" aria-pressed="{{{{isHistory}}}}" style="{TAB}; background: {{{{historyBg}}}}"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges" fill="currentColor"><path d="M1 2h2v2H1zM4 2h7v2H4zM1 5h2v2H1zM4 5h7v2H4zM1 8h2v2H1zM4 8h7v2H4z"></path></svg>History</button>
</div>

<sc-if value="{{{{toast}}}}" hint-placeholder-val="{{{{ false }}}}">
<div class="gl thick" role="status" style="position: absolute; z-index: 3; left: 16px; right: 16px; max-width: 420px; margin: 0 auto; bottom: calc(94px + env(safe-area-inset-bottom, 0px)); border-radius: 28px; padding: 5px 8px 5px 20px; display: flex; align-items: center; justify-content: space-between; font-weight: 500">
<span>{{{{toastText}}}}</span><button onClick="{{{{undo}}}}" style="height: 44px; padding: 0 14px; border: 0; background: none; color: var(--ink); text-decoration: underline; font-family: inherit; font-size: 17px; font-weight: 700; cursor: pointer">Undo</button>
</div>
</sc-if>

<sc-if value="{{{{sheet}}}}" hint-placeholder-val="{{{{ false }}}}">
<div style="position: absolute; z-index: 4; inset: 0; background: rgba(20, 18, 30, 0.3); display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding: 8px 8px calc(8px + env(safe-area-inset-bottom, 0px))">
<div class="gl thick" role="dialog" aria-label="{{{{sheetTitle}}}}" style="position: relative; animation: pop .3s steps(6); width: 100%; max-width: 480px; box-sizing: border-box; border-radius: 36px; padding: 28px 23px 23px; display: flex; flex-direction: column; gap: 18px">
{peeker('happy')}
<h2 style="margin: 0; {HEAD_FONT}; font-size: 29px; font-weight: 700; line-height: 1.1">{{{{sheetTitle}}}}</h2>
<div style="display: flex; gap: 14px; padding: 0 3px"><sc-for list="{{{{notes}}}}" as="n" hint-placeholder-count="3"><div style="flex: 0 1 72px; height: 42px; --t: {{{{n.bg}}}}; background: var(--t); {PIXT}; display: flex; align-items: center; justify-content: center; font-weight: 700">{{{{n.label}}}}</div></sc-for></div>
<p style="margin: 0">{{{{sheetText}}}}</p>
<button onClick="{{{{confirm}}}}" style="margin: 0 3px; height: 54px; border: 0; --t: var(--main); background: var(--main); color: var(--ink); {PIXT}, inset 0 -6px 0 rgba(27, 22, 38, 0.1); {HEAD_FONT}; font-size: 22px; font-weight: 700; cursor: pointer">{{{{confirmText}}}}</button>
<button onClick="{{{{close}}}}" style="height: 46px; border: 0; border-radius: 23px; background: color-mix(in srgb, var(--ink) 10%, transparent); color: var(--ink); font-family: inherit; font-size: 17px; font-weight: 600; cursor: pointer">{{{{closeText}}}}</button>
</div>
</div>
</sc-if>

<sc-if value="{{{{ask}}}}" hint-placeholder-val="{{{{ false }}}}">
<div style="position: absolute; z-index: 5; inset: 0; background: rgba(20, 18, 30, 0.3); display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding: 8px 8px calc(8px + env(safe-area-inset-bottom, 0px))">
<div class="gl thick" role="alertdialog" aria-label="Start again from zero?" style="position: relative; animation: pop .3s steps(6); width: 100%; max-width: 480px; box-sizing: border-box; border-radius: 36px; padding: 28px 23px 23px; display: flex; flex-direction: column; gap: 16px">
{peeker('serious')}
<h2 style="margin: 0; {HEAD_FONT}; font-size: 29px; font-weight: 700; line-height: 1.1; text-align: center">Start again from zero?</h2>
<div style="display: flex; align-items: center; gap: 12px; padding: 3px; text-align: center">
<div style="flex: 1; --t: var(--note200); background: var(--t); {PIXT}; padding: 10px 6px"><div style="font-size: 15px">Now, day {{{{today}}}}</div><div style="font-size: 21px; font-weight: 800">{{{{savedText}}}}</div></div>
<svg aria-hidden="true" width="24" height="28" viewBox="0 0 6 7" shape-rendering="crispEdges" fill="currentColor"><path d="M0 3h4v1H0zM2 1h1v1h1v1h1v1h-1v1h-1v1h-1V5h1V4h1V3h-1V2H2z"></path></svg>
<div style="flex: 1; --t: var(--page); background: var(--t); {PIXT}; padding: 10px 6px"><div style="font-size: 15px">After, day 1</div><div style="font-size: 21px; font-weight: 800">₹0</div></div>
</div>
<p style="margin: 0">This box is kept in History, under Earlier boxes. Your real cash stays where it is.</p>
<button onClick="{{{{keepGoing}}}}" style="margin: 0 3px; height: 54px; border: 0; --t: var(--note500); background: var(--t); color: var(--ink); {PIXT}, inset 0 -6px 0 rgba(27, 22, 38, 0.1); {HEAD_FONT}; font-size: 22px; font-weight: 700; cursor: pointer">Keep Going</button>
<button onClick="{{{{restart}}}}" style="margin: 0 3px 3px; height: 50px; border: 0; --t: var(--page); background: var(--t); color: var(--ink); {PIXT}; {HEAD_FONT}; font-size: 20px; font-weight: 600; cursor: pointer">Yes, Start Again</button>
</div>
</div>
</sc-if>
</div>
</x-dc>
'''
script = script.replace('"$preview"', '"time":{"editor":null,"default":"midday"},"mode":{"editor":null,"default":"light"},"$preview"')
assert '"time":' in script
script = script.replace('How much can you put in today?', 'What goes in today?').replace('Done for today. Well saved!', 'All done for today')
a = "restart: set({ saved: [], today: 1, tab: 'box', filter: 0, open: null, last: null })"
assert a in script
script = script.replace(a, "restart: set({ past: [{ amount: rs(total), text: saved.length + ' of 100 squares, stopped on day ' + today }, ...this.state.past].map((b, k) => k || !full ? b : { ...b, text: 'All 100 squares filled' }), ask: false, saved: [], today: 1, tab: 'box', filter: 0, open: null, last: null })")
script = script.replace("date: dateOf(s.day), amount", "date: dateOf(s.day) + ', ' + timeOf(s), time: timeOf(s), c: VALUES[s.i] === 100 ? '#c9ccd6' : VALUES[s.i] === 200 ? '#d6a27c' : '#e8c060', pile: Array.from({ length: Math.max(1, VALUES[s.i] / 500) }, (_, k) => ({ x: k % 2 * 2 + 'px' })), topx: (Math.max(1, VALUES[s.i] / 500) - 1) % 2 * 2 + 'px', amount")
script = script.replace("{ i: open, day: today }", "{ i: open, day: today, time: this.state.time }")
script = script.replace("\nclass Component", "// the app will store the time with each saving; the sample days use a made-up one\nconst timeOf = (s) => s.time ?? ['evening', 'morning', 'night', 'midday', 'dawn', 'afternoon'][s.day % 6];\n\nclass Component", 1)
assert script.count('timeOf') == 3 and 'time: this.state.time }' in script
script = script.replace("saved: s, aria", "saved: s, todo: !s, aria")
assert 'todo: !s' in script
pass
for a, b in ((C['red'], 'var(--main)'), (C['redhi'], 'color-mix(in srgb, var(--main) 76%, #ffffff)'), (C['reddk'], 'color-mix(in srgb, var(--main) 78%, #1b1626)'),
             (C['gold'], 'var(--gold)'), (C['golddk'], 'color-mix(in srgb, var(--gold) 72%, #5a3a10)'), (C['note'], 'var(--note500)'), (C['notedk'], 'color-mix(in srgb, var(--note500) 65%, #2f5a48)'),
             (C['pink'], '#e9a9b4'), ('#ff7f56', 'var(--main)'), (C['dark'], '#3d3750'), (C['hi'], '#625a7c'), (C['ink'] + '"', '#2a2538"')):
    html = html.replace(a, b)
open('NewHome.dc.html', 'w', encoding='utf-8', newline='\n').write(html + script)

child = open('Add.dc.html', encoding='utf-8').read()
for f, start, title, w, h in (('NewAdd', 'add', 'New look: putting money in', 390, 844), ('NewCheer', 'cheer', 'New look: just saved', 390, 844), ('NewHistory', 'history', 'New look: history', 390, 844),
                              ('NewFull', 'full', 'New look: box full', 390, 844), ('NewRestart', 'restart', 'New look: start again', 390, 844), ('NewAndroid', 'home', 'New look: large Android', 448, 998)):
    t = re.sub('<title>.*?</title>', f'<title>{title}</title>', child).replace('name="Main" start="add"', f'name="NewHome" start="{start}"')
    t = t.replace('"width":390,"height":844', f'"width":{w},"height":{h}')
    t = re.sub(r'<link rel="stylesheet"[^>]*>', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&amp;family=Inter:wght@400;500;600;700;800&amp;display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;600;700&amp;text=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!?.&amp;display=swap">', t)
    assert 'NewHome' in t
    open(f + '.dc.html', 'w', encoding='utf-8', newline='\n').write(t)

for f in ('Home', 'Add', 'Cheer', 'History', 'Full', 'Restart', 'Android'):  # dark mode: the same screens in Night forest
    t = open('NewAndroid.dc.html' if f == 'Home' else f'New{f}.dc.html', encoding='utf-8').read()
    if f == 'Home':
        t = t.replace('New look: large Android', 'New look: home').replace('"width":448,"height":998', '"width":390,"height":844')
    t = t.replace('New look:', 'Dark mode:').replace('name="NewHome"', 'name="NewHome" mode="dark" time="night"')
    assert 'mode="dark"' in t
    open(f'Dark{f}.dc.html', 'w', encoding='utf-8', newline='\n').write(t)

SKIES = (('Cycle', 'Whole day, playing'), ('Clock', 'Live: follows your clock'), ('Dawn', 'Dawn, 5 to 7 am'), ('Morning', 'Morning, 7 to 11 am'), ('Midday', 'Midday, 11 am to 3 pm'), ('Afternoon', 'Afternoon, 3 to 6 pm'), ('Evening', 'Evening, 6 to 8 pm'), ('Night', 'Night, 8 pm to 5 am'))
DARK_SKIES = (('Cycle', 'Dark mode, whole day playing'), ('Dawn', 'Dark mode at dawn'), ('Morning', 'Dark mode in the morning'), ('Midday', 'Dark mode at midday'), ('Afternoon', 'Dark mode in the afternoon'), ('Evening', 'Dark mode in the evening'))
SKY_BOARDS = [('Sky' + f, f.lower(), 'auto' if f == 'Clock' else 'light', title, i, -5800) for i, (f, title) in enumerate(SKIES)]
SKY_BOARDS += [('DarkSky' + f, f.lower(), 'dark', title, i, -4520) for i, (f, title) in enumerate(DARK_SKIES)]
for n, time, mode, title, _, _ in SKY_BOARDS:
    t = open('NewAndroid.dc.html', encoding='utf-8').read().replace('New look: large Android', title).replace('"width":448,"height":998', '"width":390,"height":844')
    open(n + '.dc.html', 'w', encoding='utf-8', newline='\n').write(t.replace('name="NewHome"', f'name="NewHome" mode="{mode}" time="{time}"'))

# Coins section on the Mascots page: same drawings and colours as the History screen
STYLE = re.search('<style>.*?</style>', html, re.S)[0]
STAMP = re.search(r'<div class="stamp".*?</sc-for>.*?</svg></div></div>', html, re.S)[0]
COINS = {100: ('Silver', '#c9ccd6'), 200: ('Bronze', '#d6a27c'), 500: ('Gold', '#e8c060')}


def big_coin(size, c):
    return f'<svg aria-hidden="true" width="{size}" height="{size}" viewBox="0 0 12 12" shape-rendering="crispEdges" style="display: block; --c: {c}">{coin()}</svg>'


def stamp(time, amount, zoom=1.6):
    n = max(1, amount // 500)
    one = re.search(r'<sc-for[^>]*>(.*?)</sc-for>', STAMP, re.S)[1]
    t = re.sub(r'<sc-for[^>]*>.*?</sc-for>', lambda m: ''.join(one.replace('{{n.x}}', f'{k % 2 * 2}px') for k in range(n)), STAMP, flags=re.S)
    t = t.replace('{{h.time}}', time).replace('{{h.c}}', COINS[min(amount, 500)][1]).replace('{{h.topx}}', f'{(n - 1) % 2 * 2}px')
    return f'<div style="zoom: {zoom}">{t}</div>'


def label(big, small):
    return f'<div><div style="font-size: 21px; font-weight: 700">{big}</div><div style="font-size: 15px">{small}</div></div>'


def rows(items):
    return ''.join(f'<div style="display: flex; align-items: center; gap: 24px">{a}{b}</div>' for a, b in items)


def option_stamp(kind, amount, zoom, time='midday'):
    return f'<svg data-time="{time}" aria-hidden="true" width="{round(52 * zoom)}" height="{round(52 * zoom)}" viewBox="0 0 52 52" shape-rendering="crispEdges" style="display: block; flex: none; margin: 3px; {PIX}; --c: {COINS[min(amount, 500)][1]}">{option(kind, max(1, amount // 500))}</svg>'


def option_card(kind):
    grid = ''.join('<div>' + option_stamp(kind, v, 1.75) + f'<div style="font-size: 17px; font-weight: 700; margin-top: 6px">₹{v:,}</div></div>' for v in (100, 200, 500, 1000, 1500, 2000))
    row = lambda v, day, date, time: f'<div style="display: flex; align-items: center; gap: 16px; padding: 9px 0; border-top: 2px dotted color-mix(in srgb, var(--ink) 25%, transparent)">{option_stamp(kind, v, 1, time)}<div style="flex: 1"><div style="font-weight: 600">{day}</div><div style="font-size: 15px">{date}, {time}</div></div><div style="font-size: 20px; font-weight: 700">₹{v:,}</div></div>'
    return f'<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px 12px">{grid}</div><div>' + row(1500, 'Day 37', 'Sun, 27 Dec', 'morning') + row(2000, 'Day 35', 'Fri, 25 Dec', 'afternoon') + '</div>'


COIN_BOARDS = (
    ('CoinSet', 'Coins: one for each note', 'Three coins', rows((big_coin(120, c), label('₹' + str(v) + ' note', n + ' coin')) for v, (n, c) in COINS.items())),
    ('CoinOptionB', 'Coin tower', 'Coin tower', option_card('tower')),
    ('CoinSkies', 'Coins: sky when you saved', 'The sky when you saved', '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 22px 12px">' + ''.join(
        '<div>' + stamp(t, 1500) + label(t.capitalize(), 'from ' + (f'{h} am' if h < 12 else f'{h - 12} pm')) + '</div>' for t, (h, *_) in TIMES.items()) + '</div>'),
)
for f, title, heading, body in COIN_BOARDS:
    t = html[:html.index('<helmet>')].replace('Coinda new look', title) + '<helmet>\n' + re.search('<link rel="stylesheet".*', html)[0] + '\n' + STYLE + f'''
</helmet>
<div data-time="midday" style="width: 420px; height: 620px; box-sizing: border-box; padding: 32px; background: var(--page); color: var(--ink); font-family: Inter, sans-serif; line-height: 1.35; display: flex; flex-direction: column; gap: 24px">
<h2 style="margin: 0; {HEAD_FONT}; font-size: 27px; font-weight: 700; line-height: 1.1">{heading}</h2>
<div style="flex: 1; display: flex; flex-direction: column; justify-content: space-around">{body}</div>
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
    assert '{{' not in t.split('</helmet>')[1], 'unfilled hole'
    open(f + '.dc.html', 'w', encoding='utf-8', newline='\n').write(t)

import json
j = json.load(open('canvas.json', encoding='utf-8'))
x = 0
for f, title, w, h in (('NewHome', 'New 1: Home (tap to try)', 390, 844), ('NewAdd', 'New 2: Putting money in', 390, 844), ('NewCheer', 'New 3: Just saved', 390, 844), ('NewHistory', 'New 4: History', 390, 844),
                       ('NewFull', 'New 5: Box full', 390, 844), ('NewRestart', 'New 6: Start again?', 390, 844), ('NewAndroid', 'New: Large Android', 448, 998)):
    j['boards'][f + '.dc.html'] = dict(x=x, y=-1960, w=w, h=h, title=title, is_interactive=True, radius=44, page='new')
    if f + '.dc.html' not in j['order']:
        j['order'].append(f + '.dc.html')
    x += w + 80
j['notes']['newlook'] = dict(x=0, y=-2200, text='Coinda v1 screens', kind='title1', maxW=2300, page='new')
j['title'] = 'Coinda'
for k in ('Home', 'Add', 'Cheer', 'History', 'Full', 'Restart', 'Android'):
    b = j['boards'][f'New{k}.dc.html']
    name = b['title'].replace('New', '').strip(' :')
    b['title'], b['y'] = 'Light ' + name, -3240
    j['boards'][f'Dark{k}.dc.html'] = dict(b, title='Dark ' + name, y=-1960)
    if f'Dark{k}.dc.html' not in j['order']:
        j['order'].append(f'Dark{k}.dc.html')
j['notes']['newlook'].update(y=-3480, text='Coinda v1: light mode')
j['notes']['dark'] = dict(x=0, y=-2200, text='Coinda v1: dark mode', kind='title1', maxW=2300, page='new')
for n, _, _, title, i, y in SKY_BOARDS:
    k = n + '.dc.html'
    j['boards'][k] = dict(x=i * 470, y=y, w=390, h=844, title=title, is_interactive=True, radius=44, page='new')
    if k not in j['order']:
        j['order'].append(k)
j['notes']['darkskies'] = dict(x=0, y=-4760, text='Coinda v1: dark mode stays dark, only the sky changes', kind='title1', maxW=2300, page='new')
j['notes']['skies'] = dict(x=0, y=-6040, text='Coinda v1: light mode through the day', kind='title1', maxW=2300, page='new')
for k in [k for k in j['boards'] if k.startswith('Pal') or k == 'SkyDay.dc.html']:
    del j['boards'][k]
    j['order'].remove(k)
j['notes'].pop('palettes', None)
for i, (f, title, _, _) in enumerate(COIN_BOARDS):
    k = f + '.dc.html'
    j['boards'][k] = dict(x=i * 500, y=-860, w=420, h=620, title=title, radius=28, page='mascots')
    if k not in j['order']:
        j['order'].append(k)
for k in ('CoinOptionA.dc.html', 'CoinOptionC.dc.html', 'CoinPiles.dc.html'):
    if j['boards'].pop(k, None):
        j['order'].remove(k)
j['notes'].pop('coinoptions', None)
j['notes']['coins'] = dict(x=0, y=-1100, text='Coinda pixel coins for History', kind='title1', maxW=1920, page='mascots')
json.dump(j, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('ok')
