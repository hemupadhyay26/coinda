import type { Box, Data, PastBox } from './box';

// The record lives only on this phone. Never change this key: people would lose their record.
export const KEY = 'coinda.v1';

const EMPTY: Data = { v: 1, box: null, past: [] };
const DATE = /^\d{4}-\d{2}-\d{2}$/;

type Loose = Record<string, unknown>;
const isObject = (x: unknown): x is Loose => typeof x === 'object' && x !== null;
const isDate = (x: unknown): x is string => typeof x === 'string' && DATE.test(x) && !isNaN(new Date(x + 'T00:00').getTime());
const isWhole = (x: unknown, low: number, high: number): x is number => Number.isInteger(x) && (x as number) >= low && (x as number) <= high;

function cleanBox(x: unknown): Box | null {
  if (!isObject(x) || !isDate(x.start) || !Array.isArray(x.saves)) return null;
  const seen = new Set<number>();
  const saves: Box['saves'] = [];
  for (const s of x.saves as unknown[]) {
    if (!isObject(s) || !isWhole(s.i, 0, 99) || seen.has(s.i) || !isDate(s.date)) return null;
    seen.add(s.i);
    saves.push(isWhole(s.h, 0, 23) ? { i: s.i, date: s.date, h: s.h } : { i: s.i, date: s.date });
  }
  return { start: x.start, saves };
}

function cleanPast(x: unknown): PastBox | null {
  if (!isObject(x) || !isDate(x.start) || !isDate(x.end) || typeof x.total !== 'number' || !Number.isFinite(x.total)) return null;
  const past = { start: x.start, end: x.end, total: x.total };
  return isWhole(x.n, 1, 100) ? { ...past, n: x.n } : past;
}

/** Returns the record if every part of it makes sense, otherwise null. */
export function clean(x: unknown): Data | null {
  if (!isObject(x) || x.v !== 1 || !Array.isArray(x.past)) return null;
  const box = x.box ? cleanBox(x.box) : null;
  if (x.box && !box) return null;
  const past = (x.past as unknown[]).map(cleanPast);
  if (past.some((p) => p === null)) return null;
  return { v: 1, box, past: past as PastBox[] };
}

export function parse(text: string): Data | null {
  try { return clean(JSON.parse(text)); } catch { return null; }
}

/** broken means there was a record, but it could not be read. A copy of it is kept. */
export function load(): { data: Data; broken: boolean } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { data: EMPTY, broken: false };
    const data = parse(raw);
    if (data) return { data, broken: false };
    localStorage.setItem(KEY + '.damaged', raw);
  } catch { /* storage is blocked: treated as unreadable */ }
  return { data: EMPTY, broken: true };
}

/** Returns false if the phone refuses to save. */
export function save(data: Data): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch { return false; }
}
