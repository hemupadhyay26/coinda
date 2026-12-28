import { VALUES, noteOf, type Save } from '../lib/box';
import { timeName } from '../lib/dates';

/** The sky when it was saved, and a tower with one coin for each note. */
export function Stamp({ save }: { save: Save }) {
  const value = VALUES[save.i];
  const coins = Math.ceil(value / 500);
  const lean = (k: number) => (k % 2 ? 'lean' : undefined);
  return (
    <div className="stamp px edge" data-time={timeName(save.h ?? 12)} aria-hidden="true">
      <div className={`pile c${noteOf(value)}`}>
        {Array.from({ length: coins }, (_, k) => (
          <svg key={k} width="28" height="6" viewBox="0 0 14 3" shapeRendering="crispEdges" className={lean(k)} aria-hidden="true"><use href="#coin" /></svg>
        ))}
        <svg width="28" height="8" viewBox="0 0 14 4" shapeRendering="crispEdges" className={lean(coins - 1)} aria-hidden="true"><use href="#cointop" /></svg>
      </div>
    </div>
  );
}
