import type { Save } from '../lib/box';
import { towerOf, type Challenge } from '../lib/challenges';
import { timeName } from '../lib/dates';
import { Tower } from './Tower';

/** The sky when it was saved, and a coin tower for the amount. */
export function Stamp({ challenge, save }: { challenge: Challenge; save: Save }) {
  return (
    <div className="stamp px edge" data-time={timeName(save.h ?? 12)} aria-hidden="true">
      <Tower {...towerOf(challenge, challenge.values[save.i])} className="pile" />
    </div>
  );
}
