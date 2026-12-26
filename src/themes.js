'use strict';
/* global S, LW, Ext, Big, api, $, t, xt, esc, svg, src, save, saveSoon, render, renderPanel, renderStore, applyAccent, setOpt, galleryVersion, metaLine */
// The theme in use, the wallpaper, and the Themes section of Settings. extensions.js loads the theme files into Ext.themes.

let themeVars = [];
const currentTheme = () => Ext.themes.find(x => x.id === S.settings.theme) || Ext.themes.find(x => x.id === 'dark') || { theme: {} };

function applyTheme() {
  const root = document.documentElement, main = $('main');
  const st = LW.themeStyle(currentTheme().theme, { nav: S.settings.nav, noPanel: !!S.settings.hidePanel });
  S.theme = { tabs: st.tabs, icons: st.icons }; // nav.js and svg() read them
  for (const k of themeVars) root.style.removeProperty(k);
  themeVars = Object.keys(st.vars);
  for (const [k, v] of Object.entries(st.vars)) root.style.setProperty(k, v);
  Object.assign(root.dataset, st.attrs);
  root.style.colorScheme = st.scheme;
  Object.assign(main.style, { gridTemplateAreas: st.grid.areas, gridTemplateColumns: st.grid.columns, gridTemplateRows: st.grid.rows });
  ($('#theme-css') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'theme-css' }))).textContent = st.css;
  // A custom accent from Settings wins over the theme's.
  if (S.settings.accent) applyAccent(S.settings.accent);
  applyWallpaper();
}

// The wallpaper in use: the user's own picture, the theme's, or null. Values set in Settings replace the theme's.
// settings.wallpaper: { mode: 'theme' | 'image' | 'none', image, dim, blur, panels }.
function currentWallpaper() {
  const own = S.settings.wallpaper || {};
  if (own.mode === 'none') return null;
  if (own.mode === 'image') return LW.wallpaper(own, typeof own.image === 'string' && own.image ? `url(${JSON.stringify(src(own.image))})` : '');
  const { mode, image, ...values } = own;
  return LW.wallpaper({ ...currentTheme().theme.wallpaper, ...values });
}
function applyWallpaper() {
  const w = currentWallpaper(), root = document.documentElement;
  $('#wallpaper').hidden = !w;
  $('#wallpaper > i').style.backgroundImage = w?.image || '';
  root.toggleAttribute('data-wallpaper', !!w);
  for (const [, name] of LW.WALLPAPER) if (w) root.style.setProperty(name, w.vars[name]); else root.style.removeProperty(name);
  Big.style();
}
function setWallpaper(change) {
  S.settings.wallpaper = { ...S.settings.wallpaper, ...change };
  applyWallpaper(); saveSoon();
}
Ext.wallpaperForm = () => {
  const own = S.settings.wallpaper || {}, mode = own.mode || 'theme', w = currentWallpaper();
  return `<select class="input" id="wp-mode">${[['theme', 'wpTheme'], ['image', 'wpImage'], ['none', 'wpNone']].map(([k, l]) => `<option value="${k}" ${mode === k ? 'selected' : ''}>${esc(xt(l))}</option>`).join('')}</select>
    <p class="note">${esc(xt(mode === 'theme' && !w ? 'wpNoTheme' : 'wpNote'))}</p>
    ${mode === 'image' ? setOpt(xt('wpPath'), `<div class="field"><input class="input" id="wp-image" value="${esc(own.image)}" placeholder="https://… or /path/to/image.jpg"><button class="btn" data-act="ext-wp-pick" aria-label="${esc(t('browse'))}">${svg('folder')}</button></div>`, 'wp-image') : ''}
    ${w ? `<div class="opt-row">${LW.WALLPAPER.map(([k, name, min, max]) => setOpt(xt(`wp${k[0].toUpperCase()}${k.slice(1)}`),
      `<input type="range" id="wp-${k}" data-wp="${k}" min="${min}" max="${max}" value="${parseFloat(w.vars[name])}">`, `wp-${k}`)).join('')}</div>` : ''}`;
};
document.addEventListener('input', e => { if (e.target.dataset.wp) setWallpaper({ [e.target.dataset.wp]: +e.target.value }); });
document.addEventListener('change', e => {
  if (e.target.id === 'wp-mode') { setWallpaper({ mode: e.target.value }); renderPanel(); }
  if (e.target.id === 'wp-image') { setWallpaper({ image: e.target.value.trim() }); renderPanel(); }
});

// The user's choice between the sidebar and the bar of tabs. It is only kept while it differs from the theme's own.
function setNav(want) {
  if ((LW.themeStyle(currentTheme().theme).attrs.sidebar === 'hidden' ? 'bar' : 'sidebar') === want) delete S.settings.nav; else S.settings.nav = want;
  applyTheme(); save(); render();
  if (S.main !== 'library') renderStore();
}

function setTheme(id) {
  S.settings.theme = id;
  delete S.settings.accent;
  // Your own picture stays; changes to the last theme's wallpaper don't.
  if (S.settings.wallpaper?.mode !== 'image') delete S.settings.wallpaper;
  document.documentElement.style.removeProperty('--accent');
  applyTheme(); save(); render();
}

/* ---------- the Themes section ---------- */
// The main window in miniature, in a theme's own colors, corners and layout. Colors the theme leaves out are Dark's.
function themeShot(th) {
  const dark = Ext.themes.find(x => x.id === 'dark')?.theme.colors;
  const st = LW.themeStyle({ ...th, colors: { ...dark, ...th.colors } }), size = v => v.replace(/var\(--(side|panel)-(w|h)\)/g, (_, a) => a === 'side' ? '24%' : '34%');
  const css = [...Object.entries(st.vars).filter(([k]) => !k.startsWith('--font')), ['grid-template-areas', st.grid.areas], ['grid-template-columns', size(st.grid.columns)], ['grid-template-rows', size(st.grid.rows)]];
  if (st.wallpaper) css.push(['background-image', st.wallpaper.image], ['background-size', 'cover'], ['--shot-glass', st.wallpaper.vars['--glass']]);
  return `<span class="shot" aria-hidden="true" style="${esc(css.map(([k, v]) => `${k}:${v}`).join(';'))}">
    <span class="shot-side"${st.attrs.sidebar === 'hidden' ? ' hidden' : ''}><i></i><i class="on"></i><i></i></span><span class="shot-nav"${st.attrs.sidebar === 'hidden' ? '' : ' hidden'}><i class="on"></i><i></i><i></i></span><span class="shot-list"><i></i><i class="on"></i><i></i></span><span class="shot-panel"><i></i><i></i><b></b></span></span>`;
}
// Theme choices for setup.
Ext.themePicks = () => `<div class="theme-picks">${Ext.themes.map(x => `<button class="theme-pick ${currentTheme().id === x.id ? 'on' : ''}" data-act="ext-use" data-id="${esc(x.id)}" aria-pressed="${currentTheme().id === x.id}">${themeShot(x.theme)}<span>${esc(x.theme.name)}</span></button>`).join('')}</div>`;

function themeCard(x) {
  const th = x.theme, active = currentTheme().id === x.id;
  const tag = x.source === 'builtin' ? xt('builtin') : x.overrides ? xt('overrides') : xt('userItem');
  const newer = galleryVersion('theme', x.id);
  return `<div class="ext ${active ? 'active' : ''}">
    ${themeShot(th)}
    <div class="ext-h"><b>${esc(th.name)}</b><span class="tag">${esc(tag)}</span>
      ${active ? `<span class="tag on">${esc(xt('inUse'))}</span>` : `<button class="btn sm" data-act="ext-use" data-id="${esc(x.id)}">${esc(xt('use'))}</button>`}</div>
    ${th.description ? `<p class="ext-d">${esc(th.description)}</p>` : ''}
    ${metaLine(th)}
    <div class="ext-actions">
      <button class="btn" data-act="ext-edit" data-kind="theme" data-id="${esc(x.id)}">${svg('edit')}${esc(xt('edit'))}</button>
      <button class="btn" data-act="ext-dup" data-kind="theme" data-id="${esc(x.id)}">${svg('copy')}${esc(xt('duplicate'))}</button>
      ${newer && LW.isNewer(newer.version, th.version) ? `<button class="btn primary" data-act="ext-update" data-kind="theme" data-id="${esc(x.id)}">${esc(xt('update', newer.version))}</button>` : ''}
      ${x.source === 'user' ? `<button class="btn" data-act="ext-remove" data-kind="theme" data-id="${esc(x.id)}">${svg('deleting')}${esc(x.overrides ? xt('reset') : xt('remove'))}</button>` : ''}
    </div>
  </div>`;
}
