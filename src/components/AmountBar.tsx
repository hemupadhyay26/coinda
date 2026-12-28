import { ART } from '../art';
import { MIX, noteOf, rs } from '../lib/box';
import { Art } from './Art';

const AMOUNTS = MIX.map(([value]) => value);

/** One coin for each note, like the towers in History. */
function Tower({ value }: { value: number }) {
  const coins = value / noteOf(value);
  const lean = (k: number) => (k % 2 ? 'lean' : undefined);
  return (
    <span className={`tower c${noteOf(value)}`}>
      {Array.from({ length: coins }, (_, k) => (
        <svg key={k} width="28" height="6" viewBox="0 0 14 3" shapeRendering="crispEdges" className={lean(k)} aria-hidden="true"><use href="#coin" /></svg>
      ))}
      <svg width="28" height="8" viewBox="0 0 14 4" shapeRendering="crispEdges" className={lean(coins - 1)} aria-hidden="true"><use href="#cointop" /></svg>
    </span>
  );
}

/** Picks which squares to show: the savings box for all of them, or a coin tower for one amount. 0 means all. */
export function AmountBar({ amount, onChange }: { amount: number; onChange: (amount: number) => void }) {
  return (
    <div className="amounts glass">
      <div role="group" aria-label="Show amount">
        <button aria-pressed={amount === 0} onClick={() => onChange(0)}>
          <Art art={ART.chest} width="39" height="33" viewBox="0 0 13 11" aria-hidden="true" />
          <span className="label">All</span>
        </button>
        {AMOUNTS.map((value) => (
          <button key={value} aria-pressed={amount === value} onClick={() => onChange(value)}>
            <Tower value={value} />
            <span className="label">{rs(value)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
