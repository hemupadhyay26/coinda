import { ART } from '../art';
import { GOAL, sum, type Save } from '../lib/box';
import { Art } from './Art';

const JOINT = GOAL / 10;

/** The bamboo path: ten joints of 10,000 each. The panda walks along it to the savings box. */
export function Progress({ saves }: { saves: Save[] }) {
  const total = sum(saves);
  const percent = Math.floor(total / GOAL * 100);
  return (
    <>
      <div className="path" role="progressbar" aria-label="Saved so far" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="bamboo px edge">
          {Array.from({ length: 10 }, (_, k) => (
            <div key={k}>
              <i style={{ width: `${Math.max(0, Math.min(100, (total - k * JOINT) / JOINT * 100))}%` }} />
              {k % 2 === 1 && k < 9 && total >= (k + 1) * JOINT && <Art art={ART.leaf} width="18" height="12" viewBox="0 0 6 4" aria-hidden="true" />}
            </div>
          ))}
        </div>
        <Art art={ART.chest} width="39" height="33" viewBox="0 0 13 11" className="chest" aria-hidden="true" />
        <Art art={ART.walker} width="42" height="33" viewBox="-1 -1 14 11" className="walker" aria-hidden="true"
          style={{ left: `max(0px, calc((100% - 48px) * ${total / GOAL} - 21px))` }} />
      </div>
      <div className="row stats"><span>{saves.length} of 100 squares</span><span>{percent}%</span></div>
    </>
  );
}
