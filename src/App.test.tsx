import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { VALUES } from './lib/box';
import { chime } from './lib/chime';
import { dateOfDay, today } from './lib/dates';
import { givePicture } from './lib/files';
import { KEYS } from './lib/storage';

vi.mock('./lib/chime', () => ({ chime: vi.fn() }));
// The test page cannot draw. The picture itself is checked in a real browser.
vi.mock('./lib/card', async (real) => ({ ...await real(), drawCard: vi.fn(), cardFonts: () => Promise.resolve([]), cardFile: () => Promise.resolve(new Blob(['x'], { type: 'image/png' })) }));
vi.mock('./lib/files', async (real) => ({ ...await real(), givePicture: vi.fn(() => Promise.resolve('saved')) }));
beforeEach(() => { vi.mocked(chime).mockClear(); history.replaceState(null, ''); });

const stored = () => JSON.parse(localStorage.getItem(KEYS.lakh)!);
const button = (name: string) => screen.getByRole('button', { name });
const total = () => screen.getByRole('heading', { level: 1 }).getAttribute('aria-label');
const pick = (name: RegExp) => userEvent.click(screen.getByRole('button', { name }));
const year = () => JSON.parse(localStorage.getItem(KEYS.year)!);
const square = (i: number) => document.querySelector<HTMLElement>(`[data-i="${i}"]`)!;
const put = (box: object) => localStorage.setItem(KEYS.lakh, JSON.stringify({ v: 1, box, past: [] }));

describe('Coinda', () => {
  it('starts a box, puts money in and undoes it', async () => {
    const user = userEvent.setup();
    render(<App />);
    await pick(/Hundred Days/);
    expect(document.body.classList.contains('start')).toBe(true);
    await user.click(button('Start My Box'));
    expect(document.body.classList.contains('start')).toBe(false);
    expect(document.querySelectorAll('.cell')).toHaveLength(100);

    await user.click(square(0));
    expect(chime).not.toHaveBeenCalled();
    await user.click(button('Yes, I Put It In'));
    expect(chime).toHaveBeenCalledTimes(1);
    expect(total()).toBe('₹' + VALUES[0].toLocaleString('en-IN'));
    expect(stored().box.saves).toMatchObject([{ i: 0, date: today() }]);
    expect(screen.getByText('All done for today')).toBeTruthy();

    await user.click(button('Undo'));
    expect(total()).toBe('₹0');
    expect(stored().box.saves).toEqual([]);
    expect(chime).toHaveBeenCalledTimes(1); // silent when taking money out
  });

  it('shows only the squares of the picked amount', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: [] });
    render(<App />);
    await pick(/Hundred Days/);
    await user.click(button('₹1,500'));
    const shown = [...document.querySelectorAll('.cell')].map((cell) => cell.textContent);
    expect(shown).toEqual(Array(26).fill('₹1,500'));
    await user.click(button('All'));
    expect(document.querySelectorAll('.cell')).toHaveLength(100);
  });

  it('changes nothing when the pop-up is dismissed', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: [] });
    render(<App />);
    await pick(/Hundred Days/);
    await user.click(square(5));
    await user.click(button('Not Now'));
    expect(stored().box.saves).toEqual([]);
  });

  it('takes out a square ticked by mistake', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: [{ i: 7, date: today(), h: 9 }, { i: 8, date: today(), h: 9 }] });
    render(<App />);
    await pick(/Hundred Days/);
    await user.click(square(7));
    await user.click(button('Take It Out'));
    expect(stored().box.saves.map((s: { i: number }) => s.i)).toEqual([8]);
  });

  it('asks before restarting, starts with an empty History, and can undo', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: [{ i: 0, date: today(), h: 9 }] });
    render(<App />);
    await pick(/Hundred Days/);
    await user.click(button('History'));
    await user.click(button('Start Again'));
    await user.click(button('Keep Going'));
    expect(stored().box.saves).toHaveLength(1);

    await user.click(button('Start Again'));
    await user.click(button('Yes, Start Again'));
    expect(stored()).toEqual({ v: 1, box: { start: today(), saves: [] }, past: [] });
    await user.click(button('Undo'));
    expect(stored()).toMatchObject({ box: { saves: [{ i: 0 }] } });

    await user.click(button('History'));
    await user.click(button('Start Again'));
    await user.click(button('Yes, Start Again'));
    await user.click(button('History'));
    expect(screen.getByText(/^Nothing yet/)).toBeTruthy();
    expect(screen.queryByText('Earlier boxes')).toBeNull();
  });

  it('celebrates a full box, and asks before clearing it', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: VALUES.map((_, i) => ({ i, date: today(), h: 9 })) });
    render(<App />);
    await pick(/Hundred Days/);
    expect(total()).toBe('₹1,00,000');
    expect(screen.getByText('We did it!')).toBeTruthy();
    await user.click(button('Start New Box'));
    expect(stored().box.saves).toHaveLength(100);
    await user.click(button('Yes, Start Again'));
    expect(stored().box.saves).toEqual([]);
  });

  it('shows the finish page after the last square, and gives the picture', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: VALUES.slice(1).map((_, i) => ({ i: i + 1, date: today(), h: 9 })) });
    render(<App />);
    await pick(/Hundred Days/);
    await user.click(square(0));
    await user.click(button('Yes, I Put It In'));
    expect(document.body.classList.contains('done')).toBe(true);
    expect(screen.getByRole('img', { name: /₹1,00,000 saved in 1 day/ })).toBeTruthy();

    await user.click(button('Share'));
    expect(givePicture).toHaveBeenLastCalledWith(expect.any(Blob), true);
    await user.click(button('Save Picture'));
    expect(givePicture).toHaveBeenLastCalledWith(expect.any(Blob), false);
    await screen.findByText('Picture saved. Look in your downloads.');

    await user.click(button('Undo Last Square'));
    expect(stored().box.saves).toHaveLength(99);
    expect(document.body.classList.contains('done')).toBe(false);
  });

  it('restores a backup and refuses other files', async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<App />);
    const picker = screen.getByLabelText('Backup file');
    await user.upload(picker, new File(['not a backup'], 'a.json'));
    await screen.findByText('That file is not a savings box backup.');
    await user.upload(picker, new File([JSON.stringify({ v: 1, box: { start: '2026-12-01', saves: [{ i: 0, date: '2026-12-01' }] }, past: [] })], 'b.json'));
    await waitFor(() => expect(stored().box.start).toBe('2026-12-01'));
  });

  it('runs both challenges at once, each with its own record', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: [{ i: 0, date: today(), h: 9 }] });
    const before = localStorage.getItem(KEYS.lakh);
    render(<App />);
    expect(screen.getByRole('button', { name: /Hundred Days.*₹100 of ₹1,00,000.*Done for today/ })).toBeTruthy();
    await pick(/One Year.*₹66,795 in 365 days/);
    await user.click(button('Start My Box'));
    await user.click(button('Put In ₹1'));
    await user.click(button('Yes, I Put It In'));
    expect(total()).toBe('₹1');
    expect(year().box.saves).toMatchObject([{ i: 0, date: today() }]);
    expect(localStorage.getItem(KEYS.lakh)).toBe(before);

    await user.click(button('Menu'));
    await screen.findByText('Pick your challenge');
    await pick(/One Year.*₹1 of ₹66,795.*Done for today/);
    expect(total()).toBe('₹1');
  });

  it('opens a day of the year when it comes, and lets you catch up', async () => {
    const user = userEvent.setup();
    const start = dateOfDay(today(), -1); // today is day 3
    localStorage.setItem(KEYS.year, JSON.stringify({ v: 1, box: { start, saves: [{ i: 0, date: start, h: 9 }] }, past: [] }));
    render(<App />);
    await pick(/One Year.*Today: ₹3/);
    expect(screen.getByText('1 missed day, ₹2')).toBeTruthy();
    await user.click(button('Catch Up'));
    await user.click(square(1));
    await user.click(button('Yes, I Put It In'));
    expect(screen.queryByText(/missed/)).toBeNull();

    await user.click(button('Put In ₹3'));
    await user.click(button('Yes, I Put It In'));
    expect(total()).toBe('₹6');
    expect(year().box.saves).toHaveLength(3);
  });

  it('keeps later days closed', async () => {
    const user = userEvent.setup();
    const start = dateOfDay(today(), -99); // day 101, so that this month has later days or the next one does
    localStorage.setItem(KEYS.year, JSON.stringify({ v: 1, box: { start, saves: [] }, past: [] }));
    render(<App />);
    await pick(/One Year/);
    await user.click(screen.getAllByRole('button', { name: /days saved$/ }).at(-1)!);
    await user.click(square(364));
    expect(screen.getByText(/₹365 is for day 365/)).toBeTruthy();
    expect(year().box.saves).toEqual([]);
  });

  it('shows the finish page for a full year', async () => {
    const start = dateOfDay(today(), -363);
    localStorage.setItem(KEYS.year, JSON.stringify({ v: 1, box: { start, saves: Array.from({ length: 365 }, (_, i) => ({ i, date: dateOfDay(start, i + 1), h: 20 })) }, past: [] }));
    render(<App />);
    await pick(/One Year.*Box is full!/);
    expect(screen.getByRole('img', { name: /₹66,795 saved in 365 days/ })).toBeTruthy();
  });
});
