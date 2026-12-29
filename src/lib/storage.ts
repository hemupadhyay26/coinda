import type { Box, Data } from './box';
import { CHALLENGES, type Boxes, type ChallengeId } from './challenges';

// The records live only on this phone. Never change these keys: people would lose their record.
// Each challenge has its own, so an older version of the app can never clear the newer one.
export const KEYS: Record<ChallengeId, string> = { lakh: 'coinda.v1', year: 'coinda.year.v1' };
export const IDS = Object.keys(KEYS) as ChallengeId[];

const DATE = /^\d{4}-\d{2}-\d{2}$/;

type Loose = Record<string, unknown>;
const isObject = (x: unknown): x is Loose => typeof x === 'object' && x !== null;
const isDate = (x: unknown): x is string => typeof x === 'string' && DATE.test(x) && !isNaN(new Date(x + 'T00:00').getTime());
const isWhole = (x: unknown, low: number, high: number): x is number => Number.isInteger(x) && (x as number) >= low && (x as number) <= high;

function cleanBox(x: unknown, id: ChallengeId): Box | null {
  if (!isObject(x) || !isDate(x.start) || !Array.isArray(x.saves)) return null;
  const seen = new Set<number>();
  const saves: Box['saves'] = [];
  for (const s of x.saves as unknown[]) {
    if (!isObject(s) || !isWhole(s.i, 0, CHALLENGES[id].values.length - 1) || seen.has(s.i) || !isDate(s.date)) return null;
    seen.add(s.i);
    saves.push(isWhole(s.h, 0, 23) ? { i: s.i, date: s.date, h: s.h } : { i: s.i, date: s.date });
  }
  return { start: x.start, saves };
}

/** Returns the record of one challenge if every part of it makes sense, otherwise null. */
export function clean(x: unknown, id: ChallengeId = 'lakh'): Data | null {
  if (!isObject(x) || x.v !== 1) return null;
  const box = x.box ? cleanBox(x.box, id) : null;
  if (x.box && !box) return null;
  return { v: 1, box, past: [] };
}

const read = (text: string): unknown => { try { return JSON.parse(text); } catch { return null; } };

// ---------- Backup file ----------
// The 100 days box is stored as it always was, so older versions can still read the file. The year box comes along beside it.
export const backupText = (boxes: Boxes) => JSON.stringify({ v: 1, box: boxes.lakh, past: [], year: boxes.year });

/** The boxes in a backup file, or null if it is not one. Backups from before the year challenge have no year box. */
export function parseBackup(text: string): Partial<Boxes> | null {
  const file = read(text);
  const lakh = clean(file);
  if (!lakh || !isObject(file)) return null;
  if (!('year' in file)) return { lakh: lakh.box };
  const year = clean({ v: 1, box: file.year }, 'year');
  return year && { lakh: lakh.box, year: year.box };
}

// ---------- On this phone ----------
function write(id: ChallengeId, box: Box | null) {
  const data: Data = { v: 1, box, past: [] };
  localStorage.setItem(KEYS[id], JSON.stringify(data));
}

/** broken means there was a record, but it could not be read. A copy of it is kept. */
export function load(): { boxes: Boxes; broken: boolean } {
  const boxes: Boxes = { lakh: null, year: null };
  let broken = false;
  for (const id of IDS) {
    try {
      const raw = localStorage.getItem(KEYS[id]);
      if (!raw) continue;
      const data = clean(read(raw), id);
      if (data) {
        boxes[id] = data.box;
        if (raw !== JSON.stringify(data)) save({ [id]: data.box }); // clears earlier boxes kept by older versions
        continue;
      }
      broken = true;
      localStorage.setItem(KEYS[id] + '.damaged', raw);
    } catch { broken = true; /* storage is blocked: treated as unreadable */ }
  }
  return { boxes, broken };
}

/** Saves the given boxes, all or none. Returns false if the phone refuses. */
export function save(boxes: Partial<Boxes>): boolean {
  const ids = IDS.filter((id) => boxes[id] !== undefined);
  const before: [string, string | null][] = [];
  try {
    for (const id of ids) {
      before.push([KEYS[id], localStorage.getItem(KEYS[id])]);
      write(id, boxes[id] ?? null);
    }
    return true;
  } catch {
    try { for (const [key, raw] of before) if (raw === null) localStorage.removeItem(key); else localStorage.setItem(key, raw); } catch { /* nothing more to do */ }
    return false;
  }
}
