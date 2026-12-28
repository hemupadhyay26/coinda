import { Progress } from '../components/Progress';
import { GOAL, MIX, VALUES, noteOf, rs, type Box } from '../lib/box';
import { dayNo } from '../lib/dates';

const AMOUNTS = [0, ...MIX.map(([value]) => value)];

interface Props {
  box: Box;
  today: string;
  /** Only show squares of this amount. 0 shows all. */
  filter: number;
  onFilter: (amount: number) => void;
  onSquare: (i: number) => void;
  onStart: () => void;
  onUndoLast: () => void;
}

export function BoxView({ box, today, filter, onFilter, onSquare, onStart, onUndoLast }: Props) {
  const { saves } = box;
  const last = saves.at(-1);
  if (last && saves.length === 100) {
    const days = dayNo(box.start, last.date);
    return (
      <div className="wrap">
        <Progress saves={saves} />
        <div className="hero">
          <h2>Your box is full!</h2>
          <p>{`You filled all 100 squares and saved ${rs(GOAL)} in ${days} ${days > 1 ? 'days' : 'day'}.`}</p>
          <button className="btn main px" onClick={onStart}>Start New Box</button>
          <button className="quietlink" onClick={onUndoLast}>Undo Last Square</button>
        </div>
      </div>
    );
  }
  const filled = new Set(saves.map((s) => s.i));
  return (
    <div className="wrap">
      <Progress saves={saves} />
      <h2>{saves.some((s) => s.date === today) ? 'All done for today' : 'What goes in today?'}</h2>
      <div className="filters glass">
        <div role="group" aria-label="Show amount">
          {AMOUNTS.map((amount) => (
            <button key={amount} aria-pressed={amount === filter} onClick={() => onFilter(amount)}>{amount ? rs(amount) : 'All'}</button>
          ))}
        </div>
      </div>
      <div className="grid">
        {VALUES.map((value, i) => {
          if (filter && value !== filter) return null;
          const on = filled.has(i);
          return (
            <button key={i} data-i={i} className={`cell px n${noteOf(value)}${on ? ' in' : ''}`} aria-label={`${rs(value)}, ${on ? 'saved' : 'not saved yet'}`} onClick={() => onSquare(i)}>
              {on ? <svg width="48" height="36" viewBox="0 0 12 9" shapeRendering="crispEdges" aria-hidden="true"><use href="#face" /></svg> : rs(value)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
