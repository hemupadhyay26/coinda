import { AmountBar } from '../components/AmountBar';
import { Progress } from '../components/Progress';
import { VALUES, noteOf, rs, type Box } from '../lib/box';
import { CHALLENGES } from '../lib/challenges';

interface Props {
  box: Box;
  today: string;
  /** Only show squares of this amount. 0 shows all. */
  filter: number;
  onFilter: (amount: number) => void;
  onSquare: (i: number) => void;
}

export function BoxView({ box, today, filter, onFilter, onSquare }: Props) {
  const { saves } = box;
  const filled = new Set(saves.map((s) => s.i));
  return (
    <div className="wrap">
      <Progress challenge={CHALLENGES.lakh} saves={saves} />
      <h2>{saves.some((s) => s.date === today) ? 'All done for today' : 'What goes in today?'}</h2>
      <AmountBar amount={filter} onChange={onFilter} />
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
