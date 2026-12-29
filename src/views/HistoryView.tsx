import { Progress } from '../components/Progress';
import { Stamp } from '../components/Stamp';
import { rs, type Box } from '../lib/box';
import type { Challenge } from '../lib/challenges';
import { dayNo, nice, timeName } from '../lib/dates';

interface Props { challenge: Challenge; box: Box; today: string; onRestart: () => void }

export function HistoryView({ challenge, box, today, onRestart }: Props) {
  const { saves } = box;
  return (
    <div className="wrap">
      <Progress challenge={challenge} saves={saves} />
      <div className="row head">
        <h2>What Coinda ate</h2>
        {saves.length > 0 && <button className="quietlink" onClick={onRestart}>Start Again</button>}
      </div>
      {saves.length > 0 ? (
        <ul className="list">
          {[...saves].reverse().map((s) => (
            <li key={s.i}>
              <Stamp challenge={challenge} save={s} />
              <div>
                <div className="strong">{`${s.date === today ? 'Today, day' : 'Day'} ${dayNo(box.start, s.date)}`}</div>
                <div className="soft">{nice(s.date) + (s.h === undefined ? '' : `, ${timeName(s.h)}`)}</div>
              </div>
              <b>{rs(challenge.values[s.i])}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">Nothing yet. Fill your first square and it shows up here.</p>
      )}
    </div>
  );
}
