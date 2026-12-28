import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import { Icon } from './components/Art';
import { Scene } from './components/Scene';
import { Sheet, type SheetContent } from './components/Sheet';
import { Sprites } from './components/Sprites';
import { Tabs, type Tab } from './components/Tabs';
import { Toast, type ToastMessage } from './components/Toast';
import { VALUES, noteOf, rs, sum, type Data, type Save } from './lib/box';
import { chime } from './lib/chime';
import { dayNo, nice, today, ymd } from './lib/dates';
import { giveBackup, givePicture, giveReminder } from './lib/files';
import { isApple } from './lib/install';
import { KEY, load, parse, save } from './lib/storage';
import { useNow } from './lib/useNow';
import { BoxView } from './views/BoxView';
import { FinishView } from './views/FinishView';
import { HistoryView } from './views/HistoryView';
import { SettingsView } from './views/SettingsView';
import { Welcome } from './views/Welcome';

const ARROW = 'M0 3h4v1H0zM2 1h1v1h1v1h1v1h-1v1h-1v1h-1V5h1V4h1V3h-1V2H2z';
const TOAST_TIME = 7000;

const focusSquare = (i: number) => document.querySelector<HTMLElement>(`[data-i="${i}"]`)?.focus({ preventScroll: true });

export function App() {
  const [{ data, broken }, setRecord] = useState(load);
  const [tab, setTab] = useState<Tab>('box');
  const [filter, setFilter] = useState(0);
  const [sheet, setSheet] = useState<SheetContent | null>(null);
  const [message, setMessage] = useState<ToastMessage | null>(null);
  const [fed, setFed] = useState(0); // amount just put in, while Coinda celebrates it
  const { now, refresh } = useNow();
  const picker = useRef<HTMLInputElement>(null);
  const { box } = data;
  const finished = tab === 'box' && box?.saves.length === 100;

  const hideToast = useCallback(() => { setMessage(null); setFed(0); }, []);
  const toast = (text: string, undo?: () => void) => setMessage((last) => ({ id: (last?.id ?? 0) + 1, text, undo }));
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(hideToast, TOAST_TIME);
    return () => clearTimeout(timer);
  }, [message, hideToast]);

  // The start page fits in one view, which needs its own layout.
  useLayoutEffect(() => { document.body.classList.toggle('start', !box); }, [box]);
  // The finish page is one big picture, with its own sky.
  useLayoutEffect(() => {
    document.body.classList.toggle('done', finished);
    if (finished) scrollTo(0, 0);
  }, [finished]);

  // Stay in step with other open tabs.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY && e.key !== null) return;
      setRecord(load());
      setSheet(null);
    };
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);

  /** Returns false, and changes nothing, if the phone refuses to save. */
  function commit(next: Data): boolean {
    if (!save(next)) {
      toast('Could not save on this phone. Check its storage, or leave private browsing.');
      return false;
    }
    setRecord({ data: next, broken: false });
    refresh();
    return true;
  }

  function goTo(next: Tab) {
    setTab(next);
    hideToast();
    scrollTo(0, 0);
  }

  // ---------- Squares ----------
  function takeOut(i: number, from: Data) {
    if (!from.box || !commit({ ...from, box: { ...from.box, saves: from.box.saves.filter((s) => s.i !== i) } })) return;
    hideToast();
    focusSquare(i);
  }

  function putIn(i: number) {
    if (!box || box.saves.some((s) => s.i === i)) return;
    const added: Save = { i, date: today(), h: new Date().getHours() };
    const next: Data = { ...data, box: { ...box, saves: [...box.saves, added] } };
    if (!commit(next)) return;
    void chime();
    navigator.storage?.persist?.().catch(() => {});
    if (next.box?.saves.length === 100) return; // the finish page has its own undo
    setFed(VALUES[i]);
    toast(`${rs(VALUES[i])} is in the box`, () => takeOut(i, next));
  }

  function openSquare(i: number) {
    if (!box) return;
    hideToast();
    const value = VALUES[i];
    const saved = box.saves.find((s) => s.i === i);
    if (saved) {
      setSheet({
        title: `${rs(value)} is already in`,
        body: <p>{`You saved this on day ${dayNo(box.start, saved.date)}, ${nice(saved.date)}. Ticked it by mistake? Take it out.`}</p>,
        yes: 'Take It Out', onYes: () => takeOut(i, data), no: 'Keep It', careful: true,
      });
      return;
    }
    const note = noteOf(value);
    const count = value / note;
    setSheet({
      title: `Put ${rs(value)} in the box?`,
      body: (
        <>
          <div className="notes" aria-hidden="true">{Array.from({ length: count }, (_, k) => <div key={k} className={`px n${note}`}>{rs(note)}</div>)}</div>
          <p>{`That is ${count} ${count > 1 ? 'notes' : 'note'} of ${rs(note)}. Your box will have ${rs(sum(box.saves) + value)}.`}</p>
        </>
      ),
      yes: 'Yes, I Put It In', onYes: () => putIn(i), no: 'Not Now',
    });
  }

  // ---------- Starting and restarting ----------
  function startBox() {
    const before = data;
    if (!commit({ v: 1, box: { start: today(), saves: [] }, past: [] })) return;
    setFilter(0);
    goTo('box');
    if (before.box?.saves.length) toast('New box started', () => { if (commit(before)) hideToast(); });
  }

  function askRestart() {
    if (!box) return;
    hideToast();
    setSheet({
      title: 'Start again from zero?',
      body: (
        <>
          <div className="change">
            <div className="px n200">{`Now, day ${dayNo(box.start, today())}`}<b>{rs(sum(box.saves))}</b></div>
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
    const backup = parse(text);
    if (!backup) return toast('That file is not a savings box backup.');
    const restore = () => {
      if (!commit(backup)) return;
      setTab('box');
      toast('Backup restored');
    };
    if (!box) return restore();
    const inside = backup.box ? `${rs(sum(backup.box.saves))} in ${backup.box.saves.length} squares` : 'no open box';
    setSheet({
      title: 'Replace what is here?',
      body: <p>{`The backup has ${inside}. It will replace the record on this phone.`}</p>,
      yes: 'Yes, Use the Backup', onYes: restore, no: 'Keep This One', careful: true,
    });
  }

  async function exportBackup() {
    if (await giveBackup(data)) toast('Backup file made. Keep it somewhere safe.');
  }

  async function sharePicture(picture: Blob | null, share: boolean) {
    if (!picture) return toast('Could not make the picture. Take a screenshot instead.');
    if (await givePicture(picture, share) === 'saved') toast('Picture saved. Look in your downloads.');
  }

  async function addReminder(time: string) {
    if (!/^\d{2}:\d{2}$/.test(time)) return toast('Choose a time first');
    if (await giveReminder(time, box?.start ?? null)) toast('Open the file to add it to your calendar.');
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
    if (!box) return <Welcome broken={broken} onStart={startBox} onImport={importBackup} onInstallHelp={installHelp} />;
    const day = ymd(now);
    if (tab === 'history') return <HistoryView box={box} today={day} onRestart={askRestart} />;
    if (tab === 'settings') return <SettingsView onReminder={(time) => void addReminder(time)} onExport={() => void exportBackup()} onImport={importBackup} />;
    if (finished) {
      return (
        <FinishView box={box} onPicture={(picture, share) => void sharePicture(picture, share)} onStart={askRestart}
          onUndoLast={() => { const last = box.saves.at(-1); if (last) takeOut(last.i, data); }} />
      );
    }
    return <BoxView box={box} today={day} filter={filter} onFilter={setFilter} onSquare={openSquare} />;
  }

  return (
    <>
      <Sprites />
      <div id="app">
        <Scene box={box} now={now} fed={fed} />
        <main id="view">{view()}</main>
      </div>
      {box && <Tabs current={tab} onChange={goTo} />}
      <Toast message={message} time={TOAST_TIME} />
      <Sheet content={sheet} onClose={() => setSheet(null)} />
      <input ref={picker} type="file" accept=".json,application/json" hidden aria-label="Backup file" onChange={(e) => void readBackup(e)} />
    </>
  );
}
