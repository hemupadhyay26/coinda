import { ART } from '../art';
import { Art } from '../components/Art';
import { Tower } from '../components/Tower';
import { rs, type Box } from '../lib/box';
import { CHALLENGES, isFull, totalOf, type Boxes, type Challenge, type ChallengeId } from '../lib/challenges';
import { dayNo } from '../lib/dates';
import { isApple, useInstall } from '../lib/install';

interface Props {
  boxes: Boxes;
  today: string;
  broken: boolean;
  onOpen: (id: ChallengeId) => void;
  onImport: () => void;
  onInstallHelp: () => void;
}

function status(challenge: Challenge, box: Box | null, today: string) {
  if (!box) return 'Tap to start';
  if (isFull(challenge, box)) return 'Box is full!';
  const day = dayNo(box.start, today);
  if (challenge.id === 'year') {
    if (day > 365) return 'A few days left to fill';
    return box.saves.some((s) => s.i === day - 1) ? 'Done for today' : `Today: ${rs(day)}`;
  }
  return box.saves.some((s) => s.date === today) ? 'Done for today' : 'Nothing in yet today';
}

/** The first page: pick a challenge. Both can run at the same time. */
export function MenuView({ boxes, today, broken, onOpen, onImport, onInstallHelp }: Props) {
  const { installed, install } = useInstall();
  return (
    <div className="wrap menu">
      <h2>Pick your challenge</h2>
      {broken && <p role="alert">A saved record could not be read. Import a backup if you have one.</p>}
      {Object.values(CHALLENGES).map((challenge) => {
        const box = boxes[challenge.id];
        const total = box ? totalOf(challenge, box.saves) : 0;
        return (
          <button key={challenge.id} className="pick px edge" onClick={() => onOpen(challenge.id)}>
            <span className="tile">
              {challenge.id === 'lakh'
                ? <Art art={ART.chest} width="52" height="44" viewBox="0 0 13 11" aria-hidden="true" />
                : <><Tower coins={1} metal={100} className="tower" /><Tower coins={4} metal={500} className="tower" /></>}
            </span>
            <span className="about">
              <b>{challenge.name}</b>
              <span className="strong">{box ? `${rs(total)} of ${rs(challenge.goal)}` : `${rs(challenge.goal)} in ${challenge.days} days`}</span>
              {box && <span className="meter" aria-hidden="true"><i style={{ width: `${total / challenge.goal * 100}%` }} /></span>}
              <span className="soft">{status(challenge, box, today)}</span>
            </span>
          </button>
        );
      })}
      <p className="soft">{isApple && !installed ? 'On iPhone, put it on your phone before you start.' : 'Your record stays on this phone.'}</p>
      <div className="links">
        {!installed && <button className="quietlink" onClick={() => { if (install) void install(); else onInstallHelp(); }}>Put It on Your Phone</button>}
        <button className="quietlink" onClick={onImport}>Import a Backup</button>
      </div>
    </div>
  );
}
