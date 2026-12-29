import { useLayoutEffect, useRef } from 'react';
import { ART } from '../art';
import { rs, type Box } from '../lib/box';
import { isFull, totalOf, type Challenge } from '../lib/challenges';
import { dayNo, timeName, ymd } from '../lib/dates';
import { useDark } from '../lib/useDark';
import { Art } from './Art';
import { Rupee } from './Rupee';

interface Props {
  /** The open challenge, or null on the menu. */
  challenge: Challenge | null;
  box: Box | null;
  now: Date;
  /** The amount just put in, while Coinda celebrates it. */
  fed: number;
}

/** The sky, the panda in its box, and the total. */
export function Scene({ challenge, box, now, fed }: Props) {
  const top = useRef<HTMLElement>(null);
  const dark = useDark();
  const time = timeName(now.getHours());
  const total = challenge && box ? totalOf(challenge, box.saves) : 0;
  const goal = challenge?.goal ?? 1;
  const days = challenge?.days ?? 0;
  const full = challenge !== null && isFull(challenge, box);
  const day = box ? dayNo(box.start, ymd(now)) : 0;

  // The sky follows the clock. Everything else follows the phone's light or dark setting.
  useLayoutEffect(() => {
    document.documentElement.dataset.time = dark ? 'night' : time === 'night' ? 'evening' : time;
    const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
    if (meta && top.current) meta.content = getComputedStyle(top.current).getPropertyValue('--sky').trim();
  }, [time, dark]);

  const say = !challenge ? 'Pick one!' : full ? 'We did it!' : fed ? `Yum! +${rs(fed)}` : !total ? 'Feed me!' : `${rs(goal - total)} to go`;
  // On the menu Coinda looks out of the box.
  const rise = challenge ? Math.round(8 * Math.pow(1 - total / goal, 1.6) - 3) * 6 : -12;
  return (
    <header id="top" ref={top} data-time={time} className={full || fed > 0 ? 'party' : undefined}>
      <Art art={ART.scene} width="907" height="390" viewBox="-42 0 200 86" className="land" aria-hidden="true" />
      <div className="front" />
      <div className="words">
        <div id="day">{!box ? '' : challenge?.id === 'year' ? `${box.saves.length} of ${days} done` : day > days ? `Day ${day}` : `Day ${day} of ${days}`}</div>
        {box
          ? <h1 id="total" aria-label={rs(total)}><Rupee />{rs(total).slice(1)}</h1>
          : <h1 id="total" className="name">Coinda</h1>}
      </div>
      <div className="buddy">
        <Art art={ART.panda} width="192" height="192" viewBox="0 0 32 32" id="panda" aria-hidden="true" style={{ transform: `translateY(${rise}px)` }} />
        <Art art={ART.box} width="192" height="192" viewBox="0 0 32 32" role="img" aria-label="Coinda the panda in your savings box" />
      </div>
      <div id="say" className="px edge">{say}</div>
      <Art art={ART.party} width="300" height="150" viewBox="0 0 50 25" id="coins" aria-hidden="true" />
    </header>
  );
}
