// Checks the built app in dist/ before it goes online. Run it after npm run build.
import { existsSync, readFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const read = (f) => readFileSync(new URL(f, dist), 'utf8');
const problems = [];
const needs = (f, from) => { if (!existsSync(new URL(f, dist))) problems.push(`${from} needs ${f}, which is missing`); };

const page = read('index.html');
const files = [...page.matchAll(/(?:src|href)="\/?(?!https?:)([^"#]+)"/g)].map((m) => m[1]);
if (!files.some((f) => f.endsWith('.js')) || !files.some((f) => f.endsWith('.css'))) problems.push('index.html has no script or no styles');
for (const f of files) needs(f, 'index.html');

for (const { src, sizes } of JSON.parse(read('manifest.webmanifest')).icons) {
  needs(src, 'the manifest');
  if (!existsSync(new URL(src, dist))) continue;
  const png = readFileSync(new URL(src, dist));
  const real = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
  if (real !== sizes) problems.push(`${src} is ${real}, but the manifest says ${sizes}`);
}

const worker = read('sw.js');
for (const f of ['index.html', ...files]) if (!worker.includes(f)) problems.push(`${f} is not saved for offline use`);

if (problems.length) {
  console.error('Not ready:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log('The built app is ready.');
