// The box: 100 squares that add up to exactly 1,00,000.
// Never change MIX or the order below once people use the app: saved boxes remember squares by their position.
export const MIX = [[100, 10], [200, 10], [500, 20], [1000, 20], [1500, 26], [2000, 14]] as const;
const SORTED: number[] = MIX.flatMap(([value, count]) => Array<number>(count).fill(value));
export const VALUES = SORTED.map((_, i) => SORTED[(i * 37) % 100]);
export const GOAL = VALUES.reduce((a, b) => a + b, 0);

/** One filled square: its position, the day, and the hour it was saved (missing in older records). */
export interface Save { i: number; date: string; h?: number }
export interface Box { start: string; saves: Save[] }
/** A finished or restarted box. n is the number of squares filled (missing in older records). */
/** past is always empty: earlier boxes are not kept. It stays in the record because older versions of the app cannot read one without it. */
export interface Data { v: 1; box: Box | null; past: never[] }

export const sum = (saves: Save[]) => saves.reduce((total, s) => total + VALUES[s.i], 0);
/** The note used for an amount: 1,500 is three notes of 500. */
export const noteOf = (value: number) => Math.min(value, 500);
export const rs = (n: number) => '₹' + n.toLocaleString('en-IN');
