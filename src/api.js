'use strict';
/* global LW */
// window.api: everything the UI needs from the system, on top of Tauri.
// Rust (src-tauri/src/lib.rs) only does the privileged parts; Wine/Proton command building lives here so it shares
// lib.js with the tests. Library scanning and metadata fetching live in plugins (extensions.js).

const T = window.__TAURI__;
const invoke = (cmd, args) => T.core.invoke(cmd, args);
let INFO, infoP; // filled by api.info()
const WIN = () => INFO?.platform === 'windows';
const MAC = () => INFO?.platform === 'macos';
const join = (...parts) => parts.filter(Boolean).join(WIN() ? '\\' : '/').replace(/([^:])[\\/]{2,}/g, '$1' + (WIN() ? '\\' : '/'));
const dirname = p => p.replace(/[\\/][^\\/]*$/, '');
const isAbs = p => /^([a-z]:[\\/]|\\\\|\/)/i.test(p);

const fsRead = path => invoke('fs_read', { path });
const fsReadBytes = async path => { const b = await invoke('fs_read_bytes', { path }); return b && new Uint8Array(b); };
const fsList = path => invoke('fs_list', { path });
const exists = path => invoke('fs_exists', { path });
const which = cmd => invoke('which', { cmd });

/* ---------- web requests ---------- */
// Metadata (artwork, store charts, prices) comes from metadata plugins, which fetch through getJSON via the plugin host.
// The HTTP plugin may reach any https host; extensions.js limits each plugin to the hosts in its manifest.
// Wikimedia refuses a bare name, so the agent names the project page (never anything about the user).
const agent = () => `lwnchr/${INFO?.version || '1'} (+https://github.com/ChoiceZero/lwnchr)`;
// The whole request, body included, must finish in 30 s: the HTTP plugin cancels the body read too when this fires.
// AbortSignal.timeout is missing from older macOS WebKit; a timer does the same.
const deadline = () => {
  if (AbortSignal.timeout) return AbortSignal.timeout(30000);
  const c = new AbortController();
  setTimeout(() => c.abort(new DOMException('The request took longer than 30 seconds', 'TimeoutError')), 30000);
  return c.signal;
};
async function getJSON(url, headers = {}) {
  const r = await T.http.fetch(url, { headers: { ...headers, 'User-Agent': agent() }, connectTimeout: 10000, signal: deadline() });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}
// One request that never follows redirects: { status, headers (lowercase names), text }. The plugin host follows
// redirects itself, so it can check every hop against the plugin's hosts.
// signal (optional) ends the request early, as when the plugin run that asked for it ends.
async function request(url, { headers = {}, method = 'GET', body, signal } = {}) {
  const stop = signal ? LW.anySignal([signal, deadline()]) : deadline();
  const r = await T.http.fetch(url, { method, body, headers: { ...headers, 'User-Agent': agent() }, connectTimeout: 10000, maxRedirections: 0, signal: stop });
  // Read in chunks and stop at 16 MiB, so a huge response is never held in memory whole.
  const chunks = [], reader = r.body?.getReader();
  let size = 0;
  for (let c; reader && !(c = await reader.read()).done;) {
    size += c.value.byteLength;
    if (size > 16 << 20) { reader.cancel().catch(() => {}); throw new Error('The response is larger than 16 MiB'); }
    chunks.push(c.value);
  }
  const bytes = new Uint8Array(size);
  chunks.reduce((at, c) => (bytes.set(c, at), at + c.byteLength), 0);
  const text = new TextDecoder().decode(bytes);
  return { status: r.status, headers: Object.fromEntries([...r.headers].map(([k, v]) => [k.toLowerCase(), v])), text };
}

/* ---------- Steam folders (for Proton discovery; library scanning lives in plugins/) ---------- */
async function steamRoots() {
  const h = INFO.home;
  const list = WIN()
    ? [LW.parseRegQuery(await invoke('win_query', { kind: 'reg', args: ['HKCU\\Software\\Valve\\Steam', '/v', 'SteamPath'] }))[0]?.SteamPath?.replace(/\//g, '\\'), 'C:\\Program Files (x86)\\Steam']
    : MAC() ? [`${h}/Library/Application Support/Steam`]
    : [`${h}/.local/share/Steam`, `${h}/.steam/steam`, `${h}/.var/app/com.valvesoftware.Steam/.local/share/Steam`];
  const out = [];
  for (const p of list) if (p && await exists(p)) out.push(p);
  return out;
}

/* ---------- Wine / Proton (Linux) ---------- */
// Wine and every Proton build Steam or the user installed (including GE-Proton in compatibilitytools.d).
async function compatTools() {
  if (INFO.platform !== 'linux') return { tools: [], umu: false };
  const tools = [];
  if (await which('wine')) tools.push({ id: 'wine', label: 'Wine' });
  const dirs = [];
  for (const r of await steamRoots()) dirs.push(join(r, 'steamapps', 'common'), join(r, 'compatibilitytools.d'));
  dirs.push(`${INFO.home}/.steam/root/compatibilitytools.d`, '/usr/share/steam/compatibilitytools.d');
  const seen = new Set();
  for (const d of dirs) {
    for (const name of await fsList(d)) {
      const dir = join(d, name);
      const real = await invoke('fs_realpath', { path: dir });
      if (seen.has(real) || !await exists(join(dir, 'proton'))) continue;
      seen.add(real);
      tools.push({ id: `proton:${dir}`, label: name });
    }
  }
  return { tools, umu: !!await which('umu-run') };
}

// Wrap a command in the chosen compatibility layer.
// c: { tool: 'native' | 'wine' | 'proton:<dir>', env?, wrapper?: argv, args?: argv, prefix? } (a Proton profile, or just a tool).
// Each shortcut gets its own prefix unless the profile names a shared one (a name, or an absolute path).
async function withCompat(cmd, args, c, id) {
  const tool = c?.tool;
  if (INFO.platform !== 'linux' || !tool || tool === 'native') return { cmd, args, env: {} };
  const prefix = c.prefix && isAbs(c.prefix) ? c.prefix
    : join(INFO.data_dir, 'prefixes', String(c.prefix || id).replace(/[^\w-]/g, '') || String(id));
  args = [...args, ...(c.args || [])];
  let run;
  if (tool === 'wine') run = { cmd: 'wine', args: [cmd, ...args], env: { WINEPREFIX: prefix } };
  else {
    const dir = tool.startsWith('proton:') && tool.slice(7);
    if (!dir || !await exists(join(dir, 'proton'))) return { error: 'Compatibility tool not found' };
    // umu-run sets up the Steam runtime Proton expects; plain `proton run` is the fallback.
    if (await which('umu-run')) run = { cmd: 'umu-run', args: [cmd, ...args], env: { WINEPREFIX: prefix, PROTONPATH: dir, GAMEID: 'umu-default' } };
    else {
      const [steam] = await steamRoots();
      run = { cmd: join(dir, 'proton'), args: ['run', cmd, ...args], env: { STEAM_COMPAT_DATA_PATH: prefix, STEAM_COMPAT_CLIENT_INSTALL_PATH: steam || '' } };
    }
  }
  // A wrapper such as `gamemoderun` or `gamescope -f --` goes in front; the profile's variables win.
  const [w, ...wargs] = c.wrapper || [];
  if (w) run = { ...run, cmd: w, args: [...wargs, run.cmd, ...run.args] };
  return { ...run, env: { ...run.env, ...c.env }, prefix };
}

const win = () => T.window.getCurrentWindow();
let onFull = () => {};

window.api = {
  async load() {
    const empty = { games: [], settings: { lang: 'en' } };
    const data = JSON.parse(await invoke('store_load') || 'null') || {};
    // Fill in missing settings so a hand-edited or older file can't break the UI.
    return { games: Array.isArray(data.games) ? data.games : [], settings: { ...empty.settings, ...data.settings } };
  },
  save: data => invoke('store_save', { data: JSON.stringify(data, null, 2) }),
  // Export: a save dialog for a .json file, then the write.
  saveFile: name => T.dialog.save({ defaultPath: name, filters: [{ name: 'lwnchr export', extensions: ['json'] }] }).then(p => p || null),
  writeJson: (path, text) => invoke('export_write', { path, text }),

  async pick(kind) {
    const filters = kind === 'json' ? [{ name: 'lwnchr export', extensions: ['json'] }]
      : kind === 'image' ? [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'ico'] }]
      : kind === 'exe' && WIN() ? [{ name: 'Programs', extensions: ['exe', 'bat', 'cmd', 'lnk', 'url'] }, { name: 'All files', extensions: ['*'] }]
      : [];
    return (await T.dialog.open({ multiple: false, directory: false, filters })) || null;
  },

  // g: { id, path, args?: argv for path, emulator?: { path, args }, compat?: see withCompat, lang?: a language code for the program }
  async launch({ id, path, args: argv, emulator, compat, lang }) {
    try {
      if (!path) return { error: 'No path set' };
      if (WIN() && /^shell:AppsFolder\\/i.test(path)) {
        await invoke('open_uri', { uri: path });
        return { tracked: false };
      }
      if (!emulator && LW.isUri(path)) { await invoke('open_uri', { uri: path }); return { tracked: false }; }
      if (emulator && !emulator.path) return { error: 'Emulator path not set' };
      const cmd = emulator ? emulator.path : path;
      const args = emulator ? LW.splitArgs(emulator.args || '"{rom}"', { rom: path }) : argv || [];
      let run = await withCompat(cmd, args, compat, id);
      if (run.error) return run;
      // The game's language goes first, so a Proton profile that sets LANG itself still wins.
      run = { ...run, env: { ...LW.localeEnv(lang), ...run.env } };
      // A macOS .app is a folder: `open -W` starts it and waits, so playtime is still tracked.
      if (MAC() && /\.app\/?$/i.test(run.cmd)) run = { ...run, cmd: '/usr/bin/open', args: ['-W', '-a', run.cmd, ...(run.args.length ? ['--args', ...run.args] : [])] };
      // Games expect to start in their own folder, even when Wine, Proton or a wrapper is the program.
      const cwd = isAbs(cmd) ? dirname(cmd) : null;
      // Only a plain file falls back to "open with the default app"; emulators and Proton report errors.
      const tracked = await invoke('launch', { req: { id, cmd: run.cmd, args: run.args, env: run.env, cwd, prefix: run.prefix || null, open_fallback: !emulator && run.cmd === path } });
      return { tracked };
    } catch (e) {
      return { error: String(e) };
    }
  },

  // Memoized: other calls made at startup wait on it instead of reading INFO too early.
  info: () => infoP ??= Promise.all([invoke('sys_info'), T.app.getVersion(), T.app.getTauriVersion()])
    .then(([sys, version, tauri]) => (INFO = { ...sys, version, tauri })),

  // Primitives for the plugin host (extensions.js), which checks each plugin's permissions before calling them.
  fs: { read: fsRead, readBytes: fsReadBytes, list: fsList, exists, realpath: path => invoke('fs_realpath', { path }) },
  winQuery: (kind, args) => invoke('win_query', { kind, args }),
  getJSON,
  request,
  async getText(url) {
    const r = await T.http.fetch(url, { headers: { 'User-Agent': agent() }, connectTimeout: 10000, signal: deadline() });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.text();
  },
  user: {
    list: (kind, path) => invoke('user_list', { kind, path: path ?? null }),
    read: (kind, path) => invoke('user_read', { kind, path }),
    write: (kind, path, text) => invoke('user_write', { kind, path, text }),
    remove: (kind, name) => invoke('user_remove', { kind, name }),
  },
  compat: () => api.info().then(compatTools),
  desktop: () => invoke('desktop_query'),

  fileSrc: path => T.core.convertFileSrc(path),
  open: url => invoke('open_link', { url }),
  close: () => win().close(),
  // Tauri waits for cb (a promise is fine) and then closes the window.
  onClose: cb => win().onCloseRequested(async () => { try { await cb(); } catch { /* close anyway */ } }),
  minimize: () => win().minimize(),
  maximize: () => win().toggleMaximize(),
  // Without an argument it toggles.
  async fullscreen(on) {
    on ??= !await win().isFullscreen();
    await win().setFullscreen(on);
    onFull(on);
  },
  onFullscreen: cb => { onFull = cb; },
  // lwnchr:// links: onLink says one arrived, takeLink hands it over once (null when there is none).
  takeLink: () => invoke('link_take'),
  onLink: cb => T.event.listen('link', cb),
  onExit: cb => T.event.listen('game-exited', e => cb(e.payload)),
  onDrop: cb => T.webview.getCurrentWebview().onDragDropEvent(e => { if (e.payload.type === 'drop' && e.payload.paths?.length) cb(e.payload.paths); }),
};
