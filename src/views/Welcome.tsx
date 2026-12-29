import type { Challenge } from '../lib/challenges';

/** The start page of a challenge. */
export function Welcome({ challenge, onStart }: { challenge: Challenge; onStart: () => void }) {
  return (
    <div className="wrap">
      <div className="hero">
        <h2>{challenge.title}</h2>
        <p>{challenge.how}</p>
        <button className="btn main px" onClick={onStart}>Start My Box</button>
      </div>
    </div>
  );
}
