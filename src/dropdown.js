'use strict';
/* global LW, esc, svg */
// One menu for every <select>. The system draws the native one, which a theme can't style (a gray GTK menu on Linux).
// The <select> stays the control: it keeps the value, the label and the events the rest of the app listens to.

let menu = null; // { el, sel, at, typed, timer } while one is open

function openMenu(sel) {
  const item = o => `<div class="menu-item" role="option" id="menu-${o.index}" data-i="${o.index}" aria-selected="${o.selected}"><span>${esc(o.label)}</span>${o.selected ? svg('check') : ''}</div>`;
  const el = Object.assign(document.createElement('div'), { className: 'menu', tabIndex: -1, role: 'listbox', ariaLabel: sel.ariaLabel || sel.labels[0]?.textContent || '' });
  el.innerHTML = [...sel.children].map(c => c.tagName === 'OPTGROUP'
    ? `<div role="group" aria-label="${esc(c.label)}"><div class="menu-h" aria-hidden="true">${esc(c.label)}</div>${[...c.children].map(item).join('')}</div>` : item(c)).join('');
  const r = sel.getBoundingClientRect();
  el.style.minWidth = `${r.width}px`;
  document.body.append(el);
  const { top, height } = LW.placeMenu(r.top, r.bottom, el.offsetHeight, innerHeight);
  Object.assign(el.style, { top: `${top}px`, height: `${height}px`, left: `${Math.max(8, Math.min(r.left, innerWidth - el.offsetWidth - 8))}px` });
  menu = { el, sel, at: -1, typed: '', timer: 0 };
  sel.classList.add('open');
  pointMenu(Math.max(0, sel.selectedIndex));
  el.addEventListener('blur', () => closeMenu()); // a click elsewhere, or another window
  el.addEventListener('keydown', onMenuKey);
  el.addEventListener('mousemove', e => { const i = e.target.closest('.menu-item')?.dataset.i; if (i) pointMenu(+i, false); });
  el.addEventListener('click', e => { const i = e.target.closest('.menu-item')?.dataset.i; if (i) pickMenu(+i); });
  el.focus({ preventScroll: true });
}

function closeMenu(refocus) {
  if (!menu) return;
  const { el, sel } = menu;
  menu = null; // first: removing the menu blurs it
  el.remove();
  sel.classList.remove('open');
  if (refocus) sel.focus({ preventScroll: true });
}

function pointMenu(i, scroll = true) {
  const next = menu.el.querySelector(`#menu-${i}`);
  if (!next || i === menu.at) return;
  menu.el.querySelector('.on')?.classList.remove('on');
  next.classList.add('on');
  menu.at = i;
  menu.el.setAttribute('aria-activedescendant', next.id);
  if (scroll) next.scrollIntoView({ block: 'nearest' });
}

function pickMenu(i) {
  const { value } = menu.sel.options[i], id = menu.sel.id;
  // The page may have been redrawn under the menu.
  if (!menu.sel.isConnected && id && document.getElementById(id)) menu.sel = document.getElementById(id);
  const { sel } = menu, changed = sel.value !== value;
  closeMenu(true);
  if (!changed) return;
  sel.value = value;
  for (const type of ['input', 'change']) sel.dispatchEvent(new Event(type, { bubbles: true }));
  if (!sel.isConnected && id) document.getElementById(id)?.focus();
}

function onMenuKey(e) {
  if (e.key === 'F11') return;
  e.stopPropagation(); // the app's own keys wait until the menu is closed
  const { sel, at } = menu, last = sel.options.length - 1;
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + 8, PageUp: at - 8, Home: 0, End: last }[e.key];
  if (to !== undefined) { e.preventDefault(); return pointMenu(Math.max(0, Math.min(last, to))); }
  if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); return closeMenu(true); }
  if (e.key === 'Enter' || (e.key === ' ' && !menu.typed)) { e.preventDefault(); return pickMenu(at); }
  if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  clearTimeout(menu.timer);
  menu.typed += e.key;
  menu.timer = setTimeout(() => { if (menu) menu.typed = ''; }, 700);
  pointMenu(LW.typeahead([...sel.options].map(o => o.label), at, menu.typed));
}

document.addEventListener('mousedown', e => {
  const sel = e.target.closest?.('select');
  if (!sel || e.button || sel.disabled) return;
  e.preventDefault(); // keeps the system's menu closed
  if (menu?.sel === sel) return closeMenu(true);
  closeMenu();
  openMenu(sel);
}, true);
document.addEventListener('keydown', e => {
  if (e.target.tagName !== 'SELECT' || e.ctrlKey || e.metaKey || !['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
  e.preventDefault(); e.stopPropagation();
  openMenu(e.target);
}, true);
document.addEventListener('scroll', e => { if (menu && e.target !== menu.el) closeMenu(); }, true);
addEventListener('resize', () => closeMenu());
