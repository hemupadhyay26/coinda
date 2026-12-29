import { ART } from '../art';
import { rs, type Box } from './box';
import type { Challenge } from './challenges';
import { dayNo, timeName, type TimeOfDay } from './dates';

// The picture people share when the box is full. 1080 by 1920 is the size of an Instagram story.
// Instagram can cover the top and the bottom with its own buttons, so all words stay between 220 and 1680.
export const CARD = { width: 1080, height: 1920 };

const PIXEL = '"Pixelify Sans", sans-serif';
const NUMBERS = '"Press Start 2P", monospace';
const PLAIN = 'Inter, -apple-system, BlinkMacSystemFont, Roboto, "Segoe UI", sans-serif';
const RUPEE = 'M0 0h7v1H5v1h2v1H5v1H4v1H0V4h3V3H0V2h3V1H0zM1 5h3v1H1zM3 6h3v1H3z';
// Where the sun stands in the big scene, and in a small square.
const SUN: Record<TimeOfDay, [number, number]> = { dawn: [22, 50], morning: [18, 14], midday: [68, 13], afternoon: [77, 13], evening: [66, 50], night: [75, 8] };
const LITTLE_SUN: Record<TimeOfDay, [number, number]> = { dawn: [1, 5], morning: [1, 3], midday: [4, 1], afternoon: [6, 2], evening: [6, 5], night: [5, 1] };

/** The time the last square was filled gives the picture its sky. */
export const cardTime = (box: Box) => timeName(box.saves.at(-1)?.h ?? 12);

export function drawCard(canvas: HTMLCanvasElement, challenge: Challenge, box: Box) {
  const c = canvas.getContext('2d');
  const last = box.saves.at(-1);
  if (!c || !last) return;
  const { width, height } = CARD;
  const time = cardTime(box);

  // Colours come from style.css, so the picture always matches the app.
  const probe = document.body.appendChild(document.createElement('i'));
  const known = new Map<string, string>();
  const colour = (value: string, at: TimeOfDay = time) => {
    const key = at + value;
    let found = known.get(key);
    if (!found) {
      probe.dataset.time = at;
      probe.style.color = value;
      found = getComputedStyle(probe).color;
      known.set(key, found);
    }
    return found;
  };
  const block = (fill: string, x: number, y: number, w: number, h: number, at?: TimeOfDay) => { c.fillStyle = colour(fill, at); c.fillRect(x, y, w, h); };
  const art = (source: string, x: number, y: number, scale: number, skip = '') => {
    const svg = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${source}</svg>`, 'image/svg+xml');
    svg.querySelectorAll('path').forEach((path) => {
      const group = path.parentElement?.getAttribute('class');
      if (group && skip.includes(group)) return;
      const [dx, dy] = group === 'sun' || group === 'moon' ? SUN[time] : [0, 0];
      c.setTransform(scale, 0, 0, scale, x + dx * scale, y + dy * scale);
      c.fillStyle = colour(path.getAttribute('fill') ?? '');
      c.save();
      if (group === 'stars') { // none behind the words
        const clear = new Path2D();
        clear.rect(-42, 0, 200, 86);
        clear.rect((150 - x) / scale, (200 - y) / scale, 780 / scale, 320 / scale);
        c.clip(clear, 'evenodd');
      }
      c.fill(new Path2D(path.getAttribute('d') ?? ''));
      c.restore();
    });
    c.resetTransform();
  };
  const words = (text: string, y: number, font: string, fill = 'var(--ink)') => { c.font = font; c.fillStyle = colour(fill); c.fillText(text, width / 2, y); };
  const panel = (x: number, y: number, w: number, h: number) => {
    block('var(--edge)', x - 9, y, w + 18, h);
    block('var(--edge)', x, y - 9, w, h + 18);
    block('var(--page)', x, y, w, h);
  };

  c.textAlign = 'center';
  c.imageSmoothingEnabled = false;
  block('var(--sky)', 0, 0, width, height);
  // The scene is 200 wide and 86 high, starting at -42. Its middle, as in the app, is at 49.
  art(ART.scene, 540 - 49 * 12, 910 - 86 * 12, 12, time === 'night' ? 'sun' : 'moon stars');
  block('var(--leaf)', 0, 900, width, height - 900);
  for (let i = 0; i < 26; i++) block('var(--leafdk)', Math.floor(((i * 397) % 1080) / 12) * 12, 960 + i * 37, 48, 12);

  words('My box is full!', 282, `700 92px ${PIXEL}`);
  const amount = rs(challenge.goal).slice(1);
  c.font = `80px ${NUMBERS}`;
  const wide = c.measureText(amount).width;
  const left = (width - wide - 84) / 2;
  c.fillStyle = colour('var(--ink)');
  c.setTransform(10, 0, 0, 10, left, 336);
  c.fill(new Path2D(RUPEE));
  c.resetTransform();
  c.textAlign = 'left';
  c.fillText(amount, left + 84, 416);
  c.textAlign = 'center';
  const days = dayNo(box.start, last.date);
  words(`saved in ${days} ${days > 1 ? 'days' : 'day'}`, 494, `600 50px ${PLAIN}`);

  art(ART.party, 540 - 25 * 16, 505, 16);
  art(ART.panda, 540 - 16 * 12, 540, 12);
  art(ART.box, 540 - 16 * 12, 552, 12);

  // One little sky for each saving, in the order it went in. A year needs smaller squares: 20 in a row.
  const year = box.saves.length > 100;
  const cols = year ? 20 : 10, step = year ? 27 : 54, tile = step - (year ? 3 : 4);
  const side = step * cols - (step - tile);
  const rows = Math.ceil(box.saves.length / cols), over = box.saves.length % cols;
  const gx = (width - side) / 2, gy = 968 + (536 - (rows * step - (step - tile))) / 2;
  panel(gx - 28, 940, side + 56, 646);
  box.saves.forEach((save, k) => {
    const at = timeName(save.h ?? 12);
    const row = Math.floor(k / cols);
    // The last row may be short: it stands in the middle.
    const x = gx + (k % cols) * step + (over && row === rows - 1 ? (cols - over) * step / 2 : 0), y = gy + row * step;
    const [sx, sy] = LITTLE_SUN[at];
    const px = (n: number) => Math.round(n * tile / 10);
    const dot = (fill: string, dx: number, dy: number, w: number, h: number) => block(fill, Math.round(x) + px(dx), Math.round(y) + px(dy), px(dx + w) - px(dx), px(dy + h) - px(dy), at);
    dot('var(--sky)', 0, 0, 10, 10);
    if (at === 'night') { dot('var(--moon)', sx + 1, sy, 1, 1); dot('var(--moon)', sx, sy + 1, 1, 2); dot('var(--moon)', sx + 1, sy + 3, 2, 1); dot('var(--moon)', sx + 3, sy + 2, 1, 1); dot('var(--moon)', 2, 3, 1, 1); } else dot('var(--sun)', sx, sy, 3, 3);
    dot('var(--leaf)', 0, 8, 10, 2);
  });
  words('Each square is the sky when I saved', 1558, `600 31px ${PLAIN}`);

  // An invitation, so friends know where to start.
  c.font = `700 46px ${PIXEL}`;
  const turn = c.measureText('Your turn?').width;
  c.font = `700 36px ${PLAIN}`;
  const site = c.measureText('coinda.pages.dev').width;
  const all = turn + 24 + site, start = (width - all) / 2;
  // Drawn over the lower edge of the panel, like a sign hung on it.
  panel(start - 32, 1592, all + 64, 76);
  c.textAlign = 'left';
  c.fillStyle = colour('var(--ink)');
  c.fillText('coinda.pages.dev', start + turn + 24, 1643);
  c.font = `700 46px ${PIXEL}`;
  c.fillText('Your turn?', start, 1644);
  probe.remove();
}

/** The two web fonts in the picture. Without internet they come from the app's own store. */
export const cardFonts = () => Promise.allSettled([
  document.fonts.load(`700 92px ${PIXEL}`, 'My box is full!'),
  document.fonts.load(`80px ${NUMBERS}`, '0123456789,'),
]);

export const cardFile = (canvas: HTMLCanvasElement) => new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
