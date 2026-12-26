'use strict';
/* global S, LW, Ext, api, xt, esc, svg, flash, persist, renderPanel, setting, secretOf */
// Settings → Data: exports the library, settings and the user's own plugins, themes and languages to one file, and imports it.

// Secret plugin settings by plugin: { id: [keys] }.
const secretKeys = () => Object.fromEntries(Object.entries(S.settings.plugins || {}).filter(([, st]) => st?.config)
  .map(([id, st]) => [id, secretOf(Ext.plugins.find(p => p.id === id)?.manifest, st.config)]));

// The user's own plugins, themes and language packs: { plugins|themes|langs: { relative path: text } }.
async function userFiles() {
  const files = {};
  for (const kind of ['plugins', 'themes', 'langs']) {
    for (const name of await api.user.list(kind)) {
      const paths = kind === 'plugins' ? (await api.user.list(kind, name)).map(f => `${name}/${f}`) : [name];
      for (const path of paths) {
        const text = path.endsWith('.tmp') ? null : await api.user.read(kind, path).catch(() => null); // binary or unreadable: not exported
        if (text != null) (files[kind] ||= {})[path] = text;
      }
    }
  }
  return files;
}

async function exportData() {
  const path = await api.saveFile(`lwnchr-${new Date().toISOString().slice(0, 10)}.json`);
  if (!path) return;
  try {
    const b = LW.makeBackup({ games: S.games, settings: S.settings, files: await userFiles(), app: S.info.version, secretKeys: secretKeys(), secrets: !!Ext.ui.secrets });
    await api.writeJson(path, JSON.stringify(b, null, 2));
    flash(esc(xt('exported', path)));
  } catch (e) {
    flash(esc(xt('exportFailed', e?.message || e)), true);
  }
}

async function pickImport() {
  const path = await api.pick('json');
  if (!path) return;
  const r = LW.readBackup(await api.fs.read(path) || '');
  Ext.ui.import = r.error ? { error: xt({ notJson: 'importNotJson', notBackup: 'importNotBackup', newer: 'importNewer' }[r.error]) } : { backup: r.backup };
  renderPanel();
}

// Applies the picked backup, then reloads so plugins, themes and the language start from the imported state.
async function applyImport(mode) {
  const b = Ext.ui.import?.backup;
  if (!b) return;
  // What a failed import puts back: the library as it was, and each file as it was (or gone, if it is new).
  const before = { games: S.games, settings: S.settings }, undo = [];
  try {
    if (mode === 'replace') {
      const sep = S.info.platform === 'windows' ? '\\' : '/';
      await api.writeJson(`${S.info.data_dir}${sep}library-before-import.json`, JSON.stringify({ games: S.games, settings: S.settings }, null, 2));
    }
    // Plugins the backup overwrites don't get this computer's keys: their code comes from the file.
    const keys = secretKeys();
    for (const id of LW.backupIds(b.files, 'plugins')) delete keys[id];
    const have = {};
    for (const kind of ['plugins', 'themes', 'langs']) have[kind] = new Set(await api.user.list(kind));
    // Merge installs a plugin only where none is installed. Settings left behind by a removed plugin of that id
    // (its keys too) belong to other code, so the backup's settings for it are used instead.
    const settingsHere = { ...S.settings, plugins: { ...S.settings.plugins } };
    if (mode === 'merge') for (const id of LW.backupIds(b.files, 'plugins')) if (!have.plugins.has(id)) delete settingsHere.plugins[id];
    // A plugin whose code here is the user's own copy, and whose files this import doesn't write, keeps its own
    // settings: the backup's for that id were made for other code (usually the built-in one).
    const imported = LW.backupIds(b.files, 'plugins').filter(id => mode === 'replace' || !have.plugins.has(id));
    const from = { ...b, settings: JSON.parse(JSON.stringify(b.settings || {})) };
    for (const p of Ext.plugins) {
      const st = p.source === 'user' && !imported.includes(p.id) && from.settings.plugins?.[p.id];
      if (!st) continue;
      const mine = S.settings.plugins?.[p.id]?.config;
      if (mine) st.config = JSON.parse(JSON.stringify(mine)); else delete st.config;
    }
    // Whoever imports accepts the plugins' data usage policies themselves.
    for (const st of Object.values(from.settings.plugins || {})) delete st?.policy;
    // Where a plugin came from goes with its files: without them, this computer's record stays, so a later Update
    // can't treat another gallery's code as the source of the keys saved here.
    for (const [id, st] of Object.entries(from.settings.plugins || {})) {
      if (imported.includes(id) || !st || typeof st !== 'object') continue;
      const here = S.settings.plugins?.[id]?.gallery;
      if (here) st.gallery = here; else delete st.gallery;
    }
    // Settings first, so a plugin the backup turns off is off before its files exist.
    const r = LW.applyBackup({ games: S.games, settings: settingsHere }, from, mode, keys);
    // Until their files are written, plugins whose code comes from the backup are off: a restart in between can't
    // hand the backup's settings (keys too) to the code that was here.
    const staged = { ...r.settings, plugins: { ...r.settings.plugins } };
    for (const id of LW.backupIds(b.files, 'plugins')) if (mode === 'replace' || !have.plugins.has(id)) staged.plugins[id] = { ...staged.plugins[id], enabled: false };
    S.games = r.games;
    S.settings = staged;
    await persist();
    for (const kind of ['plugins', 'themes', 'langs']) {
      // plugin.json goes last, so a plugin cut short has no manifest and doesn't run.
      const files = Object.entries(b.files[kind] || {}).sort(([a], [z]) => a.endsWith('/plugin.json') - z.endsWith('/plugin.json'));
      for (const [path, text] of files) {
        const top = kind === 'plugins' ? path.split('/')[0] : path;
        if (mode === 'merge' && have[kind].has(top)) continue;
        if (!have[kind].has(top)) { if (!undo.some(u => u.kind === kind && u.remove === top)) undo.push({ kind, remove: top }); }
        else { const text = await api.user.read(kind, path); undo.push(text == null ? { kind, remove: path } : { kind, path, text }); }
        await api.user.write(kind, path, text);
      }
    }
    S.settings = r.settings;
    await persist();
    location.reload();
  } catch (e) {
    for (const u of undo.reverse()) {
      try { if (u.remove) await api.user.remove(u.kind, u.remove); else if (u.text != null) await api.user.write(u.kind, u.path, u.text); } catch { /* best effort */ }
    }
    S.games = before.games; S.settings = before.settings;
    await persist().catch(() => {});
    Ext.ui.import = { ...Ext.ui.import, failed: String(e?.message || e) };
    renderPanel();
  }
}

function dataHtml() {
  const imp = Ext.ui.import, b = imp?.backup;
  const count = kind => b ? LW.backupIds(b.files, kind).length : 0;
  const summary = b && xt('importSummary', b.games.length, count('plugins'), count('themes'), count('langs'),
    b.exported ? new Date(b.exported).toLocaleDateString(S.settings.lang, { dateStyle: 'medium' }) : '?', b.app || '?');
  return `<p class="set-intro">${esc(xt('dataNote'))}</p>
    ${setting(xt('exportTitle'), `<label class="check"><input type="checkbox" id="ext-secrets" ${Ext.ui.secrets ? 'checked' : ''}> ${esc(xt('includeSecrets'))}</label>
      ${Ext.ui.secrets ? `<p class="note warn">${svg('warn')}<span>${esc(xt('secretsWarn'))}</span></p>` : ''}
      <div class="field"><button class="btn primary" data-act="ext-export">${svg('external')}${esc(xt('exportBtn'))}</button></div>`)}
    ${setting(xt('importTitle'), `<div class="field"><button class="btn" data-act="ext-import">${svg('folder')}${esc(xt('importBtn'))}</button></div>
      ${imp?.error ? `<p class="note ext-warn">${esc(imp.error)}</p>` : ''}
      ${b ? `<div class="import-box">
        <p>${esc(summary)}</p>
        ${b.secrets ? '' : `<p class="note">${esc(xt('importNoSecrets'))}</p>`}
        <p class="note">${esc(xt('importMergeNote'))}</p>
        <p class="note">${esc(xt('importReplaceNote'))}</p>
        ${imp.failed ? `<p class="note ext-warn">${esc(xt('importFailed', imp.failed))}</p>` : ''}
        <div class="ext-actions"><button class="btn" data-act="ext-import-cancel">${esc(xt('cancel'))}</button>
          <button class="btn" data-act="ext-import-apply" data-mode="merge">${esc(xt('importMerge'))}</button>
          <button class="btn primary" data-act="ext-import-apply" data-mode="replace">${esc(xt('importReplace'))}</button></div>
      </div>` : ''}`)}`;
}
