// Plugin updates under failure, with the app's globals replaced by test doubles.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const G = 'https://github.com/test/gallery';
const OLD = { id: 'demo', name: 'Demo', version: '1.0.0', type: 'library', platform: 'local', platforms: ['linux'], entry: 'main.js', permissions: ['fs'], hosts: [], description: 'd' };
const NEW = { ...OLD, version: '2.0.0' };

// A fresh app: lib.js and extensions.js in one context, an installed user copy of "demo" and a gallery offering 2.0.0.
function app({ failWrite = () => false } = {}) {
  const files = new Map([['demo/plugin.json', JSON.stringify(OLD)], ['demo/main.js', 'OLD CODE']]);
  const listeners = new Set(), frames = [], disk = [];
  let held = null; // a pending read of the entry, released by the test
  const c = {
    console, setTimeout, clearTimeout, URL, Blob, structuredClone, AbortController,
    S: { settings: { lang: 'en', plugins: { demo: { gallery: 'https://github.com/other/gallery', enabled: true, config: { token: 'SECRET' } } } }, info: { platform: 'linux', version: '1.0.0' }, games: [], gen: 0, store: {}, main: 'library' },
    t: k => k, esc: s => String(s), svg: () => '', flash: () => {}, renderPanel: () => {}, render: () => {}, refreshStore: () => {},
    persist: async () => { disk.push(JSON.parse(JSON.stringify(c.S.settings))); },
    save: async () => { disk.push(JSON.parse(JSON.stringify(c.S.settings))); },
    addEventListener: (_, f) => listeners.add(f), removeEventListener: (_, f) => listeners.delete(f),
    document: {
      createElement: () => { const f = { contentWindow: { posted: [], postMessage(m) { this.posted.push(m); } }, removed: false, remove() { this.removed = true; } }; frames.push(f); return f; },
      body: { appendChild() {} }, addEventListener() {},
    },
    api: {
      getText: async url => url.endsWith('plugin.json') ? JSON.stringify(NEW) : 'NEW CODE',
      user: {
        read: async (kind, path) => {
          if (path === 'demo/main.js' && held === 'next') return new Promise(r => { held = r; });
          return files.has(path) ? files.get(path) : null;
        },
        write: async (kind, path, text) => { if (failWrite(path, text)) throw new Error(`write ${path} failed`); files.set(path, text); },
        remove: async (kind, path) => { for (const k of [...files.keys()]) if (k === path || k.startsWith(path + '/')) files.delete(k); },
        list: async () => ['demo'],
      },
    },
  };
  vm.createContext(c);
  for (const f of ['src/lib.js', 'src/extensions.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), c, { filename: f });
  vm.runInContext(`Ext.plugins = [{ id: 'demo', source: 'user', manifest: ${JSON.stringify(OLD)} }];
    Ext.galleries[${JSON.stringify(G)}] = { base: 'https://x/', plugins: [{ id: 'demo', name: 'Demo', path: 'demo', version: '2.0.0' }] };`, c);
  const run = code => vm.runInContext(code, c);
  return { c, run, files, disk, frames, listeners, holdNextRead: () => { held = 'next'; }, release: text => held(text) };
}
const ready = (a, frame) => { for (const f of [...a.listeners]) f({ source: frame.contentWindow, data: { t: 'ready' } }); };

test('an update whose reload fails after the files are written leaves the plugin off', async () => {
  const a = app();
  a.run('loadPlugins = async () => { throw new Error("reload failed"); }');
  await a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`);
  assert.equal(a.files.get('demo/main.js'), 'NEW CODE');
  assert.equal(a.c.S.settings.plugins.demo.enabled, false);
  assert.equal(a.disk.at(-1).plugins.demo.enabled, false);
  assert.equal(a.disk.at(-1).plugins.demo.config.token, undefined); // from another gallery: the key is dropped
  assert.equal(a.run('mayRun(Ext.plugins[0])'), false); // the old record can't start the new code
});

test('a read held across an update with a clean rollback never starts, even when the reload fails', async () => {
  // The manifest write fails once; putting the old files back works.
  let failed = false;
  const a = app({ failWrite: path => path === 'demo/plugin.json' && !failed && (failed = true) });
  a.run('loadPlugins = async () => { throw new Error("reload failed"); }');
  a.holdNextRead();
  const pending = a.run("runPlugin(Ext.plugins[0], '__describe')");
  await a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`);
  // The rollback worked, so the key and the on state are back.
  assert.equal(a.files.get('demo/main.js'), 'OLD CODE');
  assert.deepEqual([a.c.S.settings.plugins.demo.enabled, a.c.S.settings.plugins.demo.config.token], [true, 'SECRET']);
  // The held read now returns the replacement code; the run reaches ready and is stopped there.
  a.release('NEW CODE');
  await new Promise(r => setTimeout(r, 0));
  const frame = a.frames.at(-1);
  ready(a, frame);
  await assert.rejects(pending, /turned off/);
  assert.equal(frame.contentWindow.posted.some(m => m.t === 'run'), false);
  // Control: a run that starts after the update gets its code.
  const later = a.run("runPlugin(Ext.plugins[0], '__describe')");
  await new Promise(r => setTimeout(r, 0));
  ready(a, a.frames.at(-1));
  assert.equal(a.frames.at(-1).contentWindow.posted.some(m => m.t === 'run' && m.code === 'OLD CODE'), true);
  a.run('for (const r of runs) r.stop()');
  await later.catch(() => {});
});
