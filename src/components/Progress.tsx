import { ART } from '../art';
import type { Save } from '../lib/box';
import { totalOf, type Challenge } from '../lib/challenges';
import { Art } from './Art';

/** The bamboo path: ten joints, each a tenth of the goal. The panda walks along it to the savings box. */
export function Progress({ challenge, saves }: { challenge: Challenge; saves: Save[] }) {
  const { goal, values } = challenge;
  const joint = goal / 10;
  const total = totalOf(challenge, saves);
  const percent = Math.floor(total / goal * 100);
  return (
    <>
      <div className="path" role="progressbar" aria-label="Saved so far" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="bamboo px edge">
          {Array.from({ length: 10 }, (_, k) => (
            <div key={k}>
              <i style={{ width: `${Math.max(0, Math.min(100, (total - k * joint) / joint * 100))}%` }} />
              {k % 2 === 1 && k < 9 && total >= (k + 1) * joint && <Art art={ART.leaf} width="18" height="12" viewBox="0 0 6 4" aria-hidden="true" />}
            </div>
          ))}
        </div>
        <Art art={ART.chest} width="39" height="33" viewBox="0 0 13 11" className="chest" aria-hidden="true" />
        <Art art={ART.walker} width="42" height="33" viewBox="-1 -1 14 11" className="walker" aria-hidden="true"
          style={{ left: `max(0px, calc((100% - 48px) * ${total / goal} - 21px))` }} />
      </div>
      <div className="row stats"><span>{saves.length} of {values.length} squares</span><span>{percent}%</span></div>
    </>
  );
}
