import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { VALUES } from './lib/box';
import { chime } from './lib/chime';
import { today } from './lib/dates';
import { KEY } from './lib/storage';

vi.mock('./lib/chime', () => ({ chime: vi.fn() }));
beforeEach(() => vi.mocked(chime).mockClear());

const stored = () => JSON.parse(localStorage.getItem(KEY)!);
const button = (name: string) => screen.getByRole('button', { name });
const total = () => screen.getByRole('heading', { level: 1 }).getAttribute('aria-label');
const square = (i: number) => document.querySelector<HTMLElement>(`[data-i="${i}"]`)!;
const put = (box: object) => localStorage.setItem(KEY, JSON.stringify({ v: 1, box, past: [] }));

describe('Coinda', () => {
  it('starts a box, puts money in and undoes it', async () => {
    const user = userEvent.setup();
    render(<App />);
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
    await user.click(square(5));
    await user.click(button('Not Now'));
    expect(stored().box.saves).toEqual([]);
  });

  it('takes out a square ticked by mistake', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: [{ i: 7, date: today(), h: 9 }, { i: 8, date: today(), h: 9 }] });
    render(<App />);
    await user.click(square(7));
    await user.click(button('Take It Out'));
    expect(stored().box.saves.map((s: { i: number }) => s.i)).toEqual([8]);
  });

  it('asks before restarting, starts with an empty History, and can undo', async () => {
    const user = userEvent.setup();
    put({ start: today(), saves: [{ i: 0, date: today(), h: 9 }] });
    render(<App />);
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
    expect(total()).toBe('₹1,00,000');
    expect(screen.getByText('We did it!')).toBeTruthy();
    await user.click(button('Start New Box'));
    expect(stored().box.saves).toHaveLength(100);
    await user.click(button('Yes, Start Again'));
    expect(stored().box.saves).toEqual([]);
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
});
