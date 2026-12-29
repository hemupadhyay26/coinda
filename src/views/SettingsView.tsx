import { useState } from 'react';
import { InstallCard } from '../components/InstallCard';

interface Props { days: number; onReminder: (time: string) => void; onExport: () => void; onImport: () => void }

export function SettingsView({ days, onReminder, onExport, onImport }: Props) {
  const [time, setTime] = useState('20:00');
  return (
    <div className="wrap">
      <InstallCard />
      <div className="section">
        <h2>Daily reminder</h2>
        <label className="soft" htmlFor="time">Adds a daily reminder to your phone’s calendar, until day {days}.</label>
        <input className="px" type="time" id="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <button className="btn quiet px" onClick={() => onReminder(time)}>Add to Calendar</button>
      </div>
      <div className="section">
        <h2>Backup</h2>
        <p className="soft">This covers both challenges. Your record is only on this phone. If the phone is lost or its browser data is cleared, only a backup can bring it back.</p>
        <button className="btn main px" onClick={onExport}>Export Backup</button>
        <button className="btn quiet px" onClick={onImport}>Import Backup</button>
      </div>
    </div>
  );
}
