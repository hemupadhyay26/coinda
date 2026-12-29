import { ART } from '../art';
import { MIX, noteOf, rs } from '../lib/box';
import { Art } from './Art';
import { Tower } from './Tower';

const AMOUNTS = MIX.map(([value]) => value);

/** Picks which squares to show, on a bamboo stick: the savings box for all of them, or a coin tower for one amount. 0 means all. */
export function AmountBar({ amount, onChange }: { amount: number; onChange: (amount: number) => void }) {
  return (
    <div className="amounts">
      <div role="group" aria-label="Show amount">
        <button aria-pressed={amount === 0} onClick={() => onChange(0)}>
          <Art art={ART.chest} width="39" height="33" viewBox="0 0 13 11" className="icon" aria-hidden="true" />
          <span className="joint">All</span>
        </button>
        {AMOUNTS.map((value, k) => (
          <button key={value} aria-pressed={amount === value} onClick={() => onChange(value)}>
            {k % 2 === 1 && <Art art={ART.leaf} width="18" height="12" viewBox="0 0 6 4" className="leaf" aria-hidden="true" />}
            <Tower coins={value / noteOf(value)} metal={noteOf(value)} className="icon tower" />
            <span className="joint">{rs(value)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
