#!/usr/bin/env node
/**
 * Packs the built demo into digital-school-demo-offline.zip (no dependencies).
 * Contents: dist/, scripts/serve-dist.mjs, start-demo.bat, start-demo.sh, README-OFFLINE.txt
 * all inside a top-level "digital-school-demo/" folder.
 */
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'digital-school-demo-offline.zip');
const TOP = 'digital-school-demo/';

if (!existsSync(join(root, 'dist', 'index.html'))) {
  console.error('dist/ is missing — run "npm run build" first.');
  process.exit(1);
}

const README = `Digital School — offline demo
==============================

No internet connection is needed.

Windows : double-click start-demo.bat
macOS / Linux : run ./start-demo.sh  (or: sh start-demo.sh)

The scripts start a small local server and open the demo in your browser.
They use Node.js if it is installed, otherwise Python 3.
With neither installed, any static server pointed at the dist/ folder works.

Tip: open the presenter panel with Ctrl+Shift+D, or tap the logo 5 times.
`;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const entries = [
  ...walk(join(root, 'dist')).map((p) => ({ name: relative(root, p), data: readFileSync(p) })),
  { name: 'scripts/serve-dist.mjs', data: readFileSync(join(root, 'scripts', 'serve-dist.mjs')) },
  { name: 'start-demo.bat', data: readFileSync(join(root, 'start-demo.bat')) },
  { name: 'start-demo.sh', data: readFileSync(join(root, 'start-demo.sh')), exec: true },
  { name: 'README-OFFLINE.txt', data: Buffer.from(README.replace(/\n/g, '\r\n'), 'utf8') },
].map((e) => ({ ...e, name: TOP + e.name.split('\\').join('/') }));

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const now = new Date();
const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

const locals = [];
const centrals = [];
let offset = 0;
for (const e of entries) {
  const name = Buffer.from(e.name, 'utf8');
  const deflated = deflateRawSync(e.data, { level: 9 });
  const store = deflated.length >= e.data.length;
  const body = store ? e.data : deflated;
  const crc = crc32(e.data);

  const lh = Buffer.alloc(30);
  lh.writeUInt32LE(0x04034b50, 0);
  lh.writeUInt16LE(20, 4);
  lh.writeUInt16LE(0x0800, 6); // UTF-8 names
  lh.writeUInt16LE(store ? 0 : 8, 8);
  lh.writeUInt16LE(dosTime, 10);
  lh.writeUInt16LE(dosDate, 12);
  lh.writeUInt32LE(crc, 14);
  lh.writeUInt32LE(body.length, 18);
  lh.writeUInt32LE(e.data.length, 22);
  lh.writeUInt16LE(name.length, 26);
  lh.writeUInt16LE(0, 28);
  locals.push(lh, name, body);

  const ch = Buffer.alloc(46);
  ch.writeUInt32LE(0x02014b50, 0);
  ch.writeUInt16LE((3 << 8) | 20, 4); // made by Unix, so the exec bit is kept
  ch.writeUInt16LE(20, 6);
  ch.writeUInt16LE(0x0800, 8);
  ch.writeUInt16LE(store ? 0 : 8, 10);
  ch.writeUInt16LE(dosTime, 12);
  ch.writeUInt16LE(dosDate, 14);
  ch.writeUInt32LE(crc, 16);
  ch.writeUInt32LE(body.length, 20);
  ch.writeUInt32LE(e.data.length, 24);
  ch.writeUInt16LE(name.length, 28);
  ch.writeUInt32LE((((e.exec ? 0o100755 : 0o100644) << 16) >>> 0), 38);
  ch.writeUInt32LE(offset, 42);
  centrals.push(ch, name);

  offset += lh.length + name.length + body.length;
}

const cdSize = centrals.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(entries.length, 8);
end.writeUInt16LE(entries.length, 10);
end.writeUInt32LE(cdSize, 12);
end.writeUInt32LE(offset, 16);

const zip = Buffer.concat([...locals, ...centrals, end]);
writeFileSync(out, zip);
console.log(`✓ ${relative(root, out)} — ${entries.length} files, ${(zip.length / 1024 / 1024).toFixed(2)} MB`);
