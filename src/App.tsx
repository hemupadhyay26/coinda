import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import { Icon } from './components/Art';
import { Scene } from './components/Scene';
import { Sheet, type SheetContent } from './components/Sheet';
import { Sprites } from './components/Sprites';
import { Tabs, type Tab } from './components/Tabs';
import { Toast, type ToastMessage } from './components/Toast';
import { noteOf, rs, type Box, type Save } from './lib/box';
import { CHALLENGES, isFull, piecesOf, totalOf, type Boxes, type ChallengeId } from './lib/challenges';
import { chime } from './lib/chime';
import { dateOfDay, dayNo, nice, today, ymd } from './lib/dates';
import { giveBackup, givePicture, giveReminder } from './lib/files';
import { isApple } from './lib/install';
import { IDS, KEYS, load, parseBackup, save } from './lib/storage';
import { useNow } from './lib/useNow';
import { BoxView } from './views/BoxView';
import { FinishView } from './views/FinishView';
import { HistoryView } from './views/HistoryView';
import { MenuView } from './views/MenuView';
import { SettingsView } from './views/SettingsView';
import { Welcome } from './views/Welcome';
import { YearView } from './views/YearView';

const ARROW = 'M0 3h4v1H0zM2 1h1v1h1v1h1v1h-1v1h-1v1h-1V5h1V4h1V3h-1V2H2z';
const SQUARES = 'M1 1h4v4H1zM7 1h4v4H7zM1 7h4v4H1zM7 7h4v4H7z';
const TOAST_TIME = 7000;

const focusSquare = (i: number) => document.querySelector<HTMLElement>(`[data-i="${i}"]`)?.focus({ preventScroll: true });

/** The open challenge is kept in the browser's history, so the phone's Back button returns to the menu. */
const openNow = (): ChallengeId | null => {
  const id = (history.state as { challenge?: ChallengeId } | null)?.challenge;
  return id && id in CHALLENGES ? id : null;
};

export function App() {
  const [{ boxes, broken }, setRecord] = useState(load);
  const [open, setOpen] = useState(openNow);
  const [tab, setTab] = useState<Tab>('box');
  const [filter, setFilter] = useState(0);
  const [sheet, setSheet] = useState<SheetContent | null>(null);
  const [message, setMessage] = useState<ToastMessage | null>(null);
  const [fed, setFed] = useState(0); // amount just put in, while Coinda celebrates it
  const { now, refresh } = useNow();
  const picker = useRef<HTMLInputElement>(null);
  const challenge = open && CHALLENGES[open];
  const box = open && boxes[open];
  const finished = challenge !== null && tab === 'box' && isFull(challenge, box);

  const hideToast = useCallback(() => { setMessage(null); setFed(0); }, []);
  const toast = (text: string, undo?: () => void) => setMessage((last) => ({ id: (last?.id ?? 0) + 1, text, undo }));
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(hideToast, TOAST_TIME);
    return () => clearTimeout(timer);
  }, [message, hideToast]);

  // The menu and the start pages fit in one view, which needs its own layout.
  useLayoutEffect(() => { document.body.classList.toggle('start', !box); }, [box]);
  // The finish page is one big picture, with its own sky.
  useLayoutEffect(() => {
    document.body.classList.toggle('done', finished);
    if (finished) scrollTo(0, 0);
  }, [finished]);

  // Stay in step with other open tabs.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== null && !Object.values(KEYS).includes(e.key)) return;
      setRecord(load());
      setSheet(null);
    };
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const onBack = () => {
      setOpen(openNow());
      setTab('box');
      setSheet(null);
      hideToast();
      scrollTo(0, 0);
    };
    addEventListener('popstate', onBack);
    return () => removeEventListener('popstate', onBack);
  }, [hideToast]);

  function openChallenge(id: ChallengeId) {
    history.pushState({ challenge: id }, '');
    setOpen(id);
    setTab('box');
    hideToast();
    scrollTo(0, 0);
  }

  /** Returns false, and changes nothing, if the phone refuses to save. */
  function commit(next: Partial<Boxes>): boolean {
    if (!save(next)) {
      toast('Could not save on this phone. Check its storage, or leave private browsing.');
      return false;
    }
    setRecord({ boxes: { ...boxes, ...next }, broken: false });
    refresh();
    return true;
  }

  function goTo(next: Tab) {
    setTab(next);
    hideToast();
    scrollTo(0, 0);
  }

  // ---------- Squares ----------
  function takeOut(i: number, from: Box) {
    if (!open || !commit({ [open]: { ...from, saves: from.saves.filter((s) => s.i !== i) } })) return;
    hideToast();
    focusSquare(i);
  }

  function putIn(i: number) {
    if (!challenge || !box || box.saves.some((s) => s.i === i)) return;
    const added: Save = { i, date: today(), h: new Date().getHours() };
    const next: Box = { ...box, saves: [...box.saves, added] };
    if (!commit({ [challenge.id]: next })) return;
    void chime();
    navigator.storage?.persist?.().catch(() => {});
    if (isFull(challenge, next)) return; // the finish page has its own undo
    const value = challenge.values[i];
    setFed(value);
    toast(`${rs(value)} is in the box`, () => takeOut(i, next));
  }

  function openSquare(i: number) {
    if (!challenge || !box) return;
    hideToast();
    const value = challenge.values[i];
    const saved = box.saves.find((s) => s.i === i);
    const year = challenge.id === 'year';
    if (saved) {
      setSheet({
        title: `${rs(value)} is already in`,
        body: <p>{`You saved this on day ${dayNo(box.start, saved.date)}, ${nice(saved.date)}. Ticked it by mistake? Take it out.`}</p>,
        yes: 'Take It Out', onYes: () => takeOut(i, box), no: 'Keep It', careful: true,
      });
      return;
    }
    const day = dayNo(box.start, today());
    if (year && i + 1 > day) return toast(`${rs(value)} is for day ${i + 1}, ${nice(dateOfDay(box.start, i + 1))}`);
    const pieces = year ? piecesOf(value) : Array<number>(value / noteOf(value)).fill(noteOf(value));
    const after = `Your box will have ${rs(totalOf(challenge, box.saves) + value)}.`;
    const about = year
      ? `This is for day ${i + 1}, ${i + 1 === day ? 'today' : nice(dateOfDay(box.start, i + 1))}.`
      : `That is ${pieces.length} ${pieces.length > 1 ? 'notes' : 'note'} of ${rs(pieces[0])}.`;
    setSheet({
      title: `Put ${rs(value)} in the box?`,
      body: (
        <>
          <div className="notes" aria-hidden="true">{pieces.map((piece, k) => <div key={k} className={`px n${piece >= 500 ? 500 : piece >= 200 ? 200 : 100}`}>{rs(piece)}</div>)}</div>
          <p>{`${about} ${after}`}</p>
        </>
      ),
      yes: 'Yes, I Put It In', onYes: () => putIn(i), no: 'Not Now',
    });
  }

  // ---------- Starting and restarting ----------
  function startBox() {
    if (!open) return;
    const before = box;
    if (!commit({ [open]: { start: today(), saves: [] } })) return;
    setFilter(0);
    goTo('box');
    if (before?.saves.length) toast('New box started', () => { if (commit({ [open]: before })) hideToast(); });
  }

  function askRestart() {
    if (!challenge || !box) return;
    hideToast();
    setSheet({
      title: 'Start again from zero?',
      body: (
        <>
          <div className="change">
            <div className="px n200">{`Now, day ${dayNo(box.start, today())}`}<b>{rs(totalOf(challenge, box.saves))}</b></div>
            <Icon d={ARROW} width="24" height="28" viewBox="0 0 6 7" />
            <div className="px">After, day 1<b>{rs(0)}</b></div>
          </div>
          <p>This clears your squares and History. Your real cash stays where it is.</p>
        </>
      ),
      yes: 'Yes, Start Again', onYes: startBox, no: 'Keep Going', careful: true,
    });
  }

  // ---------- Backup, reminder and install help ----------
  const importBackup = () => picker.current?.click();

  async function readBackup(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const text = file && await file.text().catch(() => '');
    if (picker.current) picker.current.value = '';
    if (text === undefined) return;
    const backup = parseBackup(text);
    if (!backup) return toast('That file is not a savings box backup.');
    const restore = () => {
      if (!commit(backup)) return;
      setTab('box');
      toast('Backup restored');
    };
    if (!IDS.some((id) => backup[id] !== undefined && boxes[id])) return restore();
    const inside = IDS.flatMap((id) => {
      const found = backup[id];
      return found ? [`${rs(totalOf(CHALLENGES[id], found.saves))} in ${CHALLENGES[id].name}`] : [];
    }).join(' and ') || 'no open box';
    setSheet({
      title: 'Replace what is here?',
      body: <p>{`The backup has ${inside}. It will replace ${backup.year === undefined ? `your ${CHALLENGES.lakh.name} box` : 'both boxes'} on this phone.`}</p>,
      yes: 'Yes, Use the Backup', onYes: restore, no: 'Keep This One', careful: true,
    });
  }

  async function exportBackup() {
    if (await giveBackup(boxes)) toast('Backup file made. Keep it somewhere safe.');
  }

  async function sharePicture(picture: Blob | null, share: boolean) {
    if (!picture) return toast('Could not make the picture. Take a screenshot instead.');
    if (await givePicture(picture, share) === 'saved') toast('Picture saved. Look in your downloads.');
  }

  async function addReminder(time: string) {
    if (!/^\d{2}:\d{2}$/.test(time)) return toast('Choose a time first');
    if (await giveReminder(time, box?.start ?? null, challenge?.days)) toast('Open the file to add it to your calendar.');
  }

  const installHelp = () => setSheet({
    title: 'Put it on your phone',
    body: (
      <>
        <p>{isApple ? 'Tap Share, then Add to Home Screen.' : 'Open your browser menu and choose Install app or Add to Home screen.'}</p>
        <p>{isApple ? 'Do this before you start: the installed app keeps its own record, separate from Safari.' : 'It opens like an app and works without internet.'}</p>
      </>
    ),
    yes: 'Got It', no: null,
  });

  function view() {
    const day = ymd(now);
    if (!challenge) return <MenuView boxes={boxes} today={day} broken={broken} onOpen={openChallenge} onImport={importBackup} onInstallHelp={installHelp} />;
    if (!box) return <Welcome challenge={challenge} onStart={startBox} />;
    if (tab === 'history') return <HistoryView challenge={challenge} box={box} today={day} onRestart={askRestart} />;
    if (tab === 'settings') return <SettingsView days={challenge.days} onReminder={(time) => void addReminder(time)} onExport={() => void exportBackup()} onImport={importBackup} />;
    if (finished) {
      return (
        <FinishView challenge={challenge} box={box} onPicture={(picture, share) => void sharePicture(picture, share)} onStart={askRestart}
          onUndoLast={() => { const last = box.saves.at(-1); if (last) takeOut(last.i, box); }} />
      );
    }
    if (challenge.id === 'year') return <YearView box={box} today={day} onSquare={openSquare} />;
    return <BoxView box={box} today={day} filter={filter} onFilter={setFilter} onSquare={openSquare} />;
  }

  return (
    <>
      <Sprites />
      <div id="app">
        {challenge && <button id="menu" className="px edge" aria-label="Menu" onClick={() => history.back()}><Icon d={SQUARES} width="24" height="24" viewBox="0 0 12 12" /></button>}
        <Scene challenge={challenge} box={box} now={now} fed={fed} />
        <main id="view">{view()}</main>
      </div>
      {box && <Tabs current={tab} onChange={goTo} />}
      <Toast message={message} time={TOAST_TIME} />
      <Sheet content={sheet} onClose={() => setSheet(null)} />
      <input ref={picker} type="file" accept=".json,application/json" hidden aria-label="Backup file" onChange={(e) => void readBackup(e)} />
    </>
  );
}
