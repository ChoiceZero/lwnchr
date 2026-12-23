'use strict';
/* global S, LW, Ext, $, t, xt, esc, svg, src, game, tile, barChart, chipBtn, platIcon, save, loadStore, openMain, select, renderPanel, renderSide, renderTabs,
   activePlugins, pluginState, runPlugin, mayRun */
// The Statistics tab and Wrapped, filled by plugins of type "stats". lwnchr hands such a plugin the library (Stats.library),
// keeps what it returns as "save" in its plugin settings, and draws the blocks it returns (LW.cleanStats). Without such a
// plugin, or before its data usage policy is accepted, nothing here runs and nothing is recorded.

const Stats = { results: [], busy: false, page: '', wrap: null, minutes: Object.create(null) };
const GATHER_MS = 12 * 3600e3, SAVE_MAX = 1e6;

Stats.on = () => Ext.statsPlugins().length > 0;

// What ctx.library() gives. recorded: the total the game's own platform keeps, and when it was read, for games asked this session.
// owned is null until the owned games are loaded.
Stats.library = () => ({
  games: S.games.map(g => {
    const list = (g.achievements?.list || []).filter(a => !a.manual), st = g.stats || {};
    return {
      id: g.id, name: g.name, platform: LW.platformOf(g) || 'local', steamAppId: g.steamAppId || LW.steamIdFromPath(g.path) || undefined, genres: g.meta?.genres || '', tags: g.tags || [],
      favorite: LW.isFavorite(g), hidden: !!g.hidden, playMs: st.playMs || 0, launches: st.launches || 0, last: st.last || 0, sessions: g.sessions || [], recorded: Stats.minutes[g.id] || null,
      achievements: list.length ? { total: list.length, done: list.filter(a => a.unlocked).length, unlockedAt: list.filter(a => a.unlocked && a.unlockedAt).map(a => a.unlockedAt) } : null,
    };
  }),
  owned: Array.isArray(S.store.owned) ? S.store.owned.filter(g => !g.dlc).map(g => ({ key: g.key, service: g.service, name: g.name })) : null,
});

// Loads the owned games and asks each game's platform for its playtime, a few at a time. False if the plugins changed meanwhile.
async function gather(force) {
  if (force) S.store.owned = null;
  await loadStore('owned');
  const todo = S.games.slice();
  await Promise.all([1, 2, 3, 4].map(async () => {
    for (let g; (g = todo.shift());) {
      const r = await Ext.playtime(g, true).catch(() => null);
      if (r) Stats.minutes[g.id] = { minutes: r.minutes, lastPlayed: r.lastPlayed, at: Date.now() };
    }
  }));
  return Array.isArray(S.store.owned);
}

// Runs the stats plugins. The slow part (gather) is done twice a day at most, or when the user asks.
Stats.refresh = async force => {
  const ps = Ext.statsPlugins();
  if (!ps.length || Stats.busy) return;
  Stats.busy = true;
  Stats.draw();
  try {
    const due = force || ps.some(p => !(Date.now() - pluginState(p.id).gathered < GATHER_MS));
    const gathered = due && await gather(force), results = [];
    let changed = false;
    for (const p of ps) {
      const st = pluginState(p.id), before = st.data;
      try {
        const r = await runPlugin(p, 'stats', { saved: before ?? null });
        // Turned off, or its data deleted, while it ran: nothing is kept.
        if (!mayRun(p) || st.data !== before) continue;
        const text = JSON.stringify(r?.save ?? null);
        if (text.length > SAVE_MAX) throw new Error('it wants to keep more than 1 MB');
        if (text !== JSON.stringify(before ?? null)) { st.data = JSON.parse(text); changed = true; }
        if (gathered) { st.gathered = Date.now(); changed = true; }
        results.push({ p, ...LW.cleanStats(r) });
      } catch (e) { if (mayRun(p)) results.push({ p, error: String(e?.message || e), pages: [], wrapped: [] }); }
    }
    Stats.results = results.filter(r => mayRun(r.p)); // one may have been turned off while the next ran
    if (changed) save();
  } finally { Stats.busy = false; }
  Stats.draw(); renderSide();
};

// The plugin setup changed: old results go, and the plugins that are on now run shortly after the last change.
let resetTimer;
// A refresh that is running took its list of plugins at the start, so the change waits for it to end.
const afterReset = () => { if (Stats.busy) resetTimer = setTimeout(afterReset, 1500); else Stats.refresh(); };
Stats.reset = () => {
  Stats.results = Stats.results.filter(r => mayRun(r.p));
  if (S.main === 'stats' && !Stats.on()) openMain('library'); else renderTabs();
  clearTimeout(resetTimer);
  if (Stats.on()) resetTimer = setTimeout(afterReset, 1500);
};

/* ---------- tab ---------- */
const pages = () => Stats.results.flatMap(r => r.pages.map(pg => ({ ...pg, key: `${r.p.id}:${pg.id}` })));
const wraps = () => Stats.results.flatMap(r => r.wrapped.map(w => ({ ...w, plugin: r.p.id }))).sort((a, b) => b.year - a.year);

const cover = (id, name) => {
  const g = id && game(id);
  return g?.image && g.showImage !== false ? `<img src="${esc(src(g.image))}" alt="">` : `<span class="ph" aria-hidden="true">${esc((name || '?').slice(0, 1).toUpperCase())}</span>`;
};
function blockHtml(b) {
  const head = b.title ? `<h3>${esc(b.title)}</h3>` : '', max = Math.max(...b.items.map(i => +i.value || 0)) || 1;
  const body = b.type === 'tiles' ? `<div class="tiles">${b.items.map(i => tile(i.label, `${esc(i.value)}${i.text ? ` <small>${esc(i.text)}</small>` : ''}`)).join('')}</div>`
    : b.type === 'bars' ? `<div class="hbars">${b.items.map(i => `<div class="hbar"><span class="hl" title="${esc(i.label)}">${esc(i.label)}</span><span class="track"><span class="fill" style="width:${i.value / max * 100}%"></span></span><span class="hv">${esc(i.text || i.value)}</span></div>`).join('')}</div>`
    : b.type === 'columns' ? barChart(b.items.map(i => ({ label: i.label, v: i.value, text: i.text })), String, b.title)
    : b.type === 'games' ? `<ol class="st-games">${b.items.map(i => {
      const inner = `<span class="st-art">${cover(i.id, i.label)}</span><span class="st-name">${esc(i.label)}</span>${i.text ? `<span class="st-t">${esc(i.text)}</span>` : ''}${i.platform ? platIcon(i.platform) : ''}`;
      return `<li>${game(i.id) && !Stats.wrap ? `<button data-act="stats-game" data-id="${esc(i.id)}">${inner}</button>` : `<div>${inner}</div>`}</li>`;
    }).join('')}</ol>`
    : b.type === 'links' ? `<ul class="st-links">${b.items.map(i => `<li><a href="${esc(i.url)}">${esc(i.label)}</a>${i.text ? `<span class="st-t">${esc(i.text)}</span>` : ''}</li>`).join('')}</ul>`
    : b.type === 'table' ? `<table>${b.columns.length ? `<thead><tr>${b.columns.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.rows.map(r => `<tr>${r.map((c, i) => i || b.columns.length ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table>` : '';
  return `<section class="st-block is-${b.type}">${head}${b.text ? `<p class="note">${esc(b.text)}</p>` : ''}${body}</section>`;
}

// Tiles span the page above the rest and tables with several columns below it; the other blocks go to the shorter of two
// columns between them, by their rough height in rows.
const rowsOf = b => 2 + ({ columns: 4, text: 2, table: b.rows?.length }[b.type] ?? b.items.length * (b.type === 'games' ? 1.4 : 1));
const wide = b => b.type === 'tiles' || b.columns?.length > 2;
function layout(blocks) {
  const cols = [{ n: 0, html: '' }, { n: 0, html: '' }];
  for (const b of blocks.filter(x => !wide(x))) { const c = cols[+(cols[1].n < cols[0].n)]; c.n += rowsOf(b); c.html += blockHtml(b); }
  return blocks.filter(b => b.type === 'tiles').map(blockHtml).join('') + cols.filter(c => c.html).map(c => `<div>${c.html}</div>`).join('')
    + blocks.filter(b => wide(b) && b.type !== 'tiles').map(b => `<div class="wide">${blockHtml(b)}</div>`).join('');
}

Stats.draw = () => { if (S.main === 'stats') Stats.render(); };
Stats.render = () => {
  const all = pages(), at = all.find(x => x.key === Stats.page) || all[0], ws = wraps();
  const errors = Stats.results.filter(r => r.error).map(r => `<p class="note ext-warn">${esc(xt('statsError', r.p.manifest.name, r.error))}</p>`).join('');
  const el = $('#store'), top = el.scrollTop;
  el.innerHTML = `<div class="store-tools">
      <div class="chips wrap" role="group">${all.length > 1 ? all.map(x => chipBtn('stats-page', x.key, at.key, x.title)).join('') : ''}</div>
      <div class="chips st-side">${ws.slice(0, 6).map(w => `<button class="chip-btn" data-act="wrap-open" data-plugin="${esc(w.plugin)}" data-year="${w.year}">${svg('star')}${esc(xt('wrapped', w.year))}</button>`).join('')}
        <button class="btn sm" data-act="stats-refresh" ${Stats.busy ? 'disabled' : ''}>${svg('refresh')}${esc(xt('statsRefresh'))}</button></div>
    </div>
    ${errors}
    ${at ? `<div class="st-page">${at.blocks.length ? layout(at.blocks) : `<p class="store-empty">${esc(xt('statsEmpty'))}</p>`}</div>
      <p class="note">${esc(xt('statsLocal', Stats.results.find(r => at.key.startsWith(`${r.p.id}:`)).p.manifest.name))}</p>`
      : errors ? '' : `<p class="store-empty">${esc(xt(Stats.busy ? 'statsLoading' : 'statsEmpty'))}</p>`}`;
  el.scrollTop = top;
};

/* ---------- Wrapped ---------- */
// The newest Wrapped the user hasn't opened yet, for the notice in the sidebar.
Stats.unseen = () => wraps().find(w => w.year > (pluginState(w.plugin).seen || 0));

Stats.openWrap = (plugin, year) => {
  const w = wraps().find(x => x.plugin === plugin && x.year === year);
  if (!w) return;
  const st = pluginState(w.plugin);
  if (year > (st.seen || 0)) { st.seen = year; save(); }
  Stats.wrap = { ...w, at: 0 };
  renderSide(); renderPanel();
};
Stats.closeWrap = () => { Stats.wrap = null; renderPanel(); };
Stats.step = to => {
  const w = Stats.wrap;
  if (to >= w.slides.length) return Stats.closeWrap();
  w.at = Math.max(0, to);
  renderPanel();
  $('[data-act=wrap-next]').focus();
};
Stats.onKey = e => {
  if (e.key === 'Escape') return Stats.closeWrap();
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (step) { e.preventDefault(); Stats.step(Stats.wrap.at + step); }
};
Stats.wrapHtml = () => {
  const w = Stats.wrap, s = w.slides[w.at], g = s.game && game(s.game), art = g && (g.hero || g.image), last = w.at === w.slides.length - 1;
  return `<div class="island wrap" role="dialog" aria-modal="true" aria-labelledby="ov-title" tabindex="-1">
    ${art ? `<img class="wrap-art" src="${esc(src(art))}" alt="">` : ''}
    <div class="wrap-top"><div class="wrap-steps">${w.slides.map((x, i) => `<button class="${i <= w.at ? 'on' : ''}" data-act="wrap-go" data-i="${i}" aria-label="${esc(`${xt('wrapSlide', i + 1, w.slides.length)}: ${x.title}`)}" ${i === w.at ? 'aria-current="step"' : ''}></button>`).join('')}</div>
      <button class="icon-btn" data-act="wrap-close" title="${esc(xt('close'))}" aria-label="${esc(xt('close'))}">${svg('close')}</button></div>
    <div class="island-body wrap-body">
      <h2 id="ov-title">${esc(s.title || w.title)}</h2>
      ${s.value ? `<p class="wrap-v">${esc(s.value)}</p>` : ''}
      ${s.text ? `<p class="wrap-t">${esc(s.text)}</p>` : ''}
      ${s.blocks.map(blockHtml).join('')}
    </div>
    <div class="island-acts"><span class="note">${esc(w.title)}</span>
      <button class="btn" data-act="wrap-back" ${w.at ? '' : 'disabled'}>${esc(xt('wrapBack'))}</button>
      <button class="btn primary" data-act="wrap-next">${esc(xt(last ? 'wrapDone' : 'wrapNext'))}</button></div>
  </div>`;
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act^="stats-"], [data-act^="wrap-"]');
  if (!b) return;
  switch (b.dataset.act) {
    case 'stats-page': Stats.page = b.dataset.v; Stats.render(); $('#store').scrollTop = 0; return $('#store .chip-btn.on')?.focus();
    case 'stats-refresh': return Stats.refresh(true);
    case 'stats-game': S.filter = 'all'; S.lib = 'all'; openMain('library'); return select(b.dataset.id);
    case 'wrap-open': return Stats.openWrap(b.dataset.plugin, +b.dataset.year);
    case 'wrap-close': return Stats.closeWrap();
    case 'wrap-back': return Stats.step(Stats.wrap.at - 1);
    case 'wrap-next': return Stats.step(Stats.wrap.at + 1);
    case 'wrap-go': return Stats.step(+b.dataset.i);
  }
});
