import { Progress } from '../components/Progress';
import { Stamp } from '../components/Stamp';
import { VALUES, rs, type Box, type PastBox } from '../lib/box';
import { dayNo, longDate, nice, timeName } from '../lib/dates';

interface Props { box: Box; past: PastBox[]; today: string; onRestart: () => void }

export function HistoryView({ box, past, today, onRestart }: Props) {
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
      {past.length > 0 && (
        <>
          <h2>Earlier boxes</h2>
          <ul className="list">
            {past.map((p, k) => (
              <li key={past.length - k}>
                <div>
                  {p.n !== undefined && <div className="strong">{p.n === 100 ? 'All 100 squares filled' : `${p.n} of 100 squares`}</div>}
                  <div className="soft">{`${longDate(p.start)} to ${longDate(p.end)}`}</div>
                </div>
                <b>{rs(p.total)}</b>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
