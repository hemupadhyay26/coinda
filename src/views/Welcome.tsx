import { isApple, useInstall } from '../lib/install';

interface Props { broken: boolean; onStart: () => void; onImport: () => void; onInstallHelp: () => void }

export function Welcome({ broken, onStart, onImport, onInstallHelp }: Props) {
  const { installed, install } = useInstall();
  return (
    <div className="wrap">
      <div className="hero">
        <h2>Save one lakh in a hundred days</h2>
        <p>Put cash in your box at home, then tick a square here. 100 squares make ₹1,00,000.</p>
        {broken && <p role="alert">Your saved record could not be read. Import a backup if you have one.</p>}
        <button className="btn main px" onClick={onStart}>Start My Box</button>
        <p className="soft">{isApple && !installed ? 'On iPhone, put it on your phone before you start.' : 'Your record stays on this phone.'}</p>
        <div className="links">
          {!installed && <button className="quietlink" onClick={() => { if (install) void install(); else onInstallHelp(); }}>Put It on Your Phone</button>}
          <button className="quietlink" onClick={onImport}>Import a Backup</button>
        </div>
      </div>
    </div>
  );
}
