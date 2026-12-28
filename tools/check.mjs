// Checks app/ before it goes online. Run it with: node tools/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const app = new URL('../app/', import.meta.url);
const read = (f) => readFileSync(new URL(f, app), 'utf8');
const problems = [];
const check = (ok, text) => { if (!ok) problems.push(text); };
const attempt = (text, fn) => { try { return fn(); } catch (e) { problems.push(`${text}: ${e.message}`); } };

for (const f of ['app.js', 'art.js', 'sw.js']) attempt(f, () => new vm.Script(read(f), { filename: f }));

// The squares. Saved boxes remember squares by position, so amounts and order must never change.
const MIX = [[100, 10], [200, 10], [500, 20], [1000, 20], [1500, 26], [2000, 14]];
const SORTED = MIX.flatMap(([v, n]) => Array(n).fill(v));
const EXPECTED = SORTED.map((_, i) => SORTED[(i * 37) % 100]).join();
attempt('squares', () => {
  const rules = read('app.js').match(/const MIX = [\s\S]*?const GOAL = .*/)[0];
  const { VALUES, GOAL } = vm.runInNewContext(`${rules}\n;({ VALUES, GOAL })`);
  check(VALUES.length === 100, `there are ${VALUES.length} squares, not 100`);
  check(GOAL === 100000, `the squares add up to ${GOAL}, not 100000`);
  check(VALUES.join() === EXPECTED, 'the square amounts or their order changed, which would break saved boxes');
});
check(read('app.js').includes("const KEY = 'coinda.v1'"), 'the storage key changed, so people would lose their record');

// Every file the app asks for must exist, or installing and offline use break.
const has = (f, from) => check(existsSync(new URL(f, app)), `${from} needs ${f}, which is missing`);
attempt('sw.js file list', () => {
  for (const f of vm.runInNewContext(read('sw.js').match(/const FILES = (\[.*?\]);/s)[1])) has(f, 'sw.js');
});
for (const [, f] of read('index.html').matchAll(/(?:src|href)="(?!https?:)([^"#]+)"/g)) has(f, 'index.html');
attempt('manifest', () => {
  for (const { src, sizes } of JSON.parse(read('manifest.webmanifest')).icons) {
    has(src, 'the manifest');
    const png = readFileSync(new URL(src, app));
    const real = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
    check(real === sizes, `${src} is ${real}, but the manifest says ${sizes}`);
  }
});

if (problems.length) {
  console.error('Not ready:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log('All checks passed.');
