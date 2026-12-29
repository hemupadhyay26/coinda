import { useEffect, useRef } from 'react';
import { ART } from '../art';
import type { Month } from '../lib/dates';
import { Art } from './Art';
import { Tower } from './Tower';

interface Props { months: Month[]; filled: Set<number>; current: number; onChange: (month: number) => void }

/** The bamboo shelf for one year: a joint for each month. Its coin tower grows as the month fills up. */
export function MonthBar({ months, filled, current, onChange }: Props) {
  const shelf = useRef<HTMLDivElement>(null);
  // Brings the picked month to the middle.
  useEffect(() => {
    const joint = shelf.current?.children[current] as HTMLElement | undefined;
    if (shelf.current && joint) shelf.current.scrollLeft = joint.offsetLeft - (shelf.current.clientWidth - joint.offsetWidth) / 2;
  }, [current]);
  return (
    <div className="amounts">
      <div ref={shelf} role="group" aria-label="Show month">
        {months.map(({ name, full, days }, k) => {
          const done = days.filter((day) => filled.has(day - 1)).length;
          return (
            <button key={full} aria-pressed={k === current} aria-label={`${full}, ${done} of ${days.length} days saved`} onClick={() => onChange(k)}>
              {done > 0
                ? <Tower coins={Math.ceil(done / days.length * 4)} metal={500} className="icon tower" />
                : <Art art={ART.leaf} width="24" height="16" viewBox="0 0 6 4" className="icon" aria-hidden="true" />}
              <span className="joint">{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
