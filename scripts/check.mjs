#!/usr/bin/env node
// Checks the unit tests don't cover: that every script parses, the lists of built-ins match the files, the English and
// Spanish strings match each other and the code, and the website has no broken links. CI runs it.
// Usage: node scripts/check.mjs
import fs from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(join(root, f), 'utf8');
const errors = [], fail = (where, msg) => errors.push(`${where}: ${msg}`);
const walk = dir => fs.readdirSync(join(root, dir), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
const src = walk('src'), site = walk('site');

// Syntax. Plugins and pages are classic scripts.
for (const f of [...src, ...site].filter(f => f.endsWith('.js'))) { try { new vm.Script(read(f), { filename: f }); } catch (e) { fail(f, e.message); } }
for (const f of [...src, ...site].filter(f => f.endsWith('.json'))) { try { JSON.parse(read(f)); } catch (e) { fail(f, e.message); } }

// Every script the app loads exists, and every script is loaded (by index.html or the plugin frame).
const loaded = ['index.html', 'plugin-host.html'].flatMap(p => [...read(`src/${p}`).matchAll(/<script src="([^"]+)"/g)].map(m => m[1]));
const scripts = src.filter(f => /^src\/[^/]+\.js$/.test(f)).map(f => f.slice(4));
for (const s of loaded) if (!scripts.includes(s)) fail('src/index.html', `loads ${s}, which doesn't exist`);
for (const s of scripts) if (!loaded.includes(s)) fail(`src/${s}`, 'no page loads it');

// The lists of built-ins match the folders.
for (const [dir, name] of [['plugins', f => f], ['themes', f => f.replace(/\.json$/, '')], ['bigthemes', f => f.replace(/\.json$/, '')], ['langs', f => f.replace(/\.json$/, '')]]) {
  const listed = JSON.parse(read(`src/${dir}/index.json`)), have = fs.readdirSync(join(root, 'src', dir)).filter(f => f !== 'index.json').map(name);
  for (const id of listed) if (!have.includes(id)) fail(`src/${dir}/index.json`, `lists ${id}, which doesn't exist`);
  for (const id of have) if (!listed.includes(id)) fail(`src/${dir}/index.json`, `doesn't list ${id}`);
}

// Strings: English and Spanish have the same keys and placeholders, and the keys the code names exist.
const code = scripts.map(s => read(`src/${s}`)).join('\n');
for (const [file, table, fn] of [['app.js', 'STR', 't'], ['pages.js', 'PAGE', 'pt'], ['extensions.js', 'XS', 'xt']]) {
  const text = read(`src/${file}`), start = text.indexOf(`const ${table} = {`), body = text.slice(start, text.indexOf('\n};', start) + 3);
  const { en, es } = vm.runInNewContext(`${body} ${table}`);
  const slots = v => typeof v === 'string' ? [...new Set(v.match(/\{\d\}/g))].sort().join() : '';
  for (const k of new Set([...Object.keys(en), ...Object.keys(es)])) {
    if (!(k in es)) fail(`src/${file}`, `${table}.es lacks "${k}"`); else if (!(k in en)) fail(`src/${file}`, `${table}.en lacks "${k}"`);
    else if (slots(en[k]) !== slots(es[k])) fail(`src/${file}`, `"${k}" has other placeholders in Spanish`);
  }
  for (const [, k] of code.matchAll(new RegExp(`(?<![\\w$.])${fn}\\('([A-Za-z]\\w*)'[,)]`, 'g'))) if (!(k in en)) fail(`src/${file}`, `${fn}('${k}') has no text in ${table}`);
}

// The website's own links, images and anchors.
const ids = new Map(site.filter(f => f.endsWith('.html')).map(f => [f, new Set([...read(f).matchAll(/\bid="([^"]+)"/g)].map(m => m[1]))]));
for (const f of ids.keys()) {
  for (const [, url] of read(f).matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    if (/^(https?|mailto|data|lwnchr):/.test(url)) continue;
    const [path, anchor] = url.split('#'), to = path ? relative(root, resolve(root, dirname(f), path)).replaceAll('\\', '/') : f;
    if (!site.includes(to)) fail(f, `links to ${url}, which doesn't exist`);
    else if (anchor && ids.has(to) && !ids.get(to).has(anchor)) fail(f, `links to ${url}, but ${to} has no such id`);
  }
}
// Pictures the Markdown files show.
for (const f of ['README.md', 'CONTRIBUTING.md', 'AGENTS.md']) {
  for (const [, a, b] of read(f).matchAll(/<img src="([^"]+)"|\]\((?!https?:|#|mailto:)([^)#]+)/g)) if (!/^https?:/.test(a || b) && !fs.existsSync(join(root, a || b))) fail(f, `links to ${a || b}, which doesn't exist`);
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Checked ${src.length} app files and ${site.length} website files`);
