'use strict';
/* global S, LW, $, t, esc, svg, save, render, renderPanel, setting */
// Settings → Keyboard: the keys the user can change. LW.KEYS lists them; settings.keys holds only the ones that differ.

const Keys = { at: '', problem: '' }; // the action waiting for its new key, and why the last key pressed didn't do
const KEY_LABEL = { new: 'newShortcut', search: 'keySearch', fav: 'keyFav', details: 'keyDetails', big: 'bigScreen', fullscreen: 'fullscreen', bigPlay: 'bigPlay', bigFav: 'keyFav', bigPrev: 'keyPrev', bigNext: 'keyNext' };
const KEY_TEXT = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Escape: 'Esc' };

const keyText = key => key.split(' ').map(k => k === 'Meta' ? (S.info?.platform === 'macos' ? 'Cmd' : 'Win') : KEY_TEXT[k] || k).join('+');
const keyName = id => keyText(LW.keyFor(S.settings.keys, id));
// Whether an event is the fullscreen key, which also works in menus and fields unless it types text there.
const fullKey = e => { const key = LW.keyOf(e); return LW.keyAction(S.settings.keys, 'app', key) === 'fullscreen' && !LW.keyTypes(key); };
// Texts and language packs name the default keys; this puts the user's in their place. A key after a "+" is part of a fixed combination.
const withKeys = html => html.replace(/\+?<kbd>([^<]*)<\/kbd>/g, (m, k) => {
  const own = m[0] !== '+' && LW.KEYS.find(([, key, where]) => key === k && where !== 'big');
  return own ? `<kbd>${esc(keyName(own[0]))}</kbd>` : m;
});

function keyRow([id, first]) {
  const label = t(KEY_LABEL[id]), now = keyName(id), on = Keys.at === id, back = t('keyReset', keyText(first));
  return `<div class="key-row"><span>${esc(label)}</span>
    ${LW.keyFor(S.settings.keys, id) === first ? '' : `<button class="icon-btn" data-act="key-reset" data-key="${id}" title="${esc(back)}" aria-label="${esc(`${label}: ${back}`)}">${svg('undo')}</button>`}
    <button class="btn sm key ${on ? 'on' : ''}" data-act="key-set" data-key="${id}" aria-label="${esc(on ? t('keyPress') : t('keyChange', label, now))}">${on ? esc(t('keyPress')) : `<kbd>${esc(now)}</kbd>`}</button>
    ${on ? `<p class="note ext-warn" role="alert">${esc(Keys.problem)}</p>` : ''}</div>`;
}
function keysHtml() {
  const rows = big => LW.KEYS.filter(k => (k[2] === 'big') === big).map(keyRow).join('');
  const fixed = [['↑ ↓ ← →', 'keyMove'], ['Enter', 'keyEnter'], ['Esc', 'keyEsc'], ['Ctrl+F', 'keyFind'], ['Ctrl+Shift+D', 'keyDark']];
  return `<p class="set-intro">${esc(t('keysNote'))}</p>
    ${setting(t('keysApp'), rows(false), { acts: S.settings.keys ? `<button class="btn sm" data-act="keys-reset">${svg('undo')}${esc(t('keysReset'))}</button>` : '' })}
    ${setting(t('bigScreen'), rows(true))}
    ${setting(t('keysFixed'), fixed.map(([k, l]) => `<div class="key-row"><span>${esc(t(l))}</span><span>${k.split(' ').map(x => `<kbd>${x}</kbd>`).join(' ')}</span></div>`).join(''))}`;
}

function setKey(id, key) {
  const keys = { ...S.settings.keys, [id]: key };
  if (key === LW.KEYS.find(k => k[0] === id)[1]) delete keys[id];
  if (Object.keys(keys).length) S.settings.keys = keys; else delete S.settings.keys;
  Keys.at = '';
  save(); render(); // the toolbar and the search field name keys too
}
const focusKey = id => $(`[data-act=key-set][data-key=${id}]`)?.focus(); // it was redrawn

document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-act]'), id = b?.dataset.key;
  switch (b?.dataset.act) {
    case 'key-set': Object.assign(Keys, { at: Keys.at === id ? '' : id, problem: '' }); renderPanel(); return focusKey(id);
    case 'key-reset': case 'keys-reset': {
      if (!id) { delete S.settings.keys; Keys.at = ''; save(); render(); return focusKey('new'); }
      const key = LW.KEYS.find(k => k[0] === id)[1], problem = keyProblem(id, key);
      if (!problem) setKey(id, key); else { Object.assign(Keys, { at: id, problem }); renderPanel(); }
      return focusKey(id);
    }
  }
  if (Keys.at) { Keys.at = ''; renderPanel(); } // a click anywhere else keeps the key as it was
});

function keyProblem(id, key) {
  const taken = LW.keyTaken(S.settings.keys, id, key);
  return taken === 'fixed' ? t('keyFixed', keyText(key)) : taken && t('keyUsed', keyText(key), t(KEY_LABEL[taken]));
}
// While an action waits for its key, every key goes to it before the rest of the app sees it.
document.addEventListener('keydown', e => {
  const id = Keys.at;
  if (!id || !$('.key.on') || !$('#overlay').hidden) return;
  if (e.key === 'Tab') { Keys.at = ''; renderPanel(); return focusKey(id); } // leaves for the next control, as anywhere else
  e.preventDefault(); e.stopPropagation();
  const key = LW.keyOf(e);
  if (e.repeat || !key) return;
  if (key === 'Escape') Keys.at = ''; else Keys.problem = keyProblem(id, key);
  if (Keys.at && !Keys.problem) setKey(id, key); else renderPanel();
  focusKey(id);
}, true);
