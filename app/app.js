'use strict';
{
  // ---------- The box: 100 squares that add up to exactly 1,00,000 ----------
  // Never change MIX or the order below once people use the app: saved boxes
  // remember squares by their position.
  const MIX = [[100, 10], [200, 10], [500, 20], [1000, 20], [1500, 26], [2000, 14]];
  const SORTED = MIX.flatMap(([v, n]) => Array(n).fill(v));
  const VALUES = SORTED.map((_, i) => SORTED[(i * 37) % 100]);
  const GOAL = VALUES.reduce((a, b) => a + b, 0);

  // ---------- Saving on this phone ----------
  // data = { v: 1, box: { start: 'YYYY-MM-DD', saves: [{ i, date, h }] } | null, past: [{ start, end, total, n }] }
  // h (hour saved, 0 to 23) and n (squares filled) are missing in records from before the new look.
  const KEY = 'coinda.v1';
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  const isDate = (d) => typeof d === 'string' && DATE.test(d) && !isNaN(new Date(d + 'T00:00'));
  const whole = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  function clean(d) {
    if (!d || d.v !== 1 || !Array.isArray(d.past)) return null;
    let box = null;
    if (d.box) {
      if (!isDate(d.box.start) || !Array.isArray(d.box.saves)) return null;
      const seen = new Set();
      for (const s of d.box.saves) {
        if (!s || !Number.isInteger(s.i) || s.i < 0 || s.i > 99 || seen.has(s.i) || !isDate(s.date)) return null;
        seen.add(s.i);
      }
      box = { start: d.box.start, saves: d.box.saves.map(({ i, date, h }) => (whole(h, 0, 23) ? { i, date, h } : { i, date })) };
    }
    if (!d.past.every((p) => p && isDate(p.start) && isDate(p.end) && Number.isFinite(p.total))) return null;
    return { v: 1, box, past: d.past.map(({ start, end, total, n }) => (whole(n, 1, 100) ? { start, end, total, n } : { start, end, total })) };
  }
  let broken = false;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { v: 1, box: null, past: [] };
      const d = clean(JSON.parse(raw));
      if (d) return d;
      localStorage.setItem(KEY + '.damaged', raw);
    } catch { /* fall through */ }
    broken = true;
    return { v: 1, box: null, past: [] };
  }
  let data = load();
  // Returns false, and changes nothing, if the phone refuses to save.
  function commit(next) {
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {
      toast('Could not save on this phone. Check its storage, or leave private browsing.');
      return false;
    }
    data = next;
    return true;
  }

  // ---------- Small helpers ----------
  const $ = (id) => document.getElementById(id);
  const rs = (n) => '₹' + n.toLocaleString('en-IN');
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const dayNo = (start, date) => {
    const n = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
    return Math.max(1, Math.round((n(date) - n(start)) / 864e5) + 1);
  };
  const nice = (s) => new Date(s + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const longDate = (s) => new Date(s + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeName = (hr) => hr < 5 || hr >= 20 ? 'night' : hr < 7 ? 'dawn' : hr < 11 ? 'morning' : hr < 15 ? 'midday' : hr < 18 ? 'afternoon' : 'evening';
  const sum = (saves) => saves.reduce((t, s) => t + VALUES[s.i], 0);
  const noteOf = (v) => Math.min(v, 500);
  // h('button.btn', { onclick }, 'text', child) builds an element; text is never treated as HTML.
  function h(sel, props, ...kids) {
    const [tag, ...cls] = sel.split('.');
    const e = document.createElement(tag);
    e.className = cls.join(' ');
    for (const [k, v] of Object.entries(props || {})) {
      if (k in e) e[k] = v; else if (v != null) e.setAttribute(k, v);
    }
    e.append(...kids.flat().filter((k) => k != null));
    return e;
  }
  function svg(markup, w, ht, view, props = '') {
    const t = document.createElement('template');
    t.innerHTML = `<svg width="${w}" height="${ht}" viewBox="${view}" shape-rendering="crispEdges" ${props || 'aria-hidden="true"'}>${markup}</svg>`;
    return t.content.firstChild;
  }
  // The face and coin appear many times, so they are drawn once and reused.
  document.body.append(svg(`<symbol id="face" viewBox="0 0 12 9">${ART.face}</symbol><symbol id="coin" viewBox="0 0 14 3">${ART.coin}</symbol><symbol id="cointop" viewBox="0 0 14 4">${ART.cointop}</symbol>`, 0, 0, '0 0 1 1', 'aria-hidden="true" style="position:absolute"'));
  const face = () => svg('<use href="#face"/>', 48, 36, '0 0 12 9');
  // The sky when it was saved, and a tower with one coin for each note.
  function stamp(s) {
    const v = VALUES[s.i], n = Math.ceil(v / 500), lean = (k) => (k % 2 ? 'class="lean" ' : '') + 'aria-hidden="true"';
    return h('div.stamp.px.edge', { 'data-time': timeName(s.h ?? 12), 'aria-hidden': 'true' }, h(`div.pile.c${noteOf(v)}`, null,
      Array.from({ length: n }, (_, k) => svg('<use href="#coin"/>', 28, 6, '0 0 14 3', lean(k))), svg('<use href="#cointop"/>', 28, 8, '0 0 14 4', lean(n - 1))));
  }

  // ---------- Installing as an app ----------
  let installEvent = null;
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; render(); });
  addEventListener('appinstalled', () => { installEvent = null; render(); });
  function installCard() {
    if (installed()) return null;
    if (installEvent) {
      return h('div.section', null, h('h2', null, 'Put it on your phone'), h('p.soft', null, 'Opens like an app and works without internet.'),
        h('button.btn.quiet.px', { onclick: async () => { const e = installEvent; installEvent = null; await e.prompt(); render(); } }, 'Install App'));
    }
    return h('div.section', null, h('h2', null, 'Put it on your phone'), h('p.soft', null, isApple
      ? 'Tap Share, then Add to Home Screen. Do this before you start: the installed app keeps its own record, separate from Safari.'
      : 'Open your browser menu and choose Install app or Add to Home screen.'));
  }

  // The same help from the start page, which has no room for the card.
  async function installHelp() {
    if (installEvent) { const e = installEvent; installEvent = null; await e.prompt(); return render(); }
    sheet('Put it on your phone', [h('p', null, isApple ? 'Tap Share, then Add to Home Screen.' : 'Open your browser menu and choose Install app or Add to Home screen.'),
      h('p', null, isApple ? 'Do this before you start: the installed app keeps its own record, separate from Safari.' : 'It opens like an app and works without internet.')], 'Got It', () => {}, { no: null });
  }

  // ---------- Files: backup and reminder ----------
  async function giveFile(name, type, text) {
    const file = new File([text], name, { type });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
    }
    const a = h('a', { href: URL.createObjectURL(file), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return true;
  }
  async function exportBackup() {
    if (await giveFile(`coinda-${today()}.json`, 'application/json', JSON.stringify(data))) toast('Backup file made. Keep it somewhere safe.');
  }
  $('file').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    let d = null;
    try { d = clean(JSON.parse(await f.text())); } catch { /* handled below */ }
    if (!d) return toast('That file is not a savings box backup.');
    const use = () => { if (commit(d)) { broken = false; tab = 'box'; render(); toast('Backup restored'); } };
    if (!data.box && !data.past.length) return use();
    sheet('Replace what is here?', [h('p', null, `The backup has ${d.box ? `${rs(sum(d.box.saves))} in ${d.box.saves.length} squares` : 'no open box'}. It will replace the record on this phone.`)], 'Yes, Use the Backup', use, { no: 'Keep This One', careful: true });
  });
  const importBackup = () => $('file').click();
  async function addReminder(time) {
    if (!/^\d{2}:\d{2}$/.test(time)) return toast('Choose a time first');
    const t = time.replace(':', '') + '00', d = new Date();
    const left = data.box ? Math.max(1, 101 - dayNo(data.box.start, today())) : 100;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Coinda//EN', 'BEGIN:VEVENT', `UID:coinda-${Date.now()}@reminder`,
      `DTSTAMP:${d.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${ymd(d).replace(/-/g, '')}T${t}`, 'DURATION:PT5M', `RRULE:FREQ=DAILY;COUNT=${left}`,
      'SUMMARY:Put money in my Coinda box', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Put money in my Coinda box', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    if (await giveFile('coinda-reminder.ics', 'text/calendar', ics)) toast('Open the file to add it to your calendar.');
  }

  // ---------- Pop-ups ----------
  let toastTimer;
  function hideToast() { clearTimeout(toastTimer); $('toast').hidden = true; if (fed) { fed = 0; drawTop(); } }
  function toast(text, undo) {
    clearTimeout(toastTimer);
    $('toast').replaceChildren(h('span', null, text), ...(undo ? [h('button', { onclick: undo }, 'Undo')] : []));
    $('toast').hidden = false;
    toastTimer = setTimeout(hideToast, 7000);
  }
  // Coinda's own pop-up: the panda looks over the top. careful = a serious face, and the safe button comes first.
  function sheet(title, body, yes, onYes, { no = 'Cancel', careful = false } = {}) {
    const d = $('sheet');
    const go = h(careful ? 'button.btn.quiet.px' : 'button.btn.main.px', { onclick: () => { d.close(); onYes(); } }, yes);
    const stay = h(careful ? 'button.btn.go.px' : 'button.btn.quiet.px', { onclick: () => d.close() }, no);
    d.replaceChildren(h('div.peek', { 'aria-hidden': 'true' }, svg(careful ? ART.serious : ART.happy, 128, 128, '0 0 32 32')),
      svg(ART.paws, 128, 20, '0 0 32 5', 'class="paws" aria-hidden="true"'),
      h(`div.pop.glass.thick${careful ? '.ask' : ''}`, null, h('h2', { id: 'sheet-title' }, title), ...body, ...(no === null ? [go] : careful ? [stay, go] : [go, stay])));
    d.setAttribute('role', careful ? 'alertdialog' : 'dialog');
    if (!d.open) d.showModal();
  }
  $('sheet').addEventListener('click', (e) => {
    const r = $('sheet').querySelector('.pop').getBoundingClientRect();
    if (e.target === $('sheet') && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) $('sheet').close();
  });

  // ---------- Actions ----------
  const setSaves = (saves) => commit({ ...data, box: { ...data.box, saves } });
  const focusCell = (i) => document.querySelector(`[data-i="${i}"]`)?.focus({ preventScroll: true });
  function putIn(i) {
    if (data.box.saves.some((s) => s.i === i)) return;
    if (!setSaves([...data.box.saves, { i, date: today(), h: new Date().getHours() }])) return;
    hideToast(); fed = VALUES[i];
    render(); focusCell(i);
    navigator.storage?.persist?.().catch(() => {});
    toast(`${rs(VALUES[i])} is in the box`, () => takeOut(i));
  }
  function takeOut(i) {
    if (!setSaves(data.box.saves.filter((s) => s.i !== i))) return;
    hideToast();
    render(); focusCell(i);
  }
  function openCell(i) {
    hideToast();
    const v = VALUES[i], s = data.box.saves.find((x) => x.i === i);
    if (s) return sheet(`${rs(v)} is already in`, [h('p', null, `You saved this on day ${dayNo(data.box.start, s.date)}, ${nice(s.date)}. Ticked it by mistake? Take it out.`)], 'Take It Out', () => takeOut(i), { no: 'Keep It', careful: true });
    const n = noteOf(v), c = v / n;
    sheet(`Put ${rs(v)} in the box?`, [
      h('div.notes', { 'aria-hidden': 'true' }, Array.from({ length: c }, () => h(`div.px.n${n}`, null, rs(n)))),
      h('p', null, `That is ${c} ${c > 1 ? 'notes' : 'note'} of ${rs(n)}. Your box will have ${rs(sum(data.box.saves) + v)}.`)
    ], 'Yes, I Put It In', () => putIn(i), { no: 'Not Now' });
  }
  function startBox() {
    const before = data, past = [...data.past], saves = data.box?.saves || [];
    if (saves.length) past.unshift({ start: data.box.start, end: saves.at(-1).date, total: sum(saves), n: saves.length });
    if (!commit({ v: 1, box: { start: today(), saves: [] }, past })) return;
    broken = false; tab = 'box'; filter = 0; hideToast(); render(); scrollTo(0, 0);
    if (saves.length) toast('New box started', () => { if (commit(before)) { hideToast(); render(); } });
  }
  function askRestart() {
    hideToast();
    const { box } = data;
    sheet('Start again from zero?', [
      h('div.change', null, h('div.px.n200', null, `Now, day ${dayNo(box.start, today())}`, h('b', null, rs(sum(box.saves)))),
        svg('<path fill="currentColor" d="M0 3h4v1H0zM2 1h1v1h1v1h1v1h-1v1h-1v1h-1V5h1V4h1V3h-1V2H2z"/>', 24, 28, '0 0 6 7'),
        h('div.px', null, 'After, day 1', h('b', null, rs(0)))),
      h('p', null, 'This box’s total is kept in History, under Earlier boxes. Your real cash stays where it is.')
    ], 'Yes, Start Again', startBox, { no: 'Keep Going', careful: true });
  }

  // ---------- The scene: sky, panda and total ----------
  let fed = 0; // amount just put in, while Coinda celebrates it
  const top = $('top');
  top.append(svg(ART.scene, 907, 390, '-42 0 200 86', 'class="land" aria-hidden="true"'), h('div.front'),
    h('div.words', null, h('div', { id: 'day' }), h('h1', { id: 'total' })),
    h('div.buddy', null, svg(ART.panda, 192, 192, '0 0 32 32', 'id="panda" aria-hidden="true"'), svg(ART.box, 192, 192, '0 0 32 32', 'role="img" aria-label="Coinda the panda in your savings box"')),
    h('div.px.edge', { id: 'say' }), svg(ART.party, 300, 150, '0 0 50 25', 'id="coins" aria-hidden="true"'));
  const dark = matchMedia('(prefers-color-scheme: dark)');
  // The sky follows the clock. Everything else follows the phone's light or dark setting.
  function applyTime() {
    const now = timeName(new Date().getHours());
    top.dataset.time = now;
    document.documentElement.dataset.time = dark.matches ? 'night' : now === 'night' ? 'evening' : now;
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(top).getPropertyValue('--sky').trim();
  }
  dark.addEventListener('change', applyTime);
  applyTime();
  function drawTop() {
    const { box } = data, total = box ? sum(box.saves) : 0, full = box?.saves.length === 100;
    const day = box && dayNo(box.start, today());
    $('day').textContent = !box ? '' : day > 100 ? `Day ${day}` : `Day ${day} of 100`;
    $('total').textContent = box ? rs(total) : 'Coinda';
    $('total').className = box ? '' : 'name';
    $('say').textContent = full ? 'We did it!' : fed ? `Yum! +${rs(fed)}` : !total ? 'Feed me!' : `${rs(GOAL - total)} to go`;
    $('panda').style.transform = `translateY(${Math.round(8 * Math.pow(1 - total / GOAL, 1.6) - 3) * 6}px)`;
    top.classList.toggle('party', full || fed > 0);
  }

  // ---------- Screens ----------
  let tab = 'box', filter = 0;
  const TABS = [
    ['box', 'Box', 'M1 2h10v3H1zM2 6h3v2h2V6h3v5H2z'],
    ['history', 'History', 'M1 2h2v2H1zM4 2h7v2H4zM1 5h2v2H1zM4 5h7v2H4zM1 8h2v2H1zM4 8h7v2H4z'],
    ['settings', 'Settings', 'M1 3h5v1H1zM6 2h2v3H6zM8 3h3v1H8zM1 8h2v1H1zM3 7h2v3H3zM5 8h6v1H5z']
  ];
  function stats() {
    const total = sum(data.box.saves), pct = Math.floor(total / GOAL * 100);
    // Bamboo path: ten joints of 10,000 each. The panda walks along it to the savings box.
    return [h('div.path', { role: 'progressbar', 'aria-label': 'Saved so far', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 },
      h('div.bamboo.px.edge', null, Array.from({ length: 10 }, (_, k) => h('div', null,
        h('i', { style: `width:${Math.max(0, Math.min(100, (total - k * 10000) / 100))}%` }),
        k % 2 && k < 9 && total >= (k + 1) * 10000 ? svg(ART.leaf, 18, 12, '0 0 6 4') : null))),
      svg(ART.chest, 39, 33, '0 0 13 11', 'class="chest" aria-hidden="true"'),
      svg(ART.walker, 42, 33, '-1 -1 14 11', `class="walker" aria-hidden="true" style="left:max(0px, calc((100% - 48px) * ${total / GOAL} - 21px))"`)),
      h('div.row.stats', null, h('span', null, `${data.box.saves.length} of 100 squares`), h('span', null, `${pct}%`))];
  }
  function welcome() {
    return h('div.wrap', null, h('div.hero', null, h('h2', null, 'Save one lakh in a hundred days'),
      h('p', null, 'Put cash in your box at home, then tick a square here. 100 squares make ₹1,00,000.'),
      broken ? h('p', { role: 'alert' }, 'Your saved record could not be read. Import a backup if you have one.') : null,
      h('button.btn.main.px', { onclick: startBox }, 'Start My Box'), h('p.soft', null, isApple && !installed() ? 'On iPhone, put it on your phone before you start.' : 'Your record stays on this phone.'),
      h('div.links', null, installed() ? null : h('button.quietlink', { onclick: installHelp }, 'Put It on Your Phone'), h('button.quietlink', { onclick: importBackup }, 'Import a Backup'))));
  }
  function boxView() {
    const { saves } = data.box;
    if (saves.length === 100) {
      const days = dayNo(data.box.start, saves.at(-1).date);
      return h('div.wrap', null, stats(), h('div.hero', null, h('h2', null, 'Your box is full!'),
        h('p', null, `You filled all 100 squares and saved ${rs(GOAL)} in ${days} ${days > 1 ? 'days' : 'day'}.`),
        h('button.btn.main.px', { onclick: startBox }, 'Start New Box'),
        h('button.quietlink', { onclick: () => takeOut(saves.at(-1).i) }, 'Undo Last Square')));
    }
    const got = new Set(saves.map((s) => s.i));
    return h('div.wrap', null, stats(),
      h('h2', null, saves.some((s) => s.date === today()) ? 'All done for today' : 'What goes in today?'),
      h('div.filters.glass', null, h('div', { role: 'group', 'aria-label': 'Show amount' }, [0, ...MIX.map((m) => m[0])].map((a) =>
        h('button', { 'aria-pressed': String(a === filter), onclick: () => { const x = document.querySelector('.filters div').scrollLeft; filter = a; render(); document.querySelector('.filters div').scrollLeft = x; document.querySelector('.filters [aria-pressed=true]').focus({ preventScroll: true }); } }, a ? rs(a) : 'All')))),
      h('div.grid', null, VALUES.map((v, i) => {
        if (filter && v !== filter) return null;
        const on = got.has(i);
        return h(`button.cell.px.n${noteOf(v)}${on ? '.in' : ''}`, { 'data-i': i, 'aria-label': `${rs(v)}, ${on ? 'saved' : 'not saved yet'}`, onclick: () => openCell(i) }, on ? face() : rs(v));
      })));
  }
  function historyView() {
    const { box, past } = data;
    return h('div.wrap', null, stats(),
      h('div.row.head', null, h('h2', null, 'What Coinda ate'), box.saves.length ? h('button.quietlink', { onclick: askRestart }, 'Start Again') : null),
      box.saves.length ? h('ul.list', null, [...box.saves].reverse().map((s) => h('li', null, stamp(s),
        h('div', null, h('div', { style: 'font-weight:600' }, `${s.date === today() ? 'Today, day' : 'Day'} ${dayNo(box.start, s.date)}`), h('div.soft', null, nice(s.date) + (s.h == null ? '' : `, ${timeName(s.h)}`))), h('b', null, rs(VALUES[s.i])))))
        : h('p.empty', null, 'Nothing yet. Fill your first square and it shows up here.'),
      past.length ? h('h2', null, 'Earlier boxes') : null,
      past.length ? h('ul.list', null, past.map((p) => h('li', null, h('div', null, p.n ? h('div', { style: 'font-weight:600' }, p.n === 100 ? 'All 100 squares filled' : `${p.n} of 100 squares`) : null, h('div.soft', null, `${longDate(p.start)} to ${longDate(p.end)}`)), h('b', null, rs(p.total))))) : null);
  }
  function settingsView() {
    const time = h('input.px', { type: 'time', id: 'time', value: '20:00' });
    return h('div.wrap', null, installCard(),
      h('div.section', null, h('h2', null, 'Daily reminder'), h('label.soft', { htmlFor: 'time' }, 'Adds a daily reminder to your phone’s calendar, until day 100.'), time,
        h('button.btn.quiet.px', { onclick: () => addReminder(time.value) }, 'Add to Calendar')),
      h('div.section', null, h('h2', null, 'Backup'), h('p.soft', null, 'Your record is only on this phone. If the phone is lost or its browser data is cleared, only a backup can bring it back.'),
        h('button.btn.main.px', { onclick: exportBackup }, 'Export Backup'), h('button.btn.quiet.px', { onclick: importBackup }, 'Import Backup')));
  }
  function render() {
    drawTop();
    $('tabs').hidden = !data.box;
    document.body.classList.toggle('start', !data.box);
    $('view').replaceChildren(data.box ? { box: boxView, history: historyView, settings: settingsView }[tab]() : welcome());
    if (!data.box) return;
    $('tabs').replaceChildren(...TABS.map(([id, name, d]) => h('button', { 'aria-current': id === tab ? 'page' : null, onclick: () => { tab = id; hideToast(); render(); scrollTo(0, 0); $('tabs').querySelector('[aria-current]').focus({ preventScroll: true }); } }, svg(`<path fill="currentColor" d="${d}"/>`, 24, 24, '0 0 12 12'), name)));
  }
  render();

  // Keep the sky and the day right, and stay in step with other open tabs.
  let shown = today();
  function tick() {
    applyTime();
    if (shown !== today()) { shown = today(); render(); }
  }
  setInterval(tick, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { data = load(); $('sheet').close(); render(); } });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
