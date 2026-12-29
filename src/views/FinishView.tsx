import { useEffect, useRef } from 'react';
import { rs, type Box } from '../lib/box';
import { CARD, cardFile, cardFonts, cardTime, drawCard } from '../lib/card';
import type { Challenge } from '../lib/challenges';
import { dayNo } from '../lib/dates';

interface Props {
  challenge: Challenge;
  box: Box;
  /** Shares the picture, or only saves it on the phone. */
  onPicture: (picture: Blob | null, share: boolean) => void;
  onStart: () => void;
  onUndoLast: () => void;
}

const BITS = Array.from({ length: 18 }, (_, i) => ({ left: `${(i * 37) % 100}%`, animationDelay: `${((i * 7) % 18) / 12}s` }));

/** All squares are filled: a picture to keep and to show to others. */
export function FinishView({ challenge, box, onPicture, onStart, onUndoLast }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const days = dayNo(box.start, box.saves[box.saves.length - 1].date);

  useEffect(() => {
    let here = true;
    const draw = () => { if (here && canvas.current) drawCard(canvas.current, challenge, box); };
    draw();
    void cardFonts().then(draw);
    return () => { here = false; };
  }, [challenge, box]);

  const give = async (share: boolean) => { if (canvas.current) onPicture(await cardFile(canvas.current), share); };
  return (
    <div className="finish">
      <h2 className="unseen">Your box is full!</h2>
      <canvas ref={canvas} {...CARD} role="img" data-time={cardTime(box)} aria-label={`My box is full! ${rs(challenge.goal)} saved in ${days} ${days > 1 ? 'days' : 'day'}, with one little sky for each saving.`} />
      <div className="confetti" aria-hidden="true">{BITS.map((style, i) => <i key={i} style={style} />)}</div>
      <div className="pair">
        <button className="btn main px" onClick={() => void give(true)}>Share</button>
        <button className="btn quiet px" onClick={() => void give(false)}>Save Picture</button>
      </div>
      <div className="links">
        <button className="quietlink" onClick={onStart}>Start New Box</button>
        <button className="quietlink" onClick={onUndoLast}>Undo Last Square</button>
      </div>
    </div>
  );
}
