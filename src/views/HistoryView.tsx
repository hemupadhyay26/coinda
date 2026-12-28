import { Progress } from '../components/Progress';
import { Stamp } from '../components/Stamp';
import { VALUES, rs, type Box } from '../lib/box';
import { dayNo, nice, timeName } from '../lib/dates';

interface Props { box: Box; today: string; onRestart: () => void }

export function HistoryView({ box, today, onRestart }: Props) {
  const { saves } = box;
  return (
    <div className="wrap">
      <Progress saves={saves} />
      <div className="row head">
        <h2>What Coinda ate</h2>
        {saves.length > 0 && <button className="quietlink" onClick={onRestart}>Start Again</button>}
      </div>
      {saves.length > 0 ? (
        <ul className="list">
          {[...saves].reverse().map((s) => (
            <li key={s.i}>
              <Stamp save={s} />
              <div>
                <div className="strong">{`${s.date === today ? 'Today, day' : 'Day'} ${dayNo(box.start, s.date)}`}</div>
                <div className="soft">{nice(s.date) + (s.h === undefined ? '' : `, ${timeName(s.h)}`)}</div>
              </div>
              <b>{rs(VALUES[s.i])}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">Nothing yet. Fill your first square and it shows up here.</p>
      )}
    </div>
  );
}
