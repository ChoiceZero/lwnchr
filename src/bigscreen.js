'use strict';
/* global LW, api, Ext, S, $, esc, t, svg, src, fit, game, chip, ago, launch, toggleFav, runApp, loadPlaytime, listOf, platLabel, platIcon, achList, currentWallpaper, currentTheme */
// Big screen: the library in large type for a TV or a handheld, driven by a gamepad, the arrow keys or the mouse.
// Tabs along the top (Home, All games, Favorites, each platform, Apps), tiles below, and a page for the game you open.

const Big = { on: false, tab: 'home', open: null, key: '', from: '', held: {}, pad: false, busy: 0 };
const BIG_SHELF = 20; // games in one Home shelf; the tabs list every game

const bigGames = () => S.games.filter(g => !g.hidden);
const platOf = g => LW.platformOf(g) || 'local';
Big.tabs = () => [['home', t('bigHome'), svg('home')], ['all', t('all'), svg('gamepad')], ['favs', t('favorites'), svg('star')],
  ...[...new Set(bigGames().map(platOf))].map(p => [`p:${p}`, platLabel(p), platIcon(p) || svg('gamepad')]),
  ...(Ext.hasApps() ? [['apps', t('tabApps'), svg('grid')]] : [])];

// Home: recently played, favorites, then your collections; every game when there is none of them yet.
function bigShelves() {
  const games = bigGames(), named = LW.sortGames(games, 'name');
  const tags = [...new Set(games.flatMap(g => g.tags || []))].sort((a, b) => a.localeCompare(b));
  const shelves = [['recent', t('bigRecent'), games.filter(g => g.stats?.last).sort((a, b) => b.stats.last - a.stats.last)],
    ['favs', t('favorites'), named.filter(LW.isFavorite)], ...tags.map(x => [`tag:${x}`, x, named.filter(g => g.tags?.includes(x))])].filter(s => s[2].length);
  return shelves.length ? shelves : games.length ? [['all', t('all'), named]] : [];
}

const bigTile = (g, row) => `<button class="big-tile" data-big="open" data-id="${esc(g.id)}" data-k="${esc(`${row}/${g.id}`)}" aria-label="${esc(g.name)}">
    ${g.showImage !== false && g.image ? `<img class="${fit(g)}" src="${esc(src(g.image))}" alt="" loading="lazy">` : `<span class="ph">${esc((g.name || '?').slice(0, 1).toUpperCase())}</span>`}
    ${LW.isFavorite(g) ? `<i class="big-star">${svg('star')}</i>` : ''}<span class="big-name">${esc(g.name)}</span></button>`;
const bigApp = x => `<button class="big-tile app" data-big="app" data-id="${esc(x.id)}" data-k="${esc(`app/${x.id}`)}" aria-label="${esc(x.name)}">
    ${x.icon ? `<img src="${esc(src(x.icon))}" alt="" loading="lazy">` : `<span class="ph">${esc(x.name.slice(0, 1).toUpperCase())}</span>`}<span class="big-name">${esc(x.name)}</span></button>`;

function bigBody() {
  const empty = k => `<p class="big-empty">${esc(t(k))}</p>`;
  if (Big.tab === 'home') return bigShelves().map(([id, name, games]) =>
    `<section><h2>${esc(name)}</h2><div class="big-row" data-row="${esc(id)}">${games.slice(0, BIG_SHELF).map(g => bigTile(g, id)).join('')}</div></section>`).join('') || empty('bigEmpty');
  if (Big.tab === 'apps') return `<div class="big-grid apps">${LW.sortGames(listOf(S.apps.list), 'name').map(bigApp).join('')}</div>`;
  const games = LW.sortGames(bigGames().filter(g => Big.tab === 'all' || (Big.tab === 'favs' ? LW.isFavorite(g) : platOf(g) === Big.tab.slice(2))), 'name');
  return games.length ? `<div class="big-grid">${games.map(g => bigTile(g, Big.tab)).join('')}</div>` : empty(Big.tab === 'favs' ? 'favNone' : 'bigEmpty');
}

const bigMeta = g => [g.stats?.playMs ? LW.fmtDuration(g.stats.playMs) : S.playtime[g.id]?.minutes ? LW.fmtDuration(S.playtime[g.id].minutes * 6e4) : '',
  g.stats?.last ? ago(g.stats.last) : '', g.meta?.developer].filter(Boolean).map(esc).join(' · ');

function bigGame(g) {
  const list = achList(g), fav = LW.isFavorite(g);
  return `<div class="big-game">
    ${chip(g)}<h1>${esc(g.name)}</h1><p class="big-meta">${bigMeta(g)}</p>
    <div class="big-acts"><button class="big-btn primary" data-big="play" data-k="play">${svg('play')}${esc(t('bigPlay'))}</button>
      <button class="big-btn" data-big="fav" data-k="fav" aria-pressed="${fav}">${svg('star')}${esc(t(fav ? 'favDel' : 'favAdd'))}</button>
      <button class="big-btn" data-big="back" data-k="back">${esc(t('bigBack'))}</button></div>
    ${list.length ? `<p class="big-meta">${svg('trophy')}${esc(t('achProgress', list.filter(a => a.unlocked).length, list.length))}</p>` : ''}
    ${g.showDesc !== false && g.description ? `<p class="big-desc">${esc(g.description)}</p>` : ''}
  </div>`;
}

function bigHints() {
  const keys = Big.pad ? { ok: 'A', back: 'B', play: 'X', fav: 'Y', tabs: 'LB RB' } : { ok: 'Enter', back: 'Esc', play: 'P', fav: 'F', tabs: 'Q E' };
  return [['ok', 'bigSelect'], ['back', 'bigBack'], ...(Big.tab === 'apps' && !Big.open ? [] : [['play', 'bigPlay'], ['fav', 'favorites']]), ...(Big.open ? [] : [['tabs', 'bigTabs']])]
    .map(([k, l]) => `<span>${keys[k].split(' ').map(x => `<kbd>${x}</kbd>`).join('')}${esc(t(l))}</span>`).join('');
}

// Redraws the page and puts focus and scrolling back where they were.
Big.render = () => {
  if (!Big.on) return;
  const ui = $('#big-ui'), g = Big.open && game(Big.open);
  if (!g) Big.open = null;
  const tabs = Big.tabs();
  if (!tabs.some(([k]) => k === Big.tab)) Big.tab = 'home';
  const note = $('#big-note'); // a message on screen outlives the redraw
  const page = g ? `game/${g.id}` : Big.tab, same = ui.dataset.page === page;
  const top = same ? $('#big-body')?.scrollTop : 0, rows = same ? Object.fromEntries([...ui.querySelectorAll('.big-row')].map(r => [r.dataset.row, r.scrollLeft])) : {};
  ui.dataset.page = page;
  ui.innerHTML = `<header class="big-head">
      ${g ? '<span></span>' : `<nav class="big-tabs">${tabs.map(([k, label, icon]) => `<button class="${Big.tab === k ? 'on' : ''}" data-big="tab" data-tab="${esc(k)}" data-k="tab/${esc(k)}" ${Big.tab === k ? 'aria-current="page"' : ''}>${icon}${esc(label)}</button>`).join('')}</nav>`}
      <time id="big-clock"></time><button data-big="exit" data-k="exit">${svg('close')}${esc(t('bigExit'))}</button></header>
    ${g || Big.tab === 'apps' ? '' : '<div id="big-now" class="big-now"></div>'}
    <div id="big-body" class="big-body">${g ? bigGame(g) : bigBody()}</div>
    <footer class="big-foot"><div id="big-hints">${bigHints()}</div><div id="big-note" role="status"></div></footer>`;
  if (note) $('#big-note').replaceWith(note);
  bigClock();
  for (const r of ui.querySelectorAll('.big-row')) r.scrollLeft = rows[r.dataset.row] || 0;
  $('#big-body').scrollTop = top || 0;
  const all = [...ui.querySelectorAll('[data-k]')];
  (all.find(b => b.dataset.k === Big.key) || $('#big-body [data-k]') || all.find(b => b.classList.contains('on')) || all[0]).focus({ preventScroll: same });
};
const bigClock = () => { const c = $('#big-clock'); if (c) c.textContent = new Date().toLocaleTimeString(S.settings.lang, { hour: 'numeric', minute: '2-digit' }); };

// The theme's bigScreen section, and the wallpaper: your own picture, else the theme's for big screen, else the app's.
Big.style = () => {
  const el = $('#big'), st = LW.themeStyle(currentTheme().theme).big;
  el.removeAttribute('style');
  for (const [k, v] of Object.entries(st.vars)) el.style.setProperty(k, v);
  Object.assign(el.dataset, st.attrs);
  const own = S.settings.wallpaper?.mode, w = own === 'none' ? null : own === 'image' ? currentWallpaper() : st.wallpaper || currentWallpaper();
  $('#big-paper').hidden = !w || st.attrs.background === 'plain';
  if (!w) return;
  $('#big-paper > i').style.backgroundImage = w.image;
  for (const [k, v] of Object.entries(w.vars)) el.style.setProperty(k, v);
};

// The focused game's artwork behind the tiles, a moment after focus settles so quick moves don't load every picture.
let bigArtTimer;
function bigArt(g) {
  clearTimeout(bigArtTimer);
  const url = $('#big').dataset.background === 'game' && g && g.showImage !== false && !fit(g) ? src(g.hero || g.image) : '', box = $('#big-art');
  if (box.dataset.url === url) return;
  bigArtTimer = setTimeout(async () => {
    box.dataset.url = url;
    const show = async u => { const img = new Image(); img.alt = ''; img.src = u; await img.decode(); return img; };
    const img = url ? await show(url).catch(() => g.image && src(g.image) !== url ? show(src(g.image)).catch(() => null) : null) : null;
    if (box.dataset.url === url) box.replaceChildren(...(img ? [img] : []));
  }, 160);
}

Big.start = async () => {
  if (Big.on || !$('#overlay').hidden) return;
  Object.assign(Big, { on: true, open: null, key: '', held: {}, wasFull: S.full });
  $('#big').hidden = false;
  document.body.classList.add('big-on');
  Big.style(); Big.render();
  Big.clock = setInterval(bigClock, 5000);
  requestAnimationFrame(bigPoll);
  if (!S.full) await api.fullscreen(true).catch(() => {});
};
Big.stop = () => {
  if (!Big.on) return;
  Big.on = false;
  clearInterval(Big.clock); clearTimeout(bigArtTimer);
  $('#big').hidden = true;
  document.body.classList.remove('big-on');
  if (!Big.wasFull) api.fullscreen(false).catch(() => {});
};

function bigTab(k) { Object.assign(Big, { tab: k, key: '' }); Big.render(); }
function bigOpen(id) {
  Object.assign(Big, { open: id, from: Big.key, key: 'play' });
  Big.render();
  const g = game(id);
  if (!(id in S.playtime)) loadPlaytime(g).then(() => { if (Big.open === id) Big.render(); });
}
// Back: from a game to its tile, from a tab to Home, from Home to the Exit button, and from there out.
function bigBack() {
  if (Big.open) { Object.assign(Big, { open: null, key: Big.from }); return Big.render(); }
  if (document.activeElement?.dataset.big === 'exit') return Big.stop();
  if (Big.tab !== 'home') return bigTab('home');
  $('#big [data-big=exit]').focus();
}
function bigPlay(g) {
  // A second press while the game is starting must not start it twice.
  if (!g || Date.now() < Big.busy) return;
  Big.busy = Date.now() + 4000;
  launch(g);
}

const bigFocused = () => game(Big.open || (document.activeElement?.dataset.big === 'open' && document.activeElement.dataset.id));
// One action, from a key or a gamepad button.
Big.act = k => {
  const el = document.activeElement, inside = $('#big-ui').contains(el);
  if (k === 'ok') return inside && el.click();
  if (k === 'back') return bigBack();
  if (k === 'play') return bigPlay(bigFocused());
  if (k === 'fav') return toggleFav(bigFocused());
  if (k === 'prev' || k === 'next') {
    if (Big.open) return;
    const tabs = Big.tabs().map(([x]) => x);
    return bigTab(tabs[(tabs.indexOf(Big.tab) + (k === 'next' ? 1 : -1) + tabs.length) % tabs.length]);
  }
  if (!inside) return $('#big-ui [data-k]').focus();
  // Tiles scrolled out of sight lie under the header, so the part of the page that has focus is searched first.
  const all = [...$('#big-ui').querySelectorAll('[data-k]')], zone = el.closest('.big-head, .big-body');
  for (const list of [all.filter(b => zone.contains(b)), all.filter(b => !zone.contains(b))]) {
    const i = LW.nearest(el.getBoundingClientRect(), list.map(b => b.getBoundingClientRect()), k);
    if (i < 0) continue;
    list[i].focus({ preventScroll: true });
    return list[i].scrollIntoView({ block: 'center', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
};
const bigInput = pad => {
  $('#big').classList.add('no-mouse');
  if (Big.pad !== pad) { Big.pad = pad; $('#big-hints').innerHTML = bigHints(); }
};
const BIG_KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Escape: 'back', Backspace: 'back', PageUp: 'prev', PageDown: 'next', q: 'prev', e: 'next', f: 'fav', p: 'play' };
// Enter and Space press the focused button by themselves.
Big.onKey = e => {
  bigInput(false);
  const k = !e.ctrlKey && !e.metaKey && !e.altKey && BIG_KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (!k) return;
  e.preventDefault();
  Big.act(k);
};
function bigPoll(now) {
  if (!Big.on) return;
  requestAnimationFrame(bigPoll);
  for (const pad of navigator.getGamepads?.() || []) {
    if (!pad?.connected) continue;
    const r = LW.padPress(Big.held[pad.index] || {}, pad, now);
    Big.held[pad.index] = r.held;
    // While a game has focus the pad belongs to it.
    if (r.press.length && document.hasFocus()) for (const k of r.press) if (Big.on) { bigInput(true); Big.act(k); }
  }
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-big]');
  if (!b) return;
  switch (b.dataset.big) {
    case 'open': Big.key = b.dataset.k; return bigOpen(b.dataset.id);
    case 'app': { const x = listOf(S.apps.list).find(a => a.id === b.dataset.id); if (x && Date.now() >= Big.busy) { Big.busy = Date.now() + 4000; runApp(x); } return; }
    case 'tab': return bigTab(b.dataset.tab);
    case 'play': return bigPlay(game(Big.open));
    case 'fav': return toggleFav(game(Big.open));
    case 'back': return bigBack();
    case 'exit': return Big.stop();
  }
});
document.addEventListener('focusin', e => {
  const b = Big.on && e.target.closest?.('#big-ui [data-k]');
  if (!b) return;
  Big.key = b.dataset.k;
  const g = bigFocused(), now = $('#big-now');
  if (now) now.innerHTML = g ? `<h1>${esc(g.name)}</h1><p class="big-meta">${bigMeta(g)}</p>` : '';
  if (g || b.dataset.big === 'app') bigArt(g);
});
document.addEventListener('mousemove', () => { if (Big.on) $('#big').classList.remove('no-mouse'); });
