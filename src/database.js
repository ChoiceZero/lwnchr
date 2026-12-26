'use strict';
/* global S, LW, Ext, Offers, $, t, xt, esc, svg, chipBtn, openMain, renderPanel, renderTabs, barNav, Pages, runPlugin, layout, blockHtml */
// The Database tab and the facts next to a game's description, filled by plugins of type "database". A plugin lists
// charts, searches, and describes one item; lwnchr draws what it returns (LW.cleanDb). Nothing is requested until the
// tab, or a game's About page, is open. Answers are kept for this session and asked again after FRESH_MS.

// id: the plugin whose tab is open. chart: its chart ('' is the plugin's first). open: the item whose page shows. page: that page's tab.
const Db = { id: '', chart: '', q: '', open: '', page: '', answers: new Map() };
const FRESH_MS = 10 * 60e3, OFFERS_MS = 60 * 60e3, RETRY_MS = 30e3, ANSWERS_MAX = 200;

Db.on = () => Ext.dbPlugins().length > 0;
const dbPlugin = () => Ext.dbPlugins().find(p => p.id === Db.id) || Ext.dbPlugins()[0];

// The answer to one hook call: { busy } while it runs, then { value } or { error }. Asks when there is none, or an old one.
// The Offers page (offers.js) asks its plugins here too; those answers are kept for longer.
function ask(p, hook, extra) {
  const key = JSON.stringify([p.id, hook, extra]), had = Db.answers.get(key), offers = p.manifest.type === 'offers', fresh = offers ? OFFERS_MS : FRESH_MS;
  if (had && (had.busy || Date.now() - had.at < fresh)) return had;
  const a = { at: Date.now(), busy: true };
  Db.answers.set(key, a);
  const clean = r => offers ? LW.cleanOffers(hook, r) : hook === 'pages' ? LW.cleanPages(r, 12) : LW.cleanDb(hook, r, p.manifest.permissions?.includes('network') && p.manifest.hosts || []);
  // The oldest finished answer goes: one still running has to stay for its page to be drawn.
  if (Db.answers.size > ANSWERS_MAX) for (const [k, x] of Db.answers) if (!x.busy) { Db.answers.delete(k); break; }
  // A failure counts as old sooner. Not at once: drawing it asks again, so that would loop.
  runPlugin(p, hook, extra).then(r => { a.value = clean(r); }).catch(e => { a.error = String(e?.message || e); a.at = Date.now() - fresh + RETRY_MS; }).finally(() => {
    a.busy = false;
    if (Db.answers.get(key) !== a) return; // the plugin setup changed, or Refresh asked again
    if (offers) Offers.answered(hook);
    else if (hook === 'pages') Pages.draw();
    else if (hook !== 'summary') Db.draw();
    else if (a.value && (S.mode === 'store' || (S.mode === 'view' && S.tab === 'about'))) renderPanel();
  });
  return a;
}

// Refresh: this plugin is asked again.
const forget = p => { for (const k of [...Db.answers.keys()]) if (JSON.parse(k)[0] === p.id) Db.answers.delete(k); };

// The plugin setup changed: what the old one answered goes.
Db.reset = () => {
  Db.answers.clear(); Db.charts = null;
  if ((S.main === 'db' && !Db.on()) || (S.main === 'offers' && !Offers.on()) || Pages.gone()) openMain('library'); else renderTabs();
};

/* ---------- facts with a game's description ---------- */
// Shown for a library game or a store item. Asked a moment after the game is selected, so moving through the list asks nothing.
let summaryTimer;
// What a plugin learns about the game on screen; also for its keys (Ext.runKey).
const gameFacts = g => ({ name: g.name, platform: g.service || LW.platformOf(g) || 'local', steamAppId: g.steamAppId || LW.steamIdFromPath(g.path) || '' });
const summaryArgs = g => ({ game: gameFacts(g) });
Db.summaryHtml = g => Ext.dbPlugins().map(p => {
  const a = Db.answers.get(JSON.stringify([p.id, 'summary', summaryArgs(g)]));
  return !a?.value ? '' : `<section class="db-sum"><h3>${esc(p.manifest.name)}</h3>${a.value.blocks.map(blockHtml).join('')}
    ${a.value.id ? `<button class="btn sm" data-act="db-go" data-plugin="${esc(p.id)}" data-id="${esc(a.value.id)}">${svg('database')}${esc(xt('dbMore'))}</button>` : ''}</section>`;
}).join('');
Db.loadSummary = g => {
  clearTimeout(summaryTimer);
  if (Db.on()) summaryTimer = setTimeout(() => { for (const p of Ext.dbPlugins()) ask(p, 'summary', summaryArgs(g)); }, 500);
};

/* ---------- sidebar and tab ---------- */
Db.side = () => !Db.on() ? '' : `<div class="side-h">${esc(xt('tabDb'))}</div>` + Ext.dbPlugins().map(p =>
  `<button class="side-item ${S.main === 'db' && dbPlugin() === p ? 'on' : ''}" data-act="db-plugin" data-plugin="${esc(p.id)}">${svg('database')}<span>${esc(p.manifest.name)}</span></button>`).join('');

const dbCover = i => i.image ? `<img src="${esc(i.image)}" alt="" loading="lazy">` : '';
function listHtml(r) {
  const items = r.items.filter(i => S.settings.showAdult || !i.adult);
  if (!items.length) return `<p class="store-empty">${esc(xt('dbNone'))}</p>`;
  return `${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}<table class="db-list"><thead><tr><th scope="col">#</th><th scope="col" colspan="2">${esc(xt('dbName'))}</th>${r.columns.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${items.map((i, n) => `<tr data-act="db-open" data-id="${esc(i.id)}"><td>${n + 1}</td><td class="db-art">${dbCover(i)}</td><td class="db-name"><button data-act="db-open" data-id="${esc(i.id)}">${esc(i.name)}</button></td>${r.columns.map((_, c) => `<td>${esc(i.cells[c] || '—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function itemHtml(i) {
  const pages = i.pages.filter(x => x.blocks.length), at = pages.find(x => x.id === Db.page) || pages[0];
  return `<div class="db-head">${dbCover(i)}<div><h2>${esc(i.name)}</h2>${i.description ? `<p class="note">${esc(i.description)}</p>` : ''}
      <div class="db-links">${i.links.map(l => `<a href="${esc(l.url)}">${esc(l.label)}${svg('external')}</a>`).join('')}</div></div></div>
    ${at ? `<div class="chips wrap" role="group">${pages.map(x => chipBtn('db-page', x.id, at.id, x.title)).join('')}</div><div class="st-page">${layout(at.blocks)}</div>` : ''}`;
}

Db.draw = () => { if (S.main === 'db') Db.render(); };
Db.render = () => {
  const p = dbPlugin(), el = $('#store'), top = el.scrollTop, typing = document.activeElement?.id === 'dbq';
  if (!p) return;
  const q = Db.q.trim(), searching = !Db.open && q.length > 1;
  const charts = ask(p, 'charts', { chart: Db.chart }), a = Db.open ? ask(p, 'info', { id: Db.open }) : searching ? ask(p, 'search', { query: q }) : charts;
  // The chart tabs come with any chart's answer; the last ones stay while the next chart loads.
  if (charts.value?.charts.length) Db.charts = { plugin: p.id, list: charts.value.charts, first: charts.value.chart };
  const known = Db.charts?.plugin === p.id ? Db.charts : { list: [] }, on = Db.open || searching ? '' : Db.chart || known.first;
  const body = a.busy ? `<p class="store-empty">${esc(t('loading'))}</p>`
    : a.error ? `<p class="note ext-warn">${esc(xt('statsError', p.manifest.name, a.error))}</p>`
    : !a.value ? `<p class="store-empty">${esc(xt('dbNone'))}</p>` : Db.open ? itemHtml(a.value) : listHtml(a.value);
  // Tabs above the page, like the library's. None is on for an item or a search, so the first one takes the Tab key.
  const bar = $('#db-tabs'), focused = bar.contains(document.activeElement); // an answer redraws the tabs under the arrow keys
  bar.hidden = !known.list.length;
  bar.innerHTML = known.list.map((c, i) => `<button class="mtab ${on === c.id ? 'on' : ''}" role="tab" aria-selected="${on === c.id}" aria-controls="store" tabindex="${on ? (on === c.id ? 0 : -1) : i ? -1 : 0}" data-act="db-chart" data-v="${esc(c.id)}">${esc(c.title)}</button>`).join('');
  if (focused) bar.querySelector('[tabindex="0"]')?.focus();
  el.innerHTML = `<div class="store-tools">
      ${barNav() && Ext.dbPlugins().length > 1 ? `<div class="chips" role="group">${Ext.dbPlugins().map(x => `<button class="chip-btn ${x === p ? 'on' : ''}" data-act="db-plugin" data-plugin="${esc(x.id)}" aria-pressed="${x === p}">${esc(x.manifest.name)}</button>`).join('')}</div>` : ''}
      ${Db.open ? `<button class="btn sm" data-act="db-back">${esc(xt('dbBack'))}</button>` : ''}
      <label class="search">${svg('search')}<input id="dbq" type="search" autocomplete="off" spellcheck="false" value="${esc(Db.q)}" placeholder="${esc(xt('dbSearch', p.manifest.name))}" aria-label="${esc(xt('dbSearch', p.manifest.name))}"></label>
      <button class="btn sm" data-act="db-refresh" ${a.busy ? 'disabled' : ''}>${svg('refresh')}${esc(xt('statsRefresh'))}</button>
    </div>${body}`;
  el.scrollTop = top;
  if (typing) { const i = $('#dbq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
};

// Opens an item's page, a chart or the search results, from the top.
function dbShow(state) { Object.assign(Db, state); Db.render(); $('#store').scrollTop = 0; }

let dbSearchTimer;
document.addEventListener('input', e => {
  if (e.target.id !== 'dbq') return;
  Db.q = e.target.value;
  clearTimeout(dbSearchTimer);
  dbSearchTimer = setTimeout(() => { if (S.main === 'db') dbShow({ open: '' }); }, 450);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act^="db-"]');
  if (!b) return;
  if (b.dataset.act !== 'db-refresh') clearTimeout(dbSearchTimer); // a search still waiting would close what this opens
  switch (b.dataset.act) {
    case 'db-plugin': Object.assign(Db, { id: b.dataset.plugin, chart: '', q: '', open: '' }); return openMain('db');
    case 'db-go': Object.assign(Db, { id: b.dataset.plugin, open: b.dataset.id, page: '', back: 0 }); openMain('db'); $('#store').scrollTop = 0; return;
    case 'db-open': { const back = $('#store').scrollTop; return dbShow({ open: b.dataset.id, page: '', back }); }
    case 'db-back': { const { back, open } = Db; dbShow({ open: '' }); $('#store').scrollTop = back; return [...document.querySelectorAll('.db-name button')].find(x => x.dataset.id === open)?.focus({ preventScroll: true }); }
    case 'db-page': dbShow({ page: b.dataset.v }); return $('#store .chip-btn.on')?.focus();
    case 'db-chart': dbShow({ chart: b.dataset.v, open: '', q: '' }); return $('#db-tabs .on')?.focus();
    case 'db-refresh': forget(dbPlugin()); return Db.render();
  }
});
