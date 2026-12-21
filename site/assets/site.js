// Docs sidebar: open on wide screens, folded behind "Docs menu" on narrow ones. Without JS it stays open.
const nav = document.querySelector('.side details');
if (nav) {
  const narrow = matchMedia('(max-width: 960px)');
  const fit = () => { nav.open = !narrow.matches; };
  fit();
  narrow.addEventListener('change', fit);
}
