#!/usr/bin/env node
// Runs every built-in library plugin against this computer's real files, registry and Xbox query, the way the app's
// sandbox would (without the network), and checks each plugin with LW.pluginIssues. CI runs it on Linux, Windows and macOS.
// Usage: node scripts/plugin-smoke.mjs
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
// The same PowerShell the app runs for the Xbox scan, read from lib.rs so the test can't drift from it.
const XBOX_PS = /const XBOX_PS: &str = r#"([\s\S]*?)"#;/.exec(fs.readFileSync(join(root, 'src-tauri/src/lib.rs'), 'utf8'))[1];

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
  // A failing Xbox script fails the test (reg query failing just means the key is missing).
  windows: { query: async kind => platform === 'windows' && kind === 'xbox' ? execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', XBOX_PS], { encoding: 'utf8', maxBuffer: 64 << 20 }) : '' },
  fetchJSON: async () => { throw new Error('No network in the smoke test'); },
  fetch: async () => { throw new Error('No network in the smoke test'); },
  cache: { get: async () => null, set: async () => null },
});

let failed = 0;
for (const id of JSON.parse(fs.readFileSync(join(root, 'src/plugins/index.json'), 'utf8'))) {
  const dir = join(root, 'src/plugins', id), m = JSON.parse(fs.readFileSync(join(dir, 'plugin.json'), 'utf8'));
  const code = fs.readFileSync(join(dir, m.entry), 'utf8');
  let plugin;
  new Function('lwnchr', 'LW', code)({ register: p => { plugin = p; } }, LW);
  const hooks = Object.keys(plugin).filter(k => typeof plugin[k] === 'function');
  const errors = LW.pluginIssues(m, code, { hooks }).filter(i => i.level === 'error');
  if (errors.length) { failed++; console.log(`FAIL ${id}: ${errors.map(e => `${e.key}(${e.args})`).join(', ')}`); continue; }
  if (m.type !== 'library' || (m.platforms && !m.platforms.includes(platform))) { console.log(`ok   ${id} (checked)`); continue; }
  const config = Object.fromEntries((m.settings || []).map(f => [f.key, f.default ?? '']));
  for (const hook of ['scan', 'owned'].filter(h => hooks.includes(h))) {
    try {
      const list = await plugin[hook](ctxFor(config));
      if (!Array.isArray(list)) throw new Error(`returned ${typeof list}, not a list`);
      const bad = list.filter(g => hook === 'scan' ? !g?.name || !g?.path : !g?.name && !g?.steamAppId);
      if (bad.length) throw new Error(`${bad.length} entries lack a name or path`);
      console.log(`ok   ${id}.${hook}: ${list.length}`);
    } catch (e) { failed++; console.log(`FAIL ${id}.${hook}: ${e.stack || e}`); }
  }
}
process.exit(failed ? 1 : 0);
