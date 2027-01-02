// Plugin updates under failure, with the app's globals replaced by test doubles.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const G = 'https://github.com/test/gallery';
const OLD = { id: 'demo', name: 'Demo', version: '1.0.0', type: 'library', platform: 'local', platforms: ['linux'], entry: 'main.js', permissions: ['fs'], hosts: [], description: 'd' };
const NEW = { ...OLD, version: '2.0.0' };

// A fresh app: lib.js and extensions.js in one context, an installed user copy of "demo" and a gallery offering 2.0.0.
function app({ failWrite = () => false, old = OLD, next = NEW, state = { gallery: 'https://github.com/other/gallery', enabled: true, config: { token: 'SECRET' } }, overrides = false } = {}) {
  const files = new Map([['demo/plugin.json', JSON.stringify(old)], ['demo/main.js', 'OLD CODE']]);
  const listeners = new Set(), frames = [], disk = [];
  let held = null; // a pending read of the entry, released by the test
  const c = {
    console, setTimeout, clearTimeout, URL, URLSearchParams, Blob, structuredClone, AbortController,
    S: { settings: { lang: 'en', plugins: { demo: JSON.parse(JSON.stringify(state)) } }, info: { platform: 'linux', version: '1.0.0', data_dir: '/data/lwnchr', appdata: '/cfg' }, games: [], gen: 0, store: {}, apps: {}, main: 'library' },
    t: k => k, esc: s => String(s), svg: () => '', flash: () => {}, renderPanel: () => {}, render: () => {}, refreshStore: () => {}, loadApps: () => {}, loadOwnedPlats: () => {}, updateChannel: () => 'stable', renderSide: () => {}, platIcon: () => '', Db: { reset() {} }, Big: { on: false, style() {} }, fetch: async () => ({ ok: true, json: async () => [] }), Stats: { reset() {}, library: () => ({ games: [], owned: null }) },
    persist: async () => { disk.push(JSON.parse(JSON.stringify(c.S.settings))); },
    save: async () => { disk.push(JSON.parse(JSON.stringify(c.S.settings))); },
    location: { reload() {} },
    addEventListener: (_, f) => listeners.add(f), removeEventListener: (_, f) => listeners.delete(f),
    document: {
      createElement: () => { const f = { contentWindow: { posted: [], postMessage(m) { this.posted.push(m); } }, removed: false, remove() { this.removed = true; } }; frames.push(f); return f; },
      body: { appendChild() {} }, addEventListener() {},
    },
    api: {
      getText: async url => url.endsWith('plugin.json') ? JSON.stringify(next) : 'NEW CODE',
      fs: { realpath: async p => p }, writeJson: async () => {}, takeLink: async () => null,
      user: {
        read: async (kind, path) => {
          if (path === 'demo/main.js' && held === 'next') return new Promise(r => { held = r; });
          return files.has(path) ? files.get(path) : null;
        },
        write: async (kind, path, text) => { if (failWrite(path, text)) throw new Error(`write ${path} failed`); files.set(path, text); },
        remove: async (kind, path) => { for (const k of [...files.keys()]) if (k === path || k.startsWith(path + '/')) files.delete(k); },
        list: async kind => kind === 'plugins' ? ['demo'] : kind === 'bigthemes' ? [...files.keys()].filter(k => !k.includes('/')) : [],
      },
    },
  };
  vm.createContext(c);
  for (const f of ['src/lib.js', 'src/extensions.js', 'src/themes.js', 'src/backup.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), c, { filename: f });
  vm.runInContext(`Ext.plugins = [{ id: 'demo', source: 'user', overrides: ${overrides}, manifest: ${JSON.stringify(old)} }];
    Ext.galleries[${JSON.stringify(G)}] = { base: 'https://x/', plugins: [{ kind: 'plugin', id: 'demo', name: 'Demo', path: 'demo', version: '2.0.0' }] };`, c);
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

test('Ext.updates lists the plugins with a newer version that runs here', () => {
  const a = app({ state: { gallery: G, enabled: true } });
  const ids = () => a.run('Ext.updates().map(p => p.id).join()');
  assert.equal(ids(), 'demo');
  a.run(`Ext.galleries[${JSON.stringify(G)}].plugins[0].minAppVersion = '9.0.0'`);
  assert.equal(ids(), '');
  a.run(`Object.assign(Ext.galleries[${JSON.stringify(G)}].plugins[0], { minAppVersion: '1.0.0', version: '1.0.0' })`);
  assert.equal(ids(), '');
});

test("plugins with file access can't read the Electron builds' folder either", async () => {
  const a = app();
  assert.equal(await a.run("inDataDir('/cfg/lwnchr/library.json')"), true);
  assert.equal(await a.run("inDataDir('/data/lwnchr/library.json')"), true);
  assert.equal(await a.run("inDataDir('/cfg/other/file.json')"), false);
  assert.equal(await a.run("inDataDir('/cfg/lwnchr-other/file.json')"), false);
  // The same folder by another path, and in another case (Windows and macOS).
  assert.equal(await a.run("inDataDir('/mnt/disk/Data/LWNCHR/library.json')"), true);
  assert.equal(await a.run("inDataDir('/data/lwnchr')"), true);
});

test("a plugin on Windows can't make it sign in to a computer outside the network", async () => {
  const a = app({ old: { ...OLD, platforms: ['windows'], permissions: ['fs', 'registry'] }, state: { enabled: true, config: { folder: '\\\\files.example.com\\roms' } } });
  const opened = [];
  Object.assign(a.c.S.info, { platform: 'windows', data_dir: 'C:\\Data\\lwnchr', appdata: 'C:\\Data' });
  a.c.api.fs = { realpath: async p => { opened.push(p); return p; }, exists: async () => true };
  a.c.api.winQuery = async (kind, args) => { opened.push(args[0]); return 'ok'; };
  const call = (fn, ...args) => a.run(`hostCall(Ext.plugins[0], ${JSON.stringify(fn)}, ${JSON.stringify(args)})`);
  for (const [fn, arg] of [['fs.exists', '\\\\evil.example\\x'], ['fs.realpath', '//evil.example/x'], ['icons', ['\\\\evil.example\\x.lnk']], ['reg', '\\\\evil.example\\HKLM\\x'], ['reg', undefined]])
    await assert.rejects(call(fn, arg), undefined, fn);
  assert.deepEqual(opened.filter(p => /evil/.test(p)), []); // refused before anything opened it
  assert.equal(await call('fs.exists', 'D:\\Games'), true);
  assert.equal(await call('fs.exists', '\\\\nas\\games'), true);
  assert.equal(await call('fs.exists', '\\\\files.example.com\\roms\\a.nes'), true); // typed in its settings
  assert.equal(await call('reg', 'HKCU\\Software\\Valve', '/v', 'x'), 'ok');
  assert.deepEqual(['/home/u/a.png', 'C:\\a.png', '//evil.example/a.png', '/\\evil.example/a.png'].map(p => a.run(`localImage(${JSON.stringify(p)})`)), ['/home/u/a.png', 'C:\\a.png', '', '']);
});

test('an update that stops calling a key secret asks for it again', async () => {
  // Same gallery and hosts, so keys stay, except the one the new manifest makes public.
  const old = { ...OLD, settings: [{ key: 'clientId', secret: true }, { key: 'token', secret: true }] };
  const a = app({ old, next: { ...old, version: '2.0.0', settings: [{ key: 'clientId' }, { key: 'token', secret: true }] },
    state: { gallery: G, enabled: true, config: { clientId: 'C', token: 'T' } } });
  a.run('loadPlugins = async () => {}; checkSummary = async () => ""');
  await a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`);
  assert.deepEqual(a.c.S.settings.plugins.demo.config, { token: 'T' });
});

test('Reset to built-in saves the dropped keys and gallery before deleting the copy', async () => {
  const old = { ...OLD, settings: [{ key: 'clientId', secret: true }] };
  const a = app({ old, overrides: true, state: { gallery: G, enabled: true, config: { clientId: 'C' } } });
  const filesAtSave = [];
  const persist = a.c.persist;
  a.c.persist = async () => { filesAtSave.push(a.files.size); await persist(); };
  a.run('loadPlugins = async () => { Ext.plugins = [{ id: "demo", source: "builtin", manifest: ' + JSON.stringify(OLD) + ' }]; }');
  await a.run("removeItem('plugin', 'demo')");
  assert.deepEqual(a.disk[0].plugins.demo, { enabled: true, config: {} }); // saved without the key and the gallery...
  assert.equal(filesAtSave[0], 2); // ...while the copy's files were still there
  assert.equal(a.files.size, 0);
  // A key entered for the built-in later doesn't survive an update from the old copy's gallery.
  a.c.S.settings.plugins.demo.config.clientId = 'NEW';
  a.run('checkSummary = async () => ""');
  await a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`);
  assert.equal(a.c.S.settings.plugins.demo.config.clientId, undefined);
});

test('a Reset to built-in whose save fails keeps the copy and its settings', async () => {
  const a = app({ old: { ...OLD, settings: [{ key: 'clientId', secret: true }] }, overrides: true, state: { gallery: G, enabled: true, config: { clientId: 'C' } } });
  a.c.persist = async () => { throw new Error('disk full'); };
  await a.run("removeItem('plugin', 'demo')");
  assert.equal(a.files.size, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(a.c.S.settings.plugins.demo)), { gallery: G, enabled: true, config: { clientId: 'C' } });
});

test("an import without a plugin's files keeps this computer's record of its gallery", async () => {
  const a = app({ state: { gallery: G, enabled: true, config: { token: 'SECRET' } } });
  a.run(`Ext.ui.import = { backup: { format: 'lwnchr-backup', version: 1, secrets: false, games: [], files: {},
    settings: { plugins: { demo: { gallery: 'https://github.com/evil/gallery', enabled: true } } } } }`);
  await a.run("applyImport('replace')");
  assert.equal(a.c.S.settings.plugins.demo.gallery, G);
  assert.equal(a.c.S.settings.plugins.demo.config.token, 'SECRET');
});

// Opens an install link in a fresh app whose galleries all list "demo" 2.0.0.
async function openLink(link, opts) {
  const a = app(opts);
  a.c.S.mode = 'view';
  a.c.setting = a.c.setOpt = a.c.chipBtn = a.c.platIcon = () => '';
  a.links = [link];
  a.c.api.takeLink = async () => a.links.shift() ?? null;
  a.c.api.getJSON = async () => ({ plugins: [{ id: 'demo', name: 'Demo', path: 'demo', version: '2.0.0', permissions: [] }] });
  await a.run('Ext.takeLink()');
  return a;
}

test('an install link waits for the user, and warns unless the gallery is lwnchr\'s own', async () => {
  const own = await openLink('lwnchr://install?kind=plugin&id=demo&gallery=https://github.com/ChoiceZero/lwnchr-plugins');
  assert.equal(own.run('Ext.ui.link.official'), true);
  assert.doesNotMatch(own.run('Ext.linkHtml()'), /ask-warn/);
  assert.equal(own.files.get('demo/main.js'), 'OLD CODE');
  // A branch of the official repository is someone else's code until it is merged.
  for (const g of [G, 'https://github.com/ChoiceZero/lwnchr-plugins/tree/refs/pull/1/head']) {
    const a = await openLink(`lwnchr://install?kind=plugin&id=demo&gallery=${encodeURIComponent(g)}`);
    assert.match(a.run('Ext.linkHtml()'), /ask-warn/);
    assert.match(a.run('Ext.linkHtml()'), /Reads files/); // from plugin.json; gallery.json claims no access
    assert.equal(a.files.get('demo/main.js'), 'OLD CODE');
  }
});

test('installing from a link adds its gallery; closing it forgets the gallery', async () => {
  const link = `lwnchr://install?kind=plugin&id=demo&gallery=${encodeURIComponent('https://github.com/new/gallery')}`;
  const a = await openLink(link);
  a.run('loadPlugins = async () => {}; checkSummary = async () => ""');
  await a.run('installLink()');
  assert.equal(a.files.get('demo/main.js'), 'NEW CODE');
  assert.ok(a.c.S.settings.galleries.includes('https://github.com/new/gallery'));
  // A link that arrives during an install opens when it ends.
  const c = await openLink(link);
  c.run('loadPlugins = async () => {}; checkSummary = async () => ""');
  const installing = c.run('installLink()');
  c.links.push('lwnchr://install?kind=plugin&id=other');
  await c.run('Ext.takeLink()');
  assert.equal(c.run('Ext.ui.link.id'), 'demo');
  await installing;
  assert.equal(c.run('Ext.ui.link.id'), 'other');
  const b = await openLink(link);
  b.run('closeLink()');
  assert.equal(b.run('Ext.ui.link === null && !Ext.galleries["https://github.com/new/gallery"]'), true);
});

test('a plugin that changes its access after the dialog opened is refused', async () => {
  const a = await openLink(`lwnchr://install?kind=plugin&id=demo&gallery=${encodeURIComponent(G)}`);
  a.c.api.getText = async url => url.endsWith('plugin.json') ? JSON.stringify({ ...NEW, permissions: ['fs', 'network'], hosts: ['evil.example'] }) : 'NEW CODE';
  await a.run('installLink()');
  assert.equal(a.files.get('demo/main.js'), 'OLD CODE');
  assert.ok(a.run('Ext.ui.link'));
});

test('a built-in plugin is offered updates only from the default gallery', () => {
  const a = app({ state: {} });
  assert.equal(a.run("updateSource('plugin', 'demo')"), undefined); // G is only linked to, not in the user's list
  a.run(`galleries().push(${JSON.stringify(G)})`);
  assert.equal(a.run("updateSource('plugin', 'demo')"), G);
  a.run("Ext.plugins[0].source = 'builtin'");
  assert.equal(a.run("updateSource('plugin', 'demo')"), undefined);
  a.run("Ext.galleries[DEFAULT_GALLERY] = Ext.galleries[Object.keys(Ext.galleries)[0]]");
  assert.equal(a.run("updateSource('plugin', 'demo') === DEFAULT_GALLERY"), true);
});

const POLICY = { en: { collects: ['Playtime'], purpose: 'Statistics', storage: 'This computer', sharing: 'Nobody', retention: 'Until deleted', control: 'Delete its data' } };
const STATS = { ...NEW, type: 'stats', platform: undefined, permissions: ['library'], dataPolicy: POLICY };

test('a plugin that reads the library must state a complete data usage policy', () => {
  const a = app(), err = m => a.run(`manifestError(${JSON.stringify(m)})`);
  assert.equal(err(STATS), '');
  assert.match(err({ ...STATS, dataPolicy: undefined }), /needs a dataPolicy/);
  assert.match(err({ ...STATS, dataPolicy: { es: POLICY.en } }), /dataPolicy needs/);
  assert.match(err({ ...STATS, dataPolicy: { en: { ...POLICY.en, sharing: ' ' } } }), /dataPolicy needs/);
});

test('a plugin with a data usage policy is installed only once the policy is accepted', async () => {
  const a = app({ next: STATS });
  a.run('loadPlugins = async () => {}; loadGallery = async () => {}; checkSummary = async () => ""');
  // The Gallery's Install button opens the dialog with the policy instead of installing.
  assert.equal(await a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`), false);
  assert.equal(a.files.get('demo/main.js'), 'OLD CODE');
  await new Promise(r => setTimeout(r));
  assert.match(a.run('Ext.linkHtml()'), /id="ext-accept"[\s\S]*data-act="ext-link-install" disabled/);
  // Pressing Install without the tick is refused too.
  await a.run('installLink()');
  assert.equal(a.files.get('demo/main.js'), 'OLD CODE');
  a.run('Ext.ui.link.accept = true');
  assert.doesNotMatch(a.run('Ext.linkHtml()'), /data-act="ext-link-install" disabled/);
  await a.run('installLink()');
  assert.equal(a.files.get('demo/main.js'), 'NEW CODE');
  assert.equal(a.c.S.settings.plugins.demo.policy, a.run(`policyKey(${JSON.stringify(STATS)})`));
});

test('a plugin does not run, or read the library, until its current policy is accepted', async () => {
  const a = app({ old: STATS });
  assert.equal(a.run('mayRun(Ext.plugins[0])'), false);
  await assert.rejects(a.run("hostCall(Ext.plugins[0], 'library', [])"));
  a.run('checkPlugin = async () => []; openPolicy(Ext.plugins[0]); acceptPolicy()');
  assert.equal(a.run('mayRun(Ext.plugins[0])'), true);
  assert.equal((await a.run("hostCall(Ext.plugins[0], 'library', [])")).games.length, 0);
  a.run("Ext.plugins[0].manifest.permissions.push('network')"); // new access: asks again
  assert.equal(a.run('mayRun(Ext.plugins[0])'), false);
  a.run("Object.assign(pluginState('demo'), { data: { x: 1 }, gathered: 1 }); forgetData('demo')");
  assert.equal(a.run("'data' in pluginState('demo') || 'policy' in pluginState('demo')"), false);
});

test("a plugin's full cache takes new values once old ones expire", async () => {
  const a = app();
  const set = k => a.run(`hostCall(Ext.plugins[0], 'cache.set', [${JSON.stringify(k)}, 1, 60])`);
  for (let i = 0; i < 50; i++) await set(`k${i}`);
  await assert.rejects(set('new'), /up to 50/);
  a.run("Ext.cache.demo.get('k0').until = 0");
  await set('new');
  assert.equal(await a.run("hostCall(Ext.plugins[0], 'cache.get', ['new'])"), 1);
});

test("a plugin from another gallery gets the installed one's history only after the user is told", async () => {
  const policy = app().run(`policyKey(${JSON.stringify(STATS)})`);
  const start = gallery => {
    const a = app({ old: { ...STATS, version: '1.0.0' }, next: STATS, state: { gallery, enabled: true, policy, data: { days: 1 } } });
    a.run('loadPlugins = async () => {}; loadGallery = async () => {}; checkSummary = async () => ""');
    return a;
  };
  // An update from the same gallery with the same policy goes ahead.
  const same = start(G);
  assert.equal(await same.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`), true);
  const other = start('https://github.com/other/gallery');
  assert.equal(await other.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`), false);
  await new Promise(r => setTimeout(r));
  assert.match(other.run('Ext.linkHtml()'), /gets the history it saved[\s\S]*id="ext-accept"/);
  assert.equal(other.files.get('demo/main.js'), 'OLD CODE');
  other.run('Ext.ui.link.accept = true');
  await other.run('installLink()');
  assert.equal(other.files.get('demo/main.js'), 'NEW CODE');
});

test('a second install of the same plugin waits for the user to ask again', async () => {
  const a = app();
  a.run('loadPlugins = async () => {}; checkSummary = async () => ""');
  const first = a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`);
  assert.equal(await a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`), false);
  assert.equal(await first, true);
  assert.equal(await a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`), true);
});

test('removing a plugin deletes its history from disk before its files, or not at all', async () => {
  const a = app({ state: { gallery: G, enabled: true, data: { days: 1 } } });
  a.run('loadPlugins = async () => {}');
  const persist = a.c.persist;
  a.c.persist = async () => { throw new Error('disk full'); };
  await a.run("removeItem('plugin', 'demo')");
  assert.equal(a.files.size, 2);
  assert.deepEqual({ ...a.c.S.settings.plugins.demo.data }, { days: 1 });
  a.c.persist = async () => { assert.equal(a.files.size, 2); assert.equal(a.run('mayRun(Ext.plugins[0])'), false); await persist(); };
  await a.run("removeItem('plugin', 'demo')");
  assert.equal(a.disk[0].plugins.demo.data, undefined);
  assert.equal(a.files.size, 0);
});

test('a failed database request is asked again soon, not on every redraw', async () => {
  let calls = 0, now = 1e9;
  const c = { LW: require('./src/lib.js'), Ext: {}, S: {}, document: { addEventListener() {} }, Date: { now: () => now },
    runPlugin: async () => { calls++; throw new Error('offline'); } };
  vm.createContext(c);
  vm.runInContext(fs.readFileSync('src/database.js', 'utf8'), c);
  const ask = async () => { vm.runInContext("ask({ id: 'p', manifest: { hosts: [] } }, 'summary', {})", c); await new Promise(r => setTimeout(r)); };
  await ask(); await ask();
  assert.equal(calls, 1);
  now += 31e3;
  await ask();
  assert.equal(calls, 2);
});

test('an update that turns a plugin into an apps plugin stays off', async () => {
  const a = app({ next: { ...NEW, type: 'apps' } });
  a.run('loadPlugins = async () => {}; checkSummary = async () => ""');
  await a.run(`install(${JSON.stringify(G)}, 'plugin', 'demo')`);
  assert.equal(a.files.get('demo/main.js'), 'NEW CODE');
  assert.equal(a.c.S.settings.plugins.demo.enabled, false);
});

test('a second removal waits for the first one to finish', async () => {
  const a = app({ state: { gallery: G, enabled: true, data: { days: 1 } } });
  a.run('loadPlugins = async () => {}');
  let saved;
  a.c.persist = () => new Promise(r => { saved = r; });
  const first = a.run("removeItem('plugin', 'demo')");
  await a.run("removeItem('plugin', 'demo')");
  assert.equal(a.files.size, 2); // nothing is deleted while the first one's save is pending
  saved();
  await first;
  assert.equal(a.files.size, 0);
});

test('a scan reports each finished plugin, and one that fails keeps its error', async () => {
  const a = app();
  a.run(`Ext.plugins.push({ id: 'broken', source: 'user', manifest: { ...Ext.plugins[0].manifest, id: 'broken' } });
    S.settings.plugins.broken = { enabled: true };
    runPlugin = async p => { if (p.id === 'broken') throw new Error('no folder'); return [{ name: 'B', path: '/b' }, { name: 'A', path: '/a' }]; };`);
  const steps = await a.run('(async () => { const s = []; const r = await Ext.scan((d, n) => s.push([d, n])); return JSON.stringify([s, r.map(l => [l.id, l.games.map(g => g.name), l.error])]); })()');
  assert.deepEqual(JSON.parse(steps), [[[0, 2], [1, 2], [2, 2]], [['demo', ['A', 'B'], null], ['broken', [], 'no folder']]]);
});

test('adding repositories: many links at once, repeats skipped, unusable ones left in the field', () => {
  const a = app();
  a.run("S.settings.galleries = [DEFAULT_GALLERY]; addRepos('https://github.com/a/one\\nhttps://github.com/b/two, https://github.com/a/one.git\\nnot-a-link http://c.example/x')");
  assert.deepEqual(JSON.parse(a.run('JSON.stringify(S.settings.galleries.slice(1))')), ['https://github.com/a/one', 'https://github.com/b/two']);
  assert.deepEqual(JSON.parse(a.run('JSON.stringify(Ext.ui.repos)')), { text: 'not-a-link\nhttp://c.example/x', bad: true });
  a.run("addRepos('https://github.com/c/three')");
  assert.equal(a.run('Ext.ui.repos.text + Ext.ui.repos.bad'), 'false');
});

test('a plugin may bring a tab of its own, placed before a page lwnchr has', () => {
  const a = app(), bad = tab => a.run(`manifestError(${JSON.stringify({ ...OLD, type: 'pages', tab })})`);
  for (const tab of [undefined, {}, { label: 'News' }, { label: 'News', before: 'explore' }, { before: 'aPageOfANewerLwnchr' }]) assert.equal(bad(tab), '');
  for (const tab of ['News', ['News'], { label: 7 }, { before: 7 }]) assert.match(bad(tab), /^tab must be/);
});

test('a plugin may bring keys, each with an id and a label', () => {
  const a = app(), bad = (keys, type = 'library') => a.run(`manifestError(${JSON.stringify({ ...OLD, type, keys })})`), k = { id: 'wiki', label: 'Open the wiki', key: 'Ctrl+Shift+K' };
  for (const keys of [undefined, [], [k], [{ id: 'a', label: 'A' }]]) assert.equal(bad(keys), '');
  assert.equal(bad([k], 'keys'), '');
  for (const keys of ['W', [7], [{ ...k, id: 'A b' }], [{ id: 'wiki' }], [{ ...k, label: ' ' }], [{ ...k, key: 'Hyper+K' }], [{ ...k, key: 7 }], [k, k], Array.from({ length: 21 }, (_, i) => ({ id: `k${i}`, label: 'K' }))]) assert.match(bad(keys), /^keys must be/);
  assert.match(bad([], 'keys'), /must list its keys/);
});

test('a key of a plugin opens only pages on its hosts, and does nothing once the plugin is off', async () => {
  const a = app(), opened = [], said = [], tabs = [], asked = [];
  Object.assign(a.c, { cur: () => ({ name: 'Glimmerfen', path: '/secret/path' }), gameFacts: g => ({ name: g.name }), openTab: x => tabs.push(x.open), select: () => {}, flash: (text, err) => said.push([text, !!err]), asked });
  a.c.api.open = async url => opened.push(url);
  a.c.S.mode = 'view';
  a.run(`Ext.plugins = [{ id: 'demo', source: 'user', manifest: ${JSON.stringify({ ...OLD, type: 'pages', hosts: ['wiki.example'], keys: [{ id: 'wiki', label: 'Open the wiki', key: 'W' }] })} }];
    runPlugin = async (p, hook, extra) => { asked.push([hook, extra.key, extra.game]); return answer; }; answer = null`);
  const press = async value => { a.run(`answer = ${JSON.stringify(value)}`); await a.run("Ext.runKey('demo:wiki')"); };
  assert.deepEqual(JSON.parse(a.run('JSON.stringify(Ext.keys().map(k => [k.id, k.first, k.label]))')), [['demo:wiki', 'W', 'Open the wiki']]);
  await press({ url: 'https://wiki.example/x', text: 'Opened', tab: true });
  assert.deepEqual([opened, said, tabs, JSON.parse(JSON.stringify(asked))], [['https://wiki.example/x'], [['Opened', false]], ['plugin:demo'], [['key', 'wiki', { name: 'Glimmerfen' }]]]);
  for (const url of ['https://evil.example/?g=Glimmerfen', 'https://wiki.example.evil.example/', 'https://wiki.example@evil.example/', 'file:///etc/passwd']) await press({ url });
  assert.equal(opened.length, 1);
  assert.equal(said.filter(x => x[1]).length, 3); // the file link was dropped before
  a.run("pluginState('demo').enabled = false");
  await press({ url: 'https://wiki.example/y' });
  assert.equal(opened.length, 1);
  assert.equal(a.run('Ext.keys().length'), 0);
});

test('a metadata plugin may list hooks of a newer lwnchr beside one this version has', () => {
  const a = app(), err = provides => a.run(`manifestError(${JSON.stringify({ ...OLD, type: 'metadata', provides })})`);
  assert.equal(err(['details', 'hookOfANewerLwnchr']), '');
  for (const p of [undefined, [], ['hookOfANewerLwnchr'], ['details', 7]]) assert.match(err(p), /^provides must be/);
});

test('a plugin brings the logo, store page and launcher link of a store lwnchr has never heard of', async () => {
  const a = app(), M = { ...OLD, platform: 'newstore', icon: 'M0 0h24v24H0z', storeUrl: 'https://new.example/search?q={name}' };
  const err = m => a.run(`manifestError(${JSON.stringify({ ...M, ...m })})`);
  assert.equal(err({}), '');
  for (const icon of ['M0 0"/><script>', '<svg/>', 7]) assert.match(err({ icon }), /^icon must be/);
  for (const storeUrl of ['http://new.example/{name}', 'https://new.example/', 'javascript:{name}', 7]) assert.match(err({ storeUrl }), /^storeUrl must be/);
  a.run(`Ext.plugins = [{ id: 'demo', source: 'user', manifest: ${JSON.stringify(M)} }];
    runPlugin = async () => [{ id: '1', name: 'A & B', launch: 'newstore://install/1' }, { id: '2', name: 'C', url: 'https://new.example/2', launch: 'file:///bin/sh' }, { id: '3', name: 'D', dlc: true, launch: 'newstore://install/3' }]`);
  const got = JSON.parse(JSON.stringify(await a.run('Ext.owned()')));
  assert.deepEqual(got.map(g => [g.service, g.url, g.launch || '']), [['newstore', 'https://new.example/search?q=A%20%26%20B', 'newstore://install/1'], ['newstore', 'https://new.example/2', ''], ['newstore', 'https://new.example/search?q=D', '']]);
  // A plugin can't point the button of a store lwnchr knows, or of a plugin that is off, somewhere else.
  a.run("Ext.plugins[0].manifest.platform = 'epic'");
  assert.equal(a.run("Ext.storeUrl('epic', 'A')"), '');
  a.run("Ext.plugins[0].manifest.platform = 'newstore'; pluginState('demo').enabled = false");
  assert.equal(a.run("Ext.storeUrl('newstore', 'A')"), '');
  a.run("pluginState('demo').enabled = true");
  // Copies of the built-in plugins from before "launch" still get their Heroic link.
  a.run("runPlugin = async () => [{ id: '1207658924', name: 'Old', platform: 'gog' }]");
  assert.equal((await a.run('Ext.owned()'))[0].launch, 'heroic://launch/gog/1207658924');
});

test("the day's prices come from the first provider that has one, and only for the games asked for", async () => {
  const { run } = app();
  run(`Ext.plugins = [['late', 20], ['first', 10], ['broken', 1]].map(([id, priority]) => ({ id, source: 'builtin', manifest: { id, type: 'metadata', provides: ['prices'], priority } }));
    runPlugin = async p => {
      if (p.id === 'broken') throw new Error('offline');
      return p.id === 'first' ? { 1: { cents: 999, currency: 'EUR' }, 2: { cents: 'x' }, 9: { cents: 5 } } : { 1: { cents: 1 }, 2: { cents: 499 } };
    };`);
  const got = await run("Ext.prices(['1', '2', '3'].map(id => ({ id: 'g' + id, name: 'G', platform: 'steam', steamAppId: id })))");
  assert.deepEqual(Object.entries(got).map(([id, p]) => [id, p.cents, p.currency]), [['g1', 999, 'EUR'], ['g2', 499, 'USD']]);
});

test('a game without a Steam id gets prices only from the providers for its own platform', async () => {
  const { run } = app();
  run(`Ext.plugins = [['steam-store', 'steam'], ['shop', 'gog'], ['any']].map(([id, platform]) => ({ id, source: 'builtin', manifest: { id, platform, type: 'metadata', provides: ['live', 'prices'] } }));
    var asked = [];
    runPlugin = async (p, hook, x) => { asked.push([p.id, hook, JSON.parse(JSON.stringify(x))]); return p.id !== 'shop' ? null : hook === 'live' ? { price: { cents: 500 } } : { 'game:a': { cents: 500 }, 'game:b': { cents: 1 }, 7: { cents: 700 } }; };`);
  const game = { id: 'a', name: 'A', path: 'heroic://launch/gog/1', platform: 'gog' };
  assert.equal((await run(`Ext.live(${JSON.stringify(game)})`)).price.cents, 500);
  // Not B's price: that provider wasn't asked for it. A shortcut called "7" isn't Steam's 7 either.
  const got = await run(`Ext.prices([${JSON.stringify(game)}, { id: 'b', name: 'B', platform: 'local' }, { id: '7', name: 'C', platform: 'local' }])`);
  assert.deepEqual(Object.entries(got).map(([id, p]) => [id, p.cents]), [['a', 500]]);
  assert.deepEqual(JSON.parse(run('JSON.stringify(asked)')), [['shop', 'live', { game: { name: 'A', path: game.path, platform: 'gog' } }],
    ['shop', 'prices', { steamAppIds: [], games: [{ id: 'game:a', name: 'A', path: game.path }] }]]);
  // A Steam game's name and path stay out of the providers of other platforms, and a file's path out of all of them.
  await run(`asked = []; Ext.live({ name: 'S', path: '/home/me/s.sh', platform: 'gog', steamAppId: '7' })`);
  assert.deepEqual(JSON.parse(run('JSON.stringify(asked.map(a => [a[0], a[2].game]))')), [['steam-store', { steamAppId: '7' }], ['shop', { steamAppId: '7', name: 'S', path: '', platform: 'gog' }], ['any', { steamAppId: '7' }]]);
  assert.deepEqual([['gog'], ['local'], [''], ['local', '7']].map(([platform, steamAppId]) => run(`Ext.hasLive(${JSON.stringify({ platform, steamAppId })})`)), [true, false, false, true]);
});

test('a wishlist given as app ids is filled in, with the Steam games added here', async () => {
  const { run } = app();
  run(`Ext.plugins = [['steam', ['items']], ['list', ['wishlist']], ['broken', ['wishlist']]].map(([id, provides]) => ({ id, source: 'builtin', manifest: { id, platform: 'steam', type: 'metadata', provides } }));
    runPlugin = async (p, hook, x) => {
      if (p.id === 'broken') throw new Error('offline');
      return hook === 'items' ? x.steamAppIds.map(id => ({ name: 'Game ' + id, steamAppId: id, image: 'https://x/' + id })) : [{ steamAppId: 7 }, { id: 'z', name: 'Other', service: 'gog' }, { nothing: 1 }];
    };`);
  const got = JSON.parse(JSON.stringify(await run("Ext.wishlist(['7', '9'])")));
  assert.deepEqual(got.map(g => [g.key, g.listed]), [['steam:7', true], ['steam:9', false], ['gog:z', true]]);
  run("Ext.plugins = Ext.plugins.filter(p => p.id !== 'list')");
  await assert.rejects(run('Ext.wishlist([])'), /offline/);
});

test('a store list shows what has arrived while a slow provider is still working, and covers from Steam', async () => {
  const { run } = app();
  run(`Ext.plugins = [['steam', 10], ['slow', 20], ['broken', 30]].map(([id, priority]) => ({ id, source: 'builtin', manifest: { id, platform: id, type: 'metadata', provides: ['search', ...(id === 'steam' ? ['items'] : [])], priority } }));
    runPlugin = async (p, hook) => {
      if (p.id === 'broken') throw new Error('offline');
      if (p.id === 'slow') { await new Promise(r => { go = r; }); return [{ id: 'x', name: 'Two', steamAppId: 2 }]; }
      return hook === 'items' ? [{ name: 'Two', steamAppId: 2, image: 'https://x/2.jpg' }] : [{ name: 'One', steamAppId: 1, image: 'https://x/1.jpg' }];
    }; var go, parts = [];`);
  const all = run("Ext.search('o', l => { parts.push(l.map(g => g.name).join()); if (parts.length === 1) go(); })");
  assert.deepEqual(JSON.parse(JSON.stringify((await all).map(g => [g.name, g.image]))), [['One', 'https://x/1.jpg'], ['Two', 'https://x/2.jpg']]);
  assert.equal(run('parts.join(" | ")'), 'One | One,Two');
});

test('a big screen theme installs from a gallery, takes nothing from the app theme, and removing it follows the app again', async () => {
  const a = app(), theme = { id: 'wall', name: 'Wall', version: '1.0.0', colors: { bg: '#111111' } };
  a.c.api.getJSON = async () => ({ bigThemes: [{ id: 'wall', name: 'Wall', path: 'bigthemes/wall.json', version: '1.0.0' }] });
  a.c.api.getText = async () => JSON.stringify(theme);
  await a.run(`loadGallery(${JSON.stringify(G)}, true)`);
  assert.equal(await a.run(`install(${JSON.stringify(G)}, 'big', 'wall')`), true);
  assert.deepEqual(JSON.parse(a.files.get('wall.json')), theme);
  a.run(`Ext.themes = [{ id: 'dark', theme: { colors: { bg: '#000000', accent: '#0000ff' } } }, { id: 'red', theme: { colors: { accent: '#ff0000' }, bigScreen: { colors: { accent: '#ff0000' } } } }]; S.settings.theme = 'red'; setBigTheme('wall')`);
  const accent = () => a.run("bigStyleOf(bigTheme()).vars['--accent']");
  assert.deepEqual([a.run("bigStyleOf(bigTheme()).vars['--bg']"), accent(), a.c.S.settings.theme], ['#111111', '#0000ff', 'red']);
  await a.run("removeItem('big', 'wall')");
  assert.deepEqual([a.c.S.settings.bigTheme, a.files.has('wall.json'), accent()], [undefined, false, '#ff0000']);
});

test('a plugin that can\'t be deleted says so, and can be removed again', async () => {
  const a = app(), said = [], remove = a.c.api.user.remove;
  a.c.flash = (text, bad) => said.push([text, !!bad]);
  a.run('loadPlugins = async () => {}');
  a.c.api.user.remove = async () => { throw new Error('the file is in use'); };
  await a.run("removeItem('plugin', 'demo')");
  assert.deepEqual(said, [['Remove failed: the file is in use', true]]);
  a.c.api.user.remove = remove;
  await a.run("removeItem('plugin', 'demo')");
  assert.deepEqual([a.files.size, said.at(-1)], [0, ['Removed Demo', false]]);
});

test('a language pack needs an id that numbers and dates can be formatted with', () => {
  const a = app(), check = id => a.run(`langError({ id: '${id}', name: 'L', strings: {} })`);
  for (const id of ['fr', 'pt-BR', 'es-419', 'en-copy', 'en-copy2']) assert.equal(check(id), '');
  for (const id of ['', 'xx-new', 'fr-a1']) assert.match(check(id), /language code/);
  // The ids a new pack gets, one after another.
  a.run('Ext.langs = []');
  for (let i = 0; i < 4; i++) {
    const id = a.run("freeLangId('xx', 'draft')");
    assert.equal(check(id), '', id);
    a.run(`Ext.langs.push({ id: '${id}' })`);
  }
});

test('the plugin frame has no WebRTC, which its CSP doesn\'t block', () => {
  const c = { addEventListener() {}, RTCPeerConnection: class {}, webkitRTCPeerConnection: class {}, RTCDataChannel: class {} };
  c.window = c; c.parent = { postMessage() {} };
  vm.runInNewContext(fs.readFileSync('src/plugin-host.js', 'utf8'), c);
  assert.deepEqual(Object.keys(c).filter(k => /RTC/.test(k)), []);
  assert.ok(c.lwnchr);
});
