#!/usr/bin/env node
// Copies the built-in plugins, themes and language packs into a checkout of the default gallery
// (github.com/ChoiceZero/lwnchr-plugins) and rebuilds its gallery.json. Only copies: entries that exist
// only in the gallery are kept.
// Usage: node scripts/sync-gallery.mjs [path to the gallery checkout, default ../lwnchr-plugins]
import { cpSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const gallery = resolve(process.argv[2] || join(src, '..', '..', 'lwnchr-plugins'));
if (!existsSync(join(gallery, 'scripts', 'build-gallery.js'))) {
  console.error(`${gallery} is not a checkout of the plugin gallery`);
  process.exit(1);
}

const copy = (from, to) => { cpSync(join(src, from), join(gallery, to), { recursive: true }); console.log(`${from} -> ${to}`); };
for (const id of readdirSync(join(src, 'plugins'))) if (id !== 'index.json') copy(`plugins/${id}`, `plugins/${id}`);
for (const dir of ['themes', 'bigthemes']) for (const f of readdirSync(join(src, dir))) if (f !== 'index.json') copy(`${dir}/${f}`, `${dir}/${f}`);
for (const f of readdirSync(join(src, 'langs'))) if (f !== 'index.json') copy(`langs/${f}`, `languages/${f}`);
copy('logos.js', 'site/logos.js'); // the platform logos for the gallery site
execFileSync(process.execPath, [join(gallery, 'scripts', 'build-gallery.js')], { stdio: 'inherit' });
