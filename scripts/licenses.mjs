#!/usr/bin/env node
// Writes src/licenses.txt, which About → Licenses shows: the GNU GPL and the license of every Rust library in lwnchr.
// Those licenses ask for their text to come with the program. Tauri runs this before each build, so the list is never old.
// Usage: node scripts/licenses.mjs
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const meta = JSON.parse(execFileSync('cargo', ['metadata', '--locked', '--format-version', '1', '--manifest-path', join(root, 'src-tauri', 'Cargo.toml')], { maxBuffer: 1 << 28 }));
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n?/g, '\n').trim();
const MIT = who => `MIT License

Copyright (c) ${who}

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;

const own = new Set(meta.workspace_members), crates = meta.packages.filter(p => !own.has(p.id)).map(p => {
  const dir = dirname(p.manifest_path);
  const files = fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isFile() && /^(licen[cs]e|copying|notice|unlicense|copyright)/i.test(e.name)).map(e => join(dir, e.name));
  return { ...p, texts: files.map(read).filter(Boolean) };
});
// Some libraries publish no license file. MIT only needs their name in its text; the rest is taken from another library
// of the same project, or for the MPL, whose text names nobody, from any library under it.
for (const p of crates.filter(c => !c.texts.length)) {
  const kin = crates.find(c => c.texts.length && c.license === p.license && ((p.repository && c.repository === p.repository) || p.license === 'MPL-2.0'));
  if (/\bMIT\b/.test(p.license)) p.texts = [MIT(p.authors.join(', ') || `the ${p.name} authors`)];
  else if (kin) p.texts = kin.texts;
  else throw new Error(`${p.name} (${p.license}) has no license text: add a way to find it to scripts/licenses.mjs`);
}

const byText = new Map();
for (const p of crates) for (const text of p.texts) byText.set(text, [...byText.get(text) || [], `${p.name} ${p.version} (${p.license})`]);
const line = '='.repeat(72);
const out = [`lwnchr\n${line}\n\n${read(join(root, 'LICENSE'))}`, ...[...byText].map(([text, names]) => `${names.join('\n')}\n${line}\n\n${text}`)];
fs.writeFileSync(join(root, 'src', 'licenses.txt'), `${out.join('\n\n\n')}\n`);
console.log(`Wrote src/licenses.txt (${crates.length} libraries, ${byText.size} texts)`);
