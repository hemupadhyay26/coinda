import { describe, expect, it } from 'vitest';
import { GOAL, VALUES } from './box';
import { CHALLENGES, missedDays, piecesOf } from './challenges';
import { dateOfDay, dayNo, monthsOf, timeName } from './dates';
import { reminderFile } from './files';
import { KEYS, backupText, clean, load, parseBackup } from './storage';

// Written out in full on purpose. Saved boxes remember squares by position, so if this test fails,
// undo the change to the squares: it would mix up the record of everyone who uses the app.
const SQUARES = '100 500 1500 200 1000 1500 500 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 2000 500 1500 200 1000 1500 500 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 100 500 1500 200 1000 2000 500 1500 2000 500 1500 100 1000 1500 500 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 100 500 1500 200 1000 2000 500 1500 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500';

describe('the squares', () => {
  it('never change amount or order', () => expect(VALUES.join(' ')).toBe(SQUARES));
  it('add up to one lakh', () => expect([VALUES.length, GOAL]).toEqual([100, 100000]));
});

describe('the saved record', () => {
  const good = { v: 1, box: { start: '2026-12-28', saves: [{ i: 3, date: '2026-12-28', h: 9 }, { i: 4, date: '2026-12-29' }] }, past: [] };
  it('keeps its storage keys', () => expect(KEYS).toEqual({ lakh: 'coinda.v1', year: 'coinda.year.v1' }));
  it('is read back unchanged', () => expect(clean(good)).toEqual(good));
  it.each([
    ['another version', { ...good, v: 2 }],
    ['a square that does not exist', { ...good, box: { start: '2026-12-28', saves: [{ i: 100, date: '2026-12-28' }] } }],
    ['the same square twice', { ...good, box: { start: '2026-12-28', saves: [{ i: 1, date: '2026-12-28' }, { i: 1, date: '2026-12-28' }] } }],
    ['a wrong date', { ...good, box: { start: 'yesterday', saves: [] } }],
  ])('is refused with %s', (_, record) => expect(clean(record)).toBeNull());
  it('drops earlier boxes saved by older versions', () => {
    localStorage.setItem(KEYS.lakh, JSON.stringify({ ...good, past: [{ start: '2026-01-01', end: '2026-02-01', total: 500, n: 1 }] }));
    expect(load()).toEqual({ boxes: { lakh: good.box, year: null }, broken: false });
    expect(JSON.parse(localStorage.getItem(KEYS.lakh)!)).toEqual(good);
  });
  it('is refused when it is not a backup', () => expect(parseBackup('hello')).toBeNull());
  it('puts both boxes in a backup, in a form older versions can read', () => {
    const year = { start: '2027-01-01', saves: [{ i: 364, date: '2027-12-31', h: 9 }] };
    const file = backupText({ lakh: good.box, year });
    expect(parseBackup(file)).toEqual({ lakh: good.box, year });
    expect(clean(JSON.parse(file))).toEqual(good);
  });
  it('leaves the year box alone when a backup is older than it', () => expect(parseBackup(JSON.stringify(good))).toEqual({ lakh: good.box }));
  it('refuses a backup with a broken year box', () => expect(parseBackup(JSON.stringify({ ...good, year: { start: '2027-01-01', saves: [{ i: 365, date: '2027-01-01' }] } }))).toBeNull());
  it('keeps a copy when it cannot be read', () => {
    localStorage.setItem(KEYS.lakh, '{oops');
    expect(load()).toEqual({ boxes: { lakh: null, year: null }, broken: true });
    expect(localStorage.getItem(KEYS.lakh + '.damaged')).toBe('{oops');
  });
});

describe('the year challenge', () => {
  const { values, goal } = CHALLENGES.year;
  // Saved boxes remember squares by position here too.
  it('asks for the number of the day', () => expect([values.length, values[0], values[1], values[2], values[364], goal]).toEqual([365, 1, 2, 3, 365, 66795]));
  it('splits an amount into notes and coins', () => expect([piecesOf(12), piecesOf(365)]).toEqual([[10, 2], [200, 100, 50, 10, 5]]));
  it('knows the missed days, but not today', () => {
    const box = { start: '2026-12-28', saves: [{ i: 1, date: '2026-12-29' }] };
    expect(missedDays(box, '2026-12-31')).toEqual([1, 3]);
    expect(missedDays(box, '2026-12-28')).toEqual([]);
  });
  it('puts every day in its month', () => {
    const months = monthsOf('2026-12-29', 365);
    expect(months.map((m) => m.days.length)).toEqual([3, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 28]);
    expect(months.flatMap((m) => m.days)).toEqual([...values]);
    expect([dateOfDay('2026-12-29', 1), dateOfDay('2026-12-29', 365)]).toEqual(['2026-12-29', '2027-12-28']);
  });
});

describe('days and times', () => {
  it('counts the first day as day 1', () => expect([dayNo('2026-12-28', '2026-12-28'), dayNo('2026-12-28', '2027-01-01')]).toEqual([1, 5]));
  it('names every hour', () => expect([4, 5, 7, 11, 15, 18, 20].map(timeName)).toEqual(['night', 'dawn', 'morning', 'midday', 'afternoon', 'evening', 'night']));
  it('reminds every day until day 100', () => {
    const file = reminderFile('20:30', '2026-12-28', 100, new Date(2026, 11, 30, 9));
    expect(file).toContain('DTSTART:20261230T203000');
    expect(file).toContain('RRULE:FREQ=DAILY;COUNT=98');
  });
});
