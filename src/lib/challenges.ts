import { GOAL, VALUES, rs, type Box, type Save } from './box';

export type ChallengeId = 'lakh' | 'year';

export interface Challenge {
  id: ChallengeId;
  /** Short name on the menu. */
  name: string;
  /** The amount of each square. Never change these once people use the app: saved boxes remember squares by position. */
  values: readonly number[];
  goal: number;
  /** How many days it is meant to take. */
  days: number;
  title: string;
  how: string;
}

// 1 rupee first, then 2, up to 365.
const YEAR = Array.from({ length: 365 }, (_, i) => i + 1);
const YEAR_GOAL = YEAR.reduce((a, b) => a + b, 0);

export const CHALLENGES: Record<ChallengeId, Challenge> = {
  lakh: {
    id: 'lakh', name: 'Hundred Days', values: VALUES, goal: GOAL, days: 100,
    title: 'Save one lakh in a hundred days',
    how: `Put cash in your box at home, then tick a square here. 100 squares make ${rs(GOAL)}.`,
  },
  year: {
    id: 'year', name: 'One Year', values: YEAR, goal: YEAR_GOAL, days: 365,
    title: 'Save a little every day for a year',
    how: `Start with ₹1, then ₹2, then ₹3, up to ₹365, or pick any other. Together they make ${rs(YEAR_GOAL)}.`,
  },
};

/** The box of each challenge, or null if it is not started. */
export type Boxes = Record<ChallengeId, Box | null>;

export const totalOf = (challenge: Challenge, saves: Save[]) => saves.reduce((total, s) => total + challenge.values[s.i], 0);
export const isFull = (challenge: Challenge, box: Box | null) => box?.saves.length === challenge.values.length;

/** The first square that is still empty. One Year offers it until it is filled, however many days pass. */
export function nextSquare(challenge: Challenge, box: Box): number {
  const filled = new Set(box.saves.map((s) => s.i));
  return challenge.values.findIndex((_, i) => !filled.has(i));
}

/** The fewest notes and coins that make an amount: 12 is a 10 and a 2. */
export function piecesOf(value: number): number[] {
  const pieces: number[] = [];
  for (const piece of [200, 100, 50, 20, 10, 5, 2, 1]) while (value >= piece) { pieces.push(piece); value -= piece; }
  return pieces;
}

/** The coin tower in pictures. 100 days: one coin for each note. One year: one for each 100 rupees begun. */
export function towerOf(challenge: Challenge, value: number): { coins: number; metal: number } {
  if (challenge.id === 'year') return { coins: Math.ceil(value / 100), metal: 500 };
  return { coins: Math.ceil(value / 500), metal: Math.min(value, 500) };
}
