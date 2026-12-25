'use strict';
/* global S, LW, Ext, $, api, ask, flash, forget, t, xt, esc, svg, chipBtn, closeDetails, day, money, priceHtml, renderBar, renderPanel, save, tile */
// The Offers page, filled by plugins of type "offers": each has a tab with a grid of what shops and brands
// give away or sell for less. A plugin returns offers (LW.cleanOffers); lwnchr draws them, counts down to them and opens
// their pages in the browser or the shop's app. Nothing is requested until the page is open, and lwnchr never enters or claims anything.

// id: the plugin whose tab is open. when: '' (all), 'now', 'soon' or 'page'. shop: one shop, or ''. open: the offer in the details
// panel, kept as it was listed, so a search or a refresh doesn't empty the panel.
const Offers = { id: '', q: '', when: '', shop: '', open: null };

const offerPlugins = () => Ext.offerPlugins();
Offers.on = () => offerPlugins().length > 0;
const offerPlugin = () => offerPlugins().find(p => p.id === Offers.id) || offerPlugins()[0];
const canSearch = p => !!Ext.hooks[p.id]?.includes('search');
// The answer the page shows: a search when the plugin has one, else its list, which the search field then filters.
const offersAnswer = p => { const q = Offers.q.trim(); return q.length > 1 && canSearch(p) ? ask(p, 'search', { query: q }) : ask(p, 'offers', {}); };
const findOffer = id => { const p = offerPlugin(); return (p && offersAnswer(p).value?.items.find(o => o.id === id)) || (Offers.open?.id === id ? Offers.open : null); };

Offers.answered = hook => {
  if (S.main !== 'offers') return;
  if (hook === 'compare') { if (S.mode === 'offer') renderPanel(); } else Offers.render();
};

// "Ends in 4h 12m". Days without a time get a date instead of a countdown.
function offerTime(o) {
  const now = Date.now(), at = LW.offerState(o, now);
  if (at === 'over') return xt('offerOver');
  if (at === 'soon') return o.approx ? xt('offerFrom', day(o.start)) : xt('offerStarts', LW.fmtSpan(o.start - now));
  return !o.end ? xt('offerNoEnd') : o.approx ? xt('offerUntil', day(o.end)) : xt('offerEnds', LW.fmtSpan(o.end - now));
}
const offerLasts = o => o.start && o.end > o.start ? `${o.approx ? '~' : ''}${o.approx ? `${Math.max(1, Math.round((o.end - o.start) / 864e5))}d` : LW.fmtSpan(o.end - o.start)}` : '';
const offerArt = o => o.image ? `<img src="${esc(o.image)}" alt="" loading="lazy">` : `<span class="offer-ph" aria-hidden="true">${esc(o.mystery ? '?' : o.shop || o.title)}</span>`;

function offerCard(o) {
  const at = LW.offerState(o), lasts = offerLasts(o);
  const badge = o.mystery ? xt('offerMystery') : at === 'soon' ? xt('offersSoon') : o.kind;
  return `<div class="scard offer ${S.mode === 'offer' && Offers.open?.id === o.id ? 'sel' : ''}" data-act="offer-open" data-key="${esc(o.id)}" role="button" tabindex="0">
    <div class="cover">${offerArt(o)}${badge ? `<span class="badge ${at === 'soon' ? 'freeNow' : ''}">${esc(badge)}</span>` : ''}</div>
    <div class="smeta"><div class="name" title="${esc(o.title)}">${esc(o.title)}</div>
      <div class="sub"><span>${esc(o.shop)}</span>${o.price ? `<span class="price">${priceHtml(o)}</span>` : ''}</div>
      ${at === 'page' || (!o.end && !o.start && !o.eligibility) ? '' : `<div class="sub">${svg('clock')}<span><span data-offer-time="${esc(o.id)}">${esc(offerTime(o))}</span>${lasts ? ` · ${esc(xt('offerLasts', lasts))}` : ''}</span></div>`}
      ${o.eligibility ? `<div class="sub" title="${esc(o.eligibility)}">${svg('user')}<span>${esc(o.eligibility)}</span></div>` : ''}</div>
  </div>`;
}

function offersBody(p, r) {
  const q = Offers.q.trim(), local = canSearch(p) ? '' : q;
  const items = r.items.filter(o => LW.offerState(o) !== 'over' && (!Offers.shop || o.shop === Offers.shop) && LW.matches({ name: o.title, tags: [o.shop, o.kind].filter(Boolean) }, local));
  // Short lists go above the long one.
  const groups = ['soon', 'page', 'now'].filter(k => !Offers.when || Offers.when === k).map(k => [k, items.filter(o => LW.offerState(o) === k)]).filter(([, l]) => l.length);
  groups.forEach(([k, l]) => { if (k === 'soon') l.sort((a, b) => a.start - b.start); });
  if (!groups.length) return `<p class="store-empty">${esc(xt('dbNone'))}</p>`;
  const heads = { now: 'offersNow', soon: 'offersSoon', page: 'offersPage' };
  return groups.map(([k, l]) => `${groups.length > 1 ? `<div class="group-h">${esc(xt(heads[k]))}<span class="n">${l.length}</span></div>` : ''}<div class="store-grid">${l.map(offerCard).join('')}</div>`).join('');
}

Offers.render = () => {
  const p = offerPlugin(), el = $('#store'), top = el.scrollTop, had = document.activeElement;
  if (!p) return;
  const typing = had?.id === 'oq', key = el.contains(had) && had.dataset.key, a = offersAnswer(p), r = a.value;
  const live = (r?.items || []).filter(o => LW.offerState(o) !== 'over'), states = ['soon', 'page', 'now'].filter(k => live.some(o => LW.offerState(o) === k));
  const shops = [...new Set(live.map(o => o.shop).filter(Boolean))].sort((x, y) => x.localeCompare(y));
  // A filter the new answer has nothing for would leave the page empty.
  if (r && !states.includes(Offers.when)) Offers.when = '';
  if (r && !shops.includes(Offers.shop)) Offers.shop = '';
  const bar = $('#db-tabs'), focused = bar.contains(had);
  bar.hidden = offerPlugins().length < 2;
  bar.innerHTML = offerPlugins().map(x => `<button class="mtab ${x === p ? 'on' : ''}" role="tab" aria-selected="${x === p}" aria-controls="store" tabindex="${x === p ? 0 : -1}" data-act="offers-tab" data-v="${esc(x.id)}">${esc(x.manifest.name)}</button>`).join('');
  if (focused) bar.querySelector('.on')?.focus();
  const label = esc(xt('dbSearch', p.manifest.name));
  el.innerHTML = `<div class="store-tools">
      <label class="search">${svg('search')}<input id="oq" type="search" autocomplete="off" spellcheck="false" value="${esc(Offers.q)}" placeholder="${label}" aria-label="${label}"></label>
      ${states.length > 1 ? `<div class="chips" role="group">${chipBtn('offers-when', '', Offers.when, xt('offersAll'))}${states.map(k => chipBtn('offers-when', k, Offers.when, xt({ now: 'offersNow', soon: 'offersSoon', page: 'offersPage' }[k]))).join('')}</div>` : ''}
      ${shops.length > 1 ? `<select id="offers-shop" class="input" aria-label="${esc(xt('offersShop'))}"><option value="">${esc(xt('offersShops'))}</option>${shops.map(s => `<option ${s === Offers.shop ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}
      <button class="btn sm" data-act="offers-refresh" ${a.busy ? 'disabled' : ''}>${svg('refresh')}${esc(xt('statsRefresh'))}</button>
      <button class="btn sm" data-act="ext-settings" data-id="${esc(p.id)}">${svg('settings')}${esc(xt('configure'))}</button>
    </div>
    ${r?.note ? `<p class="note">${esc(r.note)}</p>` : ''}
    ${a.busy ? `<p class="store-empty">${esc(t('loading'))}</p>` : a.error ? `<p class="note ext-warn">${esc(xt('statsError', p.manifest.name, a.error))}</p>` : r ? offersBody(p, r) : `<p class="store-empty">${esc(xt('dbNone'))}</p>`}
    ${r?.credit.length ? `<p class="note">${esc(xt('offersData'))} ${r.credit.map(c => `<a href="${esc(c.url)}">${esc(c.label)}</a>`).join(', ')}.</p>` : ''}
    <p class="note">${esc(xt('offersNote'))}</p>`;
  el.scrollTop = top;
  if (typing) { const i = $('#oq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  else if (key) [...el.querySelectorAll('.offer')].find(x => x.dataset.key === key)?.focus({ preventScroll: true });
};

/* ---------- details panel ---------- */
Offers.panelHtml = () => {
  const o = Offers.open, p = offerPlugin();
  if (!o || !p) return '';
  // Known only after the plugin ran once, which it did to list this offer.
  const c = !o.page && Ext.hooks[p.id]?.includes('compare') ? ask(p, 'compare', { offer: { id: o.id, title: o.title } }) : null, v = c?.value;
  const date = x => o.approx ? day(x) : new Date(x).toLocaleString(S.settings.lang, { dateStyle: 'medium', timeStyle: 'short' });
  const dated = !o.page && (o.start || o.end || o.eligibility), none = xt('offerNotGiven');
  const app = LW.launcherLink(o.url, S.info.platform);
  const rows = [[xt('offerShop'), o.shop], [xt('offerKind'), o.kind], [xt('offerPlatforms'), o.platforms],
    ...(dated ? [[xt(o.approx ? 'offerListed' : 'offerStart'), o.start ? date(o.start) : none], [xt('offerEnd'), o.end ? date(o.end) : none], [xt('offerDuration'), offerLasts(o) || none]] : []),
    [xt('offerWho'), o.eligibility]].filter(x => x[1]);
  return `<div class="hero">${offerArt(o)}</div>
    <div class="card">
      <div class="card-head"><h2>${esc(o.title)}</h2>${closeDetails()}</div>
      ${dated || o.price ? `<div class="tiles">${dated ? tile(xt('offerStatus'), `<small data-offer-time="${esc(o.id)}">${esc(offerTime(o))}</small>`) : ''}
        ${o.price ? tile(t('price'), `<span class="price">${priceHtml(o)}</span>`) : ''}
        ${v?.lowest ? tile(t('lowest'), `${esc(money(v.lowest.price.cents, v.lowest.price.currency))}${v.lowest.t ? ` <small>${esc(day(v.lowest.t))}</small>` : ''}`) : ''}</div>` : ''}
      ${o.description && o.description !== o.title ? `<p class="desc store-desc">${esc(o.description)}</p>` : ''}
      <dl class="kv">${rows.map(([k, x]) => `<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join('')}</dl>
      <div class="actions">${app ? `<button class="btn" data-act="offer-launch">${svg('external')}${esc(xt('offerLaunch', app.name))}</button>` : ''}<a class="btn primary" href="${esc(o.url)}">${svg('external')}${esc(xt('offerOpen'))}</a></div>
      ${!c ? '' : `<h3>${esc(xt('offerCompare'))}</h3>${c.busy ? `<p class="note">${esc(t('loading'))}</p>` : c.error ? `<p class="note ext-warn">${esc(xt('statsError', p.manifest.name, c.error))}</p>`
        : `${v?.deals.length ? `<ul class="st-links">${[...v.deals].sort((x, y) => x.price.cents - y.price.cents).map(d => `<li><a href="${esc(d.url)}">${esc(d.store)}</a><span class="price">${priceHtml(d)}</span></li>`).join('')}</ul>` : `<p class="note">${esc(xt('dbNone'))}</p>`}
          ${v?.links.length ? `<h3>${esc(xt('offerElsewhere'))}</h3><div class="db-links">${v.links.map(l => `<a href="${esc(l.url)}">${esc(l.label)}${svg('external')}</a>`).join('')}</div>` : ''}
          ${v?.note ? `<p class="note">${esc(v.note)}</p>` : ''}`}`}
    </div>`;
};

// The countdowns move on by themselves; the next redraw drops what ended.
setInterval(() => {
  if (S.main !== 'offers' || document.hidden) return;
  document.querySelectorAll('[data-offer-time]').forEach(el => { const o = findOffer(el.dataset.offerTime); if (o) el.textContent = offerTime(o); });
}, 60e3);

let offerSearchTimer;
document.addEventListener('input', e => {
  if (e.target.id !== 'oq') return;
  Offers.q = e.target.value;
  clearTimeout(offerSearchTimer);
  offerSearchTimer = setTimeout(() => { if (S.main === 'offers') Offers.render(); }, 450);
});
document.addEventListener('change', e => { if (e.target.id === 'offers-shop') { Offers.shop = e.target.value; Offers.render(); $('#offers-shop')?.focus(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act^="offers-"], [data-act="offer-open"], [data-act="offer-launch"]');
  if (!b) return;
  switch (b.dataset.act) {
    case 'offers-tab':
      Object.assign(Offers, { id: b.dataset.v, q: '', when: '', shop: '', open: null });
      if (S.mode === 'offer') { S.mode = 'view'; renderPanel(); }
      Offers.render(); $('#store').scrollTop = 0; return $('#db-tabs .on')?.focus();
    case 'offers-when': Offers.when = b.dataset.v; Offers.render(); return $('#store .chip-btn.on')?.focus();
    case 'offers-refresh': forget(offerPlugin()); return Offers.render();
    case 'offer-launch': {
      const app = LW.launcherLink(Offers.open?.url, S.info.platform);
      return app && api.launch({ id: Offers.open.id, path: app.uri }).then(r => r.error && flash(esc(t('launchFail', r.error)), true));
    }
    case 'offer-open':
      Offers.open = findOffer(b.dataset.key);
      if (!Offers.open) return;
      Object.assign(S, { mode: 'offer', draft: null });
      if (S.settings.hidePanel) { S.settings.hidePanel = false; save(); }
      renderBar(); renderPanel(); return Offers.render();
  }
});
