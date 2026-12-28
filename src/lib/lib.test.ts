import { describe, expect, it } from 'vitest';
import { GOAL, VALUES } from './box';
import { dayNo, timeName } from './dates';
import { reminderFile } from './files';
import { KEY, clean, load, parse } from './storage';

// Written out in full on purpose. Saved boxes remember squares by position, so if this test fails,
// undo the change to the squares: it would mix up the record of everyone who uses the app.
const SQUARES = '100 500 1500 200 1000 1500 500 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 2000 500 1500 200 1000 1500 500 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 100 500 1500 200 1000 2000 500 1500 2000 500 1500 100 1000 1500 500 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 100 500 1500 200 1000 2000 500 1500 2000 500 1500 100 1000 1500 200 1000 2000 500 1500 100 1000 1500 200 1000 2000 500 1500';

describe('the squares', () => {
  it('never change amount or order', () => expect(VALUES.join(' ')).toBe(SQUARES));
  it('add up to one lakh', () => expect([VALUES.length, GOAL]).toEqual([100, 100000]));
});

describe('the saved record', () => {
  const good = { v: 1, box: { start: '2026-12-28', saves: [{ i: 3, date: '2026-12-28', h: 9 }, { i: 4, date: '2026-12-29' }] }, past: [] };
  it('keeps its storage key', () => expect(KEY).toBe('coinda.v1'));
  it('is read back unchanged', () => expect(clean(good)).toEqual(good));
  it.each([
    ['another version', { ...good, v: 2 }],
    ['a square that does not exist', { ...good, box: { start: '2026-12-28', saves: [{ i: 100, date: '2026-12-28' }] } }],
    ['the same square twice', { ...good, box: { start: '2026-12-28', saves: [{ i: 1, date: '2026-12-28' }, { i: 1, date: '2026-12-28' }] } }],
    ['a wrong date', { ...good, box: { start: 'yesterday', saves: [] } }],
  ])('is refused with %s', (_, record) => expect(clean(record)).toBeNull());
  it('drops earlier boxes saved by older versions', () => {
    localStorage.setItem(KEY, JSON.stringify({ ...good, past: [{ start: '2026-01-01', end: '2026-02-01', total: 500, n: 1 }] }));
    expect(load()).toEqual({ data: good, broken: false });
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(good);
  });
  it('is refused when it is not a backup', () => expect(parse('hello')).toBeNull());
  it('keeps a copy when it cannot be read', () => {
    localStorage.setItem(KEY, '{oops');
    expect(load()).toEqual({ data: { v: 1, box: null, past: [] }, broken: true });
    expect(localStorage.getItem(KEY + '.damaged')).toBe('{oops');
  });
});

describe('days and times', () => {
  it('counts the first day as day 1', () => expect([dayNo('2026-12-28', '2026-12-28'), dayNo('2026-12-28', '2027-01-01')]).toEqual([1, 5]));
  it('names every hour', () => expect([4, 5, 7, 11, 15, 18, 20].map(timeName)).toEqual(['night', 'dawn', 'morning', 'midday', 'afternoon', 'evening', 'night']));
  it('reminds every day until day 100', () => {
    const file = reminderFile('20:30', '2026-12-28', new Date(2026, 11, 30, 9));
    expect(file).toContain('DTSTART:20261230T203000');
    expect(file).toContain('RRULE:FREQ=DAILY;COUNT=98');
  });
});
