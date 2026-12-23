'use strict';
/* global S, LW, Ext, Db, Offers, Stats, ICON, PLATS, LIB_TABS, TYPE_ICON, dbPlugin, offerPlugin, $, t, xt, esc, svg, platIcon, platLabel, openMain, renderList, appsSide, sideNotes, ask, forget, layout */
// The way around lwnchr: the sidebar, or a bar of tabs in its place, and the pages that plugins of type "pages" add.
// The theme says which of the two shows, which tabs there are and in what order (LW.navTabs); the user's choice in
// Settings → Themes wins (settings.nav). The bar shows less: platforms are a filter above the list, and app categories one in Apps.

const barNav = () => document.documentElement.dataset.sidebar === 'hidden';
const pluginById = id => Ext.plugins.find(p => p.id === id);
const PAGE_LOOK = { library: ['tabLibrary', 'gamepad'], apps: ['tabApps', 'grid'], owned: ['tabOwned', 'store'], explore: ['tabExplore', 'trend'], wishlist: ['tabWish', 'heart'], offers: ['x:tabOffers', 'gift'], db: ['x:tabDb', 'database'], stats: ['x:tabStats', 'stats'] };

// Platforms the user owns games on that aren't installed. They show with the others even when the library has none of their games.
let ownedPlats = [];
async function loadOwnedPlats() {
  const gen = S.gen, found = await Ext.ownedPlats();
  if (gen === S.gen) { ownedPlats = found; if (S.main === 'library') renderList(); else renderSide(); }
}

// How many games of each platform the library shows.
function platCounts() {
  const n = Object.fromEntries(ownedPlats.map(p => [p, 0]));
  for (const g of S.games) if (!g.hidden) { const p = LW.platformOf(g) || 'local'; n[p] = (n[p] || 0) + 1; }
  return n;
}
const platsIn = counts => [...PLATS, ...Object.keys(counts).filter(p => !PLATS.includes(p))].filter(p => p in counts);

// The tabs on now. A page shared by plugins (Offers, Database) goes when each of them has a tab of its own.
function shownTabs(platforms) {
  const shared = list => list.some(p => !p.manifest.tab), on = { offers: shared(Ext.offerPlugins()), db: shared(Ext.dbPlugins()), stats: Stats.on() };
  const order = barNav() ? ['library', 'apps', 'owned', 'explore', 'wishlist', 'db', 'offers', 'stats'] : ['explore', 'owned', 'wishlist', 'offers', 'stats', 'library', 'apps', 'db'];
  return LW.navTabs(order.filter(k => on[k] ?? true), Ext.tabPlugins().map(p => ({ id: p.id, before: p.manifest.tab?.before, auto: p.manifest.type === 'pages' || !!p.manifest.tab })), S.theme?.tabs, platforms);
}
// Tabs that open one platform, list or plugin of a page that others share.
const narrow = x => !!(x.platform || x.list || x.open.includes(':'));
function tabOn(x, all) {
  if (!narrow(x)) return S.main === x.open && !all.some(y => narrow(y) && tabOn(y, all));
  if (x.open === 'library') return S.main === 'library' && S.filter === (x.platform || 'all') && S.lib === (x.list || 'all');
  const p = pluginById(x.open.slice(7));
  return p.manifest.type === 'offers' ? S.main === 'offers' && offerPlugin() === p : p.manifest.type === 'database' ? S.main === 'db' && dbPlugin() === p : S.main === x.open;
}
function tabLook(x) {
  const m = x.open.includes(':') && pluginById(x.open.slice(7)).manifest, [label, icon] = PAGE_LOOK[x.open] || [];
  const own = m ? (m.tab?.label || m.name).slice(0, 40) : x.platform ? platLabel(x.platform) : x.list ? t(LIB_TABS[x.list][0]) : label.startsWith('x:') ? xt(label.slice(2)) : t(label);
  return { label: x.label || own, icon: Object.hasOwn(ICON, x.icon) ? svg(x.icon) : (m ? platIcon(m.platform) : x.platform && platIcon(x.platform)) || svg(m ? TYPE_ICON[m.type] : { favs: 'star', tags: 'tag', hidden: 'hide' }[x.list] || icon) };
}
function openTab(x) {
  const p = x.open.includes(':') && pluginById(x.open.slice(7)), type = p && p.manifest.type;
  if (type === 'offers') { Object.assign(Offers, { id: p.id, q: '', when: '', shop: '' }); return openMain('offers'); }
  if (type === 'database') { Object.assign(Db, { id: p.id, chart: '', q: '', open: '' }); return openMain('db'); }
  // The whole library, when one of its narrower tabs was open; otherwise it stays on the platform the user filtered by.
  if (x.open === 'library' && (narrow(x) || navShown.some(y => y.open === 'library' && narrow(y) && tabOn(y, navShown)))) Object.assign(S, { filter: x.platform || 'all', lib: x.list || 'all' });
  openMain(x.open);
}

let navShown = []; // the tabs as last drawn; data-i counts in it
function renderSide() {
  const counts = platCounts(), plats = platsIn(counts), bar = barNav();
  if (S.filter !== 'all' && !(S.filter in counts)) S.filter = 'all';
  const tabs = navShown = shownTabs(plats), at = document.activeElement?.closest?.('#tabs [data-i]')?.dataset.i;
  const plugins = `data-act="plugins" data-ext-tab="gallery" title="${esc(t('officialPlugins'))}"`, scan = `data-act="libraries" title="${esc(t('scanLibs'))}"`;
  $('#nav').hidden = !bar;
  $('#side').innerHTML = bar ? '' : `${tabs.map((x, i) => ['library', 'apps', 'db'].includes(x.open) && !narrow(x) ? '' : sideTab(x, i, tabs)).join('')}
    <div class="side-h">${t('libraries')}</div>
    ${sideLib('all', t('all'), Object.values(counts).reduce((a, b) => a + b, 0))}
    ${plats.map(p => sideLib(p, platLabel(p), counts[p])).join('')}
    ${tabs.some(x => x.open === 'apps') ? appsSide() : ''}${tabs.some(x => x.open === 'db') ? Db.side() : ''}
    <button class="side-item add" ${plugins}>${svg('plugins')}<span>${esc(t('officialPlugins'))}</span></button>
    <button class="side-item scan ${S.mode === 'libraries' ? 'on' : ''}" ${scan}>${svg('refresh')}<span>${t('scanLibs')}</span></button>${sideNotes()}`;
  $('#tabs').innerHTML = !bar ? '' : tabs.map((x, i) => {
    const on = tabOn(x, tabs);
    return `<button class="mtab ${on ? 'on' : ''}" role="tab" aria-selected="${on}" aria-controls="${x.open === 'library' ? 'lib-panel' : 'store'}" tabindex="${on ? 0 : -1}" data-act="nav-tab" data-i="${i}">${tabLook(x).icon}<span>${esc(tabLook(x).label)}</span></button>`;
  }).join('');
  if (at !== undefined) $(`#tabs [data-i="${at}"]`)?.focus(); // an app list that just loaded redraws the tabs under the arrow keys
  $('#nav-acts').innerHTML = !bar ? '' : `${sideNotes()}<button class="icon-btn" ${plugins} aria-label="${esc(t('officialPlugins'))}">${svg('plugins')}</button><button class="icon-btn" ${scan} aria-label="${esc(t('scanLibs'))}">${svg('refresh')}</button>`;
  $('#plat').hidden = !bar;
  $('#plat').ariaLabel = t('filterPlatform');
  $('#plat').innerHTML = `<option value="all">${esc(t('allPlatforms'))}</option>` + plats.map(p => `<option value="${esc(p)}" ${S.filter === p ? 'selected' : ''}>${esc(platLabel(p))}</option>`).join('');
}
function sideTab(x, i, tabs) {
  const { label, icon } = tabLook(x);
  return `<button class="side-item ${tabOn(x, tabs) ? 'on' : ''}" data-act="nav-tab" data-i="${i}">${icon}<span>${esc(label)}</span></button>`;
}
const sideLib = (id, label, n) => `<button class="side-item ${S.main === 'library' && S.filter === id && !navShown.some(x => narrow(x) && tabOn(x, navShown)) ? 'on' : ''}" data-act="filter" data-filter="${esc(id)}">${id === 'all' ? svg('gamepad') : platIcon(id)}<span>${esc(label)}</span><span class="n">${n}</span></button>`;

// Shows the open page and marks it in the navigation. The page itself is drawn by renderList or renderStore.
function renderTabs() {
  renderSide();
  const store = S.main !== 'library';
  document.documentElement.dataset.main = S.main.split(':')[0]; // for the CSS of themes
  $('#lib-panel').hidden = $('#lib-tabs').hidden = store;
  if (!['db', 'offers', 'owned'].includes(S.main) && !S.main.includes(':')) $('#db-tabs').hidden = true; // Db, Offers, Not installed and Pages show them
  $('#store').hidden = !store;
  $('#store').ariaLabel = tabLook(navShown.find(x => tabOn(x, navShown)) || { open: S.main }).label;
}

document.addEventListener('change', e => { if (e.target.id === 'plat') { S.filter = e.target.value; renderList(); } });
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-act]');
  switch (b?.dataset.act) {
    case 'nav-tab': openTab(navShown[b.dataset.i]); return $(`#${barNav() ? 'tabs' : 'side'} [data-i="${b.dataset.i}"]`)?.focus(); // it was redrawn
    case 'pages-tab': Pages.page = b.dataset.v; return Pages.render();
    case 'pages-refresh': forget(pluginById(S.main.slice(7))); return Pages.render();
  }
});

/* ---------- pages of plugins ---------- */
// A plugin of type "pages" has a tab of its own and returns pages of blocks, like the ones in Statistics (LW.cleanPages).
// It runs when its tab opens; answers are kept like the Database's (ask in database.js).
const Pages = { page: '' };
Pages.gone = () => S.main.includes(':') && !Ext.tabPlugins().some(p => `plugin:${p.id}` === S.main);
Pages.draw = () => { if (S.main.includes(':')) Pages.render(); };
Pages.render = () => {
  if (Pages.gone()) return;
  const p = pluginById(S.main.slice(7)), a = ask(p, 'pages', {}), list = a.value || [], at = list.find(x => x.id === Pages.page) || list[0];
  const bar = $('#db-tabs'), focused = bar.contains(document.activeElement), el = $('#store'), top = el.scrollTop;
  bar.hidden = list.length < 2;
  bar.innerHTML = list.map(x => `<button class="mtab ${x === at ? 'on' : ''}" role="tab" aria-selected="${x === at}" aria-controls="store" tabindex="${x === at ? 0 : -1}" data-act="pages-tab" data-v="${esc(x.id)}">${esc(x.title)}</button>`).join('');
  if (focused) bar.querySelector('.on')?.focus();
  const body = a.busy ? `<p class="store-empty">${esc(t('loading'))}</p>` : a.error ? `<p class="note ext-warn">${esc(xt('statsError', p.manifest.name, a.error))}</p>`
    : at?.blocks.length ? `<div class="st-page">${layout(at.blocks)}</div>` : `<p class="store-empty">${esc(xt('dbNone'))}</p>`;
  el.innerHTML = `<div class="store-tools pages-tools"><span class="note">${esc(p.manifest.description || '')}</span><button class="btn sm" data-act="pages-refresh" ${a.busy ? 'disabled' : ''}>${svg('refresh')}${esc(xt('statsRefresh'))}</button></div>${body}`;
  el.scrollTop = top;
};
