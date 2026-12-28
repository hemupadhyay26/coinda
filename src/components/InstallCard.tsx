import { isApple, useInstall } from '../lib/install';

export function InstallCard() {
  const { installed, install } = useInstall();
  if (installed) return null;
  return (
    <div className="section">
      <h2>Put it on your phone</h2>
      {install ? (
        <>
          <p className="soft">Opens like an app and works without internet.</p>
          <button className="btn quiet px" onClick={() => void install()}>Install App</button>
        </>
      ) : (
        <p className="soft">
          {isApple
            ? 'Tap Share, then Add to Home Screen. Do this before you start: the installed app keeps its own record, separate from Safari.'
            : 'Open your browser menu and choose Install app or Add to Home screen.'}
        </p>
      )}
    </div>
  );
}
