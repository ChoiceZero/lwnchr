'use strict';
/* global S, LW, Big, $, pt, t, esc, link, withKeys, navShown, narrow, barNav, openMain, select, DOCS */
// The walkthrough: it dims the window, lights up one real part of it at a time and says what it does.
// It only points: it opens no page that asks a service for something, and changes nothing.

const Walk = { at: -1, steps: [], place: '' };
const navTab = open => { const i = navShown.findIndex(x => x.open === open && !narrow(x)); return i >= 0 && $(`:is(#side, #tabs) [data-i="${i}"]`); };
// [text key in PAGE, the part of the window]. A part the theme or the user's setup hides loses its step.
const WALK = [
  ['walkHello'],
  ['walkNav', () => $(barNav() ? '#nav' : '#side')],
  ['walkScan', () => $('#side [data-act=libraries], #nav-acts [data-act=libraries]')],
  ['walkAdd', () => $('.bar [data-act=new]')],
  ['walkList', () => $('#list')],
  ['walkFind', () => $('.list-head')],
  ['walkTabs', () => $('#lib-tabs')],
  ['walkPanel', () => $(S.settings.hidePanel ? '.bar [data-act=details]' : '#panel')],
  ['walkExplore', () => navTab('explore')],
  ['walkOwned', () => navTab('owned')],
  ['walkWish', () => navTab('wishlist')],
  ['walkOffers', () => navTab('offers')],
  ['walkApps', () => $('#side [data-act=apps-filter]') || navTab('apps')],
  ['walkBig', () => $('.bar [data-act=big]')],
  ['walkSettings', () => $('.bar [data-act=settings]')],
  ['walkHelp', () => $('.bar [data-act=help]')],
];
const shown = el => !!el && el.getClientRects().length > 0;

// The two ways to learn more, in Setup, Help and Settings.
const learnBtns = () => `<div class="field learn"><button class="btn" data-act="walk-start">${esc(pt('walkStart'))}</button><a class="btn" href="${DOCS}">${esc(pt('webDocs'))}</a></div>`;

Walk.start = () => {
  select(S.sel); // closes Setup, Help or Settings
  if (S.main !== 'library') openMain('library');
  Walk.steps = WALK.filter(([, part]) => !part || shown(part()));
  Walk.go(0);
  requestAnimationFrame(walkFollow);
};
Walk.end = () => { Walk.at = -1; $('#walk').hidden = true; $('#walk').innerHTML = ''; };
Walk.go = i => {
  if (i < 0) return;
  if (i >= Walk.steps.length) return Walk.end();
  const [key, part] = Walk.steps[i], last = i === Walk.steps.length - 1, box = $('#walk');
  Object.assign(Walk, { at: i, place: '' });
  part?.()?.scrollIntoView({ block: 'nearest' });
  if (box.hidden) box.innerHTML = '<div class="walk-hole"></div><div class="walk-card" role="dialog" aria-modal="true" aria-labelledby="walk-title" aria-describedby="walk-text" tabindex="-1"></div>';
  box.hidden = false;
  $('.walk-card').innerHTML = `<div class="note">${i + 1} / ${Walk.steps.length}</div><h2 id="walk-title">${esc(pt(key))}</h2><p id="walk-text">${withKeys(pt(`${key}Text`))}</p>
    ${last ? `<p>${link(DOCS, pt('webDocs'))}</p>` : ''}
    <div class="walk-acts">${last ? '' : `<button class="btn" data-act="walk-end">${esc(pt('skip'))}</button>`}<span></span>
      ${i ? `<button class="btn" data-act="walk-back">${esc(pt('back'))}</button>` : ''}<button class="btn primary" data-act="walk-next">${esc(pt(last ? 'finish' : 'next'))}</button></div>`;
  walkPlace();
  $('.walk-card').focus();
};
// Lights the part up and puts the card beside it, when either moved: lists that load, or the window's size, move them.
function walkPlace() {
  const el = Walk.steps[Walk.at][1]?.(), card = $('.walk-card'), hole = $('.walk-hole'), r = shown(el) && el.getBoundingClientRect(), pad = 4;
  const place = [r && [r.left, r.top, r.width, r.height], innerWidth, innerHeight, card.offsetHeight].join();
  if (place === Walk.place) return;
  Walk.place = place;
  const left = r ? Math.max(2, r.left - pad) : innerWidth / 2, top = r ? Math.max(2, r.top - pad) : innerHeight / 2;
  const right = r ? Math.min(innerWidth - 2, r.right + pad) : left, bottom = r ? Math.min(innerHeight - 2, r.bottom + pad) : top;
  hole.classList.toggle('none', !r);
  for (const [k, v] of Object.entries({ left, top, width: right - left, height: bottom - top })) hole.style[k] = `${v}px`;
  const at = r ? LW.placeCard({ left, top, right, bottom, width: right - left, height: bottom - top }, card.offsetWidth, card.offsetHeight, innerWidth, innerHeight)
    : { left: (innerWidth - card.offsetWidth) / 2, top: (innerHeight - card.offsetHeight) / 2 };
  card.style.left = `${at.left}px`; card.style.top = `${at.top}px`;
}
function walkFollow() {
  if (Walk.at < 0) return;
  if (!$('#overlay').hidden || Big.on) return Walk.end(); // a dropped file or an install link opened a panel over the app
  walkPlace();
  requestAnimationFrame(walkFollow);
}
Walk.onKey = e => {
  const button = e.target.closest?.('#walk a, #walk button');
  if (e.key === 'Escape') { e.preventDefault(); return Walk.end(); }
  if (e.key === 'ArrowRight' || (e.key === 'Enter' && !button && !e.repeat)) { e.preventDefault(); return Walk.go(Walk.at + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); return Walk.go(Walk.at - 1); }
  if (e.key !== 'Tab') return;
  // Tab stays in the card: the app behind it can't be used meanwhile.
  e.preventDefault();
  const all = [...$('.walk-card').querySelectorAll('a, button')], i = all.indexOf(document.activeElement);
  all[e.shiftKey ? (i <= 0 ? all.length : i) - 1 : (i + 1) % all.length].focus();
};

document.addEventListener('click', e => {
  switch (e.target.closest?.('[data-act]')?.dataset.act) {
    case 'walk-start': return Walk.start();
    case 'walk-next': return Walk.go(Walk.at + 1);
    case 'walk-back': return Walk.go(Walk.at - 1);
    case 'walk-end': return Walk.end();
  }
});
