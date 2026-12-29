import { Progress } from '../components/Progress';
import { rs, type Box } from '../lib/box';
import { CHALLENGES, nextSquare } from '../lib/challenges';

interface Props { box: Box; today: string; onSquare: (i: number) => void }

/** All 365 squares on one page. The button offers the lowest empty one, and stays on it until it is filled. Any other can be tapped too. */
export function YearView({ box, today, onSquare }: Props) {
  const { year } = CHALLENGES;
  const filled = new Set(box.saves.map((s) => s.i));
  const next = nextSquare(year, box);
  const done = box.saves.some((s) => s.date === today);
  return (
    <div className="wrap">
      <Progress challenge={year} saves={box.saves} />
      <h2>{done ? 'All done for today' : 'What goes in today?'}</h2>
      {done
        ? <p className="soft next">{`Next is ${rs(year.values[next])}.`}</p>
        : <button className="btn main px next" onClick={() => onSquare(next)}>Put In <span>{rs(year.values[next])}</span></button>}
      <div className="grid">
        {year.values.map((value, i) => {
          const on = filled.has(i);
          return (
            <button key={i} data-i={i} className={`cell px ${on ? 'in' : i === next ? 'now' : value > 200 ? 'n500' : value > 100 ? 'n200' : 'n100'}`} aria-label={`${rs(value)}, ${on ? 'saved' : i === next ? 'next' : 'not saved yet'}`} onClick={() => onSquare(i)}>
              {on ? <svg width="48" height="36" viewBox="0 0 12 9" shapeRendering="crispEdges" aria-hidden="true"><use href="#face" /></svg> : rs(value)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
