'use strict';
/* global LW */
// Runs inside the sandboxed plugin frame. The plugin's code calls lwnchr.register({ scan, owned, ... });
// the host page sends { t: 'run', hook, code, ctx } and gets { t: 'done', value | error } back.
// ctx.fs, ctx.desktop, ctx.icons, ctx.reg, ctx.windows, ctx.fetchJSON, ctx.fetch, ctx.library and ctx.cache are requests to the host, which checks the plugin's permissions.
// The achievements hook also gets ctx.game (the shortcut) and ctx.lang (the language to show names in).
// The stats hook gets ctx.saved, what its last run returned as "save".
// Database hooks get ctx.chart (charts), ctx.query (search), ctx.game (summary) or ctx.id (info).
// Metadata hooks get ctx.game (details, live), ctx.kind (trending), ctx.query (search) or ctx.steamAppIds (items), and ctx.region.
// The key hook gets ctx.key (the id of the key pressed) and ctx.game, or null.
// The playtime hook gets ctx.game. The '__describe' run only loads the code and reports its hooks.

// The CSP of plugin-host.html doesn't cover WebRTC, which would let a plugin send what it reads to any server.
// Every global it has, as WebKit and WebView2 name them differently.
for (const k of Object.getOwnPropertyNames(window)) if (/^(webkit|moz)?RTC/.test(k)) delete window[k];

let plugin = null, lastError = '', seq = 0;
const pending = new Map();
const send = m => parent.postMessage(m, '*');
const call = (fn, args) => new Promise((resolve, reject) => {
  const id = ++seq;
  pending.set(id, { resolve, reject });
  send({ t: 'call', id, fn, args });
});

window.lwnchr = { register: p => { plugin = p; } };
addEventListener('error', e => { lastError = e.message; });

function load(code) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    // Its own function scope, so the plugin's top-level names can't clash with this file's or lib.js's.
    const url = URL.createObjectURL(new Blob([`(function () {\n${code}\n})();`], { type: 'text/javascript' }));
    const done = () => { URL.revokeObjectURL(url); s.remove(); };
    s.src = url;
    s.onload = () => { done(); resolve(); };
    s.onerror = () => { done(); reject(new Error('The plugin code could not be loaded')); };
    document.head.appendChild(s);
  });
}

function makeCtx(c) {
  const sep = c.platform === 'windows' ? '\\' : '/';
  return {
    ...c,
    join: (...parts) => parts.filter(Boolean).join(sep).replace(/([^:])[\\/]{2,}/g, '$1' + sep),
    lines: text => String(text ?? '').split(/\r?\n/).map(s => s.trim()).filter(Boolean),
    fs: {
      read: path => call('fs.read', [path]),
      readBytes: path => call('fs.readBytes', [path]),
      list: path => call('fs.list', [path]),
      exists: path => call('fs.exists', [path]),
      realpath: path => call('fs.realpath', [path]),
      readJSON: async path => { try { return JSON.parse(await call('fs.read', [path])); } catch { return null; } },
    },
    // Linux: { desktop, dataHome, dataDirs, gnome, cinnamon, mate } (the last three are GSettings icon themes). Needs "fs".
    desktop: () => call('desktop', []),
    // Windows: the icons of shortcuts or programs, as JSON text: { path: { target, png (base64) } }. Needs "fs".
    icons: paths => call('icons', [paths]),
    reg: (...args) => call('reg', args),
    windows: { query: kind => call('win', [kind]) },
    // opts: { headers, method: 'GET' | 'POST', body: a string }.
    fetchJSON: (url, opts) => call('fetch', [url, opts?.headers, opts?.method, opts?.body]),
    // Any response: { status, headers, text }. opts.redirect 'manual' returns redirects instead of following them.
    fetch: (url, opts) => call('request', [url, opts?.headers, opts?.method, opts?.body, opts?.redirect]),
    // The user's games, with playtime, sessions and achievements, and the games they own. Needs "library".
    library: () => call('library', []),
    // Values kept for this session only, such as an access token. seconds defaults to an hour, at most a day.
    cache: { get: key => call('cache.get', [key]), set: (key, value, seconds) => call('cache.set', [key, value, seconds]) },
  };
}

addEventListener('message', async e => {
  if (e.source !== parent) return;
  const m = e.data || {};
  if (m.t === 'reply') {
    const p = pending.get(m.id);
    pending.delete(m.id);
    if (p) m.error ? p.reject(new Error(m.error)) : p.resolve(m.value);
    return;
  }
  if (m.t !== 'run') return;
  try {
    await load(m.code);
    if (!plugin) throw new Error(lastError || 'The plugin did not call lwnchr.register()');
    // The hooks it registered go back with every answer, so the host can skip plugins that lack a hook.
    const hooks = Object.keys(plugin).filter(k => typeof plugin[k] === 'function');
    const fn = m.hook === '__describe' ? null : plugin[m.hook];
    send({ t: 'done', hooks, value: typeof fn === 'function' ? await fn.call(plugin, makeCtx(m.ctx)) : null });
  } catch (err) {
    send({ t: 'done', hooks: plugin ? Object.keys(plugin).filter(k => typeof plugin[k] === 'function') : undefined, error: String(err?.message || err) });
  }
});

send({ t: 'ready' });
