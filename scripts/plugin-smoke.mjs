#!/usr/bin/env node
// Runs every built-in library and emulators plugin against this computer's real files, registry and package query, the way the app's
// sandbox would (without the network), and checks each plugin with LW.pluginIssues. CI runs it on Linux, Windows and macOS.
// Usage: node scripts/plugin-smoke.mjs
//        node scripts/plugin-smoke.mjs --live [plugin id...]
// --live instead asks the real services of the metadata, database and offers plugins that need no key, to notice when one changes.
import fs from 'node:fs';
import os from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LW = new Function(`${fs.readFileSync(join(root, 'src/lib.js'), 'utf8')}\nreturn LW;`)();
const platform = { win32: 'windows', darwin: 'macos' }[process.platform] || 'linux';
const home = os.homedir();
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
// The same PowerShell the app runs to list packages, read from lib.rs so the test can't drift from it.
const PACKAGES_PS = /const PACKAGES_PS: &str = r#"([\s\S]*?)"#;/.exec(fs.readFileSync(join(root, 'src-tauri/src/lib.rs'), 'utf8'))[1];

// A failing package script, or one with another answer, fails the test here: the Xbox plugin takes it for "no games".
const packages = platform === 'windows' ? execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', PACKAGES_PS], { encoding: 'utf8', maxBuffer: 64 << 20 }) : '';
if (packages) {
  const { packages: list, start } = JSON.parse(packages);
  if (!list.length || list.some(p => !p.name || !p.pfn || !fs.existsSync(p.dir))) throw new Error('A Windows package lacks its name, family name or folder');
  console.log(`ok   Windows packages: ${list.length}, ${Object.keys(start).length} in the Start menu`);
}

const ctxFor = config => ({
  platform, arch: process.arch, home, appVersion: '1.0.0', lang: 'en', region: 'us', currency: 'USD', config,
  appdata: platform === 'windows' ? process.env.APPDATA : platform === 'macos' ? join(home, 'Library/Application Support') : join(home, '.config'),
  programdata: process.env.ProgramData || 'C:\\ProgramData',
  join: (...p) => p.filter(Boolean).join(platform === 'windows' ? '\\' : '/').replace(/([^:])[\\/]{2,}/g, `$1${platform === 'windows' ? '\\' : '/'}`),
  lines: t => String(t ?? '').split(/\r?\n/).map(s => s.trim()).filter(Boolean),
  fs: {
    read: async p => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } },
    readBytes: async p => { try { return new Uint8Array(fs.readFileSync(p)); } catch { return null; } },
    readJSON: async p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } },
    list: async p => { try { return fs.readdirSync(p); } catch { return []; } },
    exists: async p => fs.existsSync(p),
    realpath: async p => { try { return fs.realpathSync(p); } catch { return p; } },
  },
  reg: async (...args) => platform === 'windows' ? run('reg', ['query', ...args.map(String).slice(0, 3)]) : '',
  windows: { query: async kind => kind === 'packages' ? packages : '' },
  fetchJSON: async () => { throw new Error('No network in the smoke test'); },
  fetch: async () => { throw new Error('No network in the smoke test'); },
  cache: { get: async () => null, set: async () => null },
});

// Requests as extensions.js makes them: https, and only to the plugin's hosts.
async function request(m, url, opts = {}) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || !m.hosts.includes(u.hostname)) throw new Error(`${u.hostname} is not in the plugin's hosts`);
  // A redirect fails the check, unless the plugin reads it itself: the app follows one only to the plugin's own hosts.
  const r = await fetch(u, { method: opts.method, redirect: 'manual', headers: { ...opts.headers, 'User-Agent': 'lwnchr/1.0.0 (+https://github.com/ChoiceZero/lwnchr)' }, body: opts.body, signal: AbortSignal.timeout(30000) });
  if (r.status >= 300 && r.status < 400 && opts.redirect !== 'manual') throw new Error(`HTTP ${r.status} from ${u.hostname}`);
  return { status: r.status, headers: Object.fromEntries(r.headers), text: await r.text() };
}
const LIVE_GAME = { name: 'Hades', steamAppId: '1145360', platform: 'steam' };
// What each live check asks, and whether the answer is what lwnchr can show.
const LIVE = {
  metadata: { details: [{ game: LIVE_GAME }, r => r?.name || r?.description], trending: [{ kind: 'trending' }, r => r?.some(g => LW.cleanStoreItem(g, 'x'))],
    search: [{ query: 'Hades' }, r => r?.some(g => LW.cleanStoreItem(g, 'x'))], items: [{ steamAppIds: ['1145360'] }, r => r?.length], live: [{ game: LIVE_GAME }, r => r?.players != null || r?.price || r?.lowest || r?.deals?.length],
    prices: [{ steamAppIds: ['1145360', '431960'] }, r => LW.cleanPrice(r?.['1145360']) && LW.cleanPrice(r?.['431960'])],
    // The account in the examples of Valve's own API documentation. Its wishlist may be empty.
    wishlist: [{ config: { steamId: '76561197960435530' } }, r => Array.isArray(r)] },
  database: { charts: [{ chart: '' }, (r, m) => LW.cleanDb('charts', r, m.hosts)?.items.some(i => i.image)], search: [{ query: 'Hades' }, r => LW.cleanDb('search', r)?.items.length],
    summary: [{ game: LIVE_GAME }, r => LW.cleanDb('summary', r)], info: [{ id: '1145360' }, r => LW.cleanDb('info', r)?.pages.every(p => p.blocks.length || p.id === 'dlc')] },
  offers: { offers: [{}, r => LW.cleanOffers('offers', r)?.items.some(o => !o.page && o.price)], search: [{ query: 'Hades' }, r => LW.cleanOffers('search', r)?.items.length],
    compare: [{ offer: { id: 'x', title: 'Hades' } }, r => LW.cleanOffers('compare', r)?.deals.length] },
};
async function live(id, m, plugin, hooks) {
  const ctx = { ...ctxFor(Object.fromEntries((m.settings || []).map(f => [f.key, f.default ?? '']))),
    fetch: (url, opts) => request(m, url, opts),
    fetchJSON: async (url, opts) => { const r = await request(m, url, opts); if (r.status < 200 || r.status > 299) throw new Error(`HTTP ${r.status} from ${new URL(url).hostname}`); return JSON.parse(r.text); } };
  const run = async (name, hook, args, ok, again = true) => {
    try {
      const r = await plugin[hook]({ ...ctx, ...args });
      if (!ok(r, m)) throw new Error('the answer is empty or has another shape');
      console.log(`ok   ${id}.${name}`);
      return r;
    } catch (e) {
      // Once more after a pause: a busy service is not a changed one.
      if (again) { await new Promise(r => setTimeout(r, 5000)); return run(name, hook, args, ok, false); }
      failed++; console.log(`FAIL ${id}.${name}: ${e.message}`);
    }
  };
  for (const [hook, [args, ok]] of Object.entries(LIVE[m.type])) {
    if (!hooks.includes(hook)) continue;
    const r = await run(hook, hook, args, ok);
    if (hook === 'charts') for (const c of r?.charts?.slice(1) || []) await run(`charts ${c.id}`, 'charts', { chart: c.id }, ok);
  }
}

const onlyLive = process.argv.includes('--live'), wanted = process.argv.slice(2).filter(a => !a.startsWith('--'));
let failed = 0;
for (const id of JSON.parse(fs.readFileSync(join(root, 'src/plugins/index.json'), 'utf8'))) {
  const dir = join(root, 'src/plugins', id), m = JSON.parse(fs.readFileSync(join(dir, 'plugin.json'), 'utf8'));
  const code = fs.readFileSync(join(dir, m.entry), 'utf8');
  let plugin;
  new Function('lwnchr', 'LW', code)({ register: p => { plugin = p; } }, LW);
  const hooks = Object.keys(plugin).filter(k => typeof plugin[k] === 'function');
  const errors = LW.pluginIssues(m, code, { hooks }).filter(i => i.level === 'error');
  if (errors.length) { failed++; console.log(`FAIL ${id}: ${errors.map(e => `${e.key}(${e.args})`).join(', ')}`); continue; }
  if (onlyLive) {
    if (LIVE[m.type] && (!wanted.length || wanted.includes(id)) && !(m.settings || []).some(f => f.secret)) await live(id, m, plugin, hooks);
    continue;
  }
  if (!['library', 'emulators'].includes(m.type) || (m.platforms && !m.platforms.includes(platform))) { console.log(`ok   ${id} (checked)`); continue; }
  const config = Object.fromEntries((m.settings || []).map(f => [f.key, f.default ?? '']));
  for (const hook of ['scan', 'owned', 'emulators'].filter(h => hooks.includes(h))) {
    try {
      const list = await plugin[hook](ctxFor(config));
      if (!Array.isArray(list)) throw new Error(`returned ${typeof list}, not a list`);
      const bad = list.filter(g => hook === 'emulators' ? !LW.cleanEmulator(g) : hook === 'scan' ? !g?.name || !g?.path : !g?.name && !g?.steamAppId);
      if (bad.length) throw new Error(`${bad.length} entries lack a name or path`);
      console.log(`ok   ${id}.${hook}: ${list.length}`);
    } catch (e) { failed++; console.log(`FAIL ${id}.${hook}: ${e.stack || e}`); }
  }
}
process.exit(failed ? 1 : 0);
