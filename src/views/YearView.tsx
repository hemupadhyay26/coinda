import { useState } from 'react';
import { MonthBar } from '../components/MonthBar';
import { Progress } from '../components/Progress';
import { rs, type Box } from '../lib/box';
import { CHALLENGES, missedDays } from '../lib/challenges';
import { dayNo, monthsOf } from '../lib/dates';

interface Props { box: Box; today: string; onSquare: (i: number) => void }

/** One square for each day of the year, a month at a time. */
export function YearView({ box, today, onSquare }: Props) {
  const day = dayNo(box.start, today);
  const months = monthsOf(box.start, 365);
  const now = Math.max(0, months.findIndex((m) => m.days.includes(Math.min(day, 365))));
  const [picked, setPicked] = useState<number | null>(null);
  const month = picked ?? now;
  const filled = new Set(box.saves.map((s) => s.i));
  const missed = missedDays(box, today);
  const todo = day <= 365 && !filled.has(day - 1);

  // Goes to the oldest missed day.
  const catchUp = () => setPicked(months.findIndex((m) => m.days.includes(missed[0])));
  return (
    <div className="wrap">
      <Progress challenge={CHALLENGES.year} saves={box.saves} />
      <h2>{todo ? 'What goes in today?' : day <= 365 ? 'All done for today' : 'Fill the last days'}</h2>
      {todo && <button className="btn main px today" onClick={() => onSquare(day - 1)}>Put In <span>{rs(day)}</span></button>}
      {missed.length > 0 && (
        <div className="row missed">
          <span className="soft">{`${missed.length} missed ${missed.length > 1 ? 'days' : 'day'}, ${rs(missed.reduce((a, b) => a + b, 0))}`}</span>
          <button className="quietlink" onClick={catchUp}>Catch Up</button>
        </div>
      )}
      <MonthBar months={months} filled={filled} current={month} onChange={setPicked} />
      <div className="grid">
        {months[month].days.map((d) => {
          const on = filled.has(d - 1);
          const kind = on ? 'in' : d === day ? 'now' : d < day ? 'n200' : 'later';
          const state = on ? 'saved' : d === day ? 'today' : d < day ? 'missed' : 'not open yet';
          return (
            <button key={d} data-i={d - 1} className={`cell px ${kind}`} aria-label={`Day ${d}, ${rs(d)}, ${state}`} onClick={() => onSquare(d - 1)}>
              {on ? <svg width="48" height="36" viewBox="0 0 12 9" shapeRendering="crispEdges" aria-hidden="true"><use href="#face" /></svg> : rs(d)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
