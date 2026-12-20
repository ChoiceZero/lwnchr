// Pure helpers shared by the main process (require), the renderer (<script>) and tests.
const DAY = 864e5;

const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

const isUri = p => /^[a-z][\w+.-]*:\/\//i.test(String(p ?? ''));

function detectPlatform(p) {
  p = String(p ?? '');
  if (/^steam:/i.test(p)) return 'steam';
  if (/^com\.epicgames\.launcher:/i.test(p)) return 'epic';
  if (isUri(p) && !/^file:/i.test(p)) return 'link';
  return p ? 'local' : '';
}

const steamIdFromPath = p =>
  (String(p ?? '').match(/^steam:\/\/(?:rungameid|run|launch)\/(\d+)/i) || [])[1] || null;

// Steam search is fuzzy ("Minecraft" returns "Minecraft Dungeons"), so only accept an exact name match.
const pickSteamMatch = (items, q) => (items || []).find(i => norm(i.name) === norm(q)) || null;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodeEntities = s => String(s ?? '')
  .replace(/<[^>]*>/g, '')
  .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (m, e) =>
    e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1))
      : ENT[e.toLowerCase()] ?? m);

// First image/logo file named in a Wikipedia article's infobox wikitext.
const infoboxImage = w => (String(w ?? '').match(/\|\s*(?:image|logo)\s*=\s*(?:\[\[)?(?:File:|Image:)?([^|\]\n]+?\.(?:png|jpe?g|svg|webp|gif))/i) || [])[1]?.trim() || null;

function fmtDuration(ms) {
  const m = Math.round((ms || 0) / 6e4);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

// Record a price snapshot only when it changed or on a new day; keep a year of points.
function appendPrice(prices, snap) {
  const list = prices ? prices.slice() : [];
  const last = list[list.length - 1];
  const sameDay = last && Math.floor(last.t / DAY) === Math.floor(snap.t / DAY);
  if (last && last.cents === snap.cents && sameDay) return list;
  if (sameDay) list.pop();
  list.push({ t: snap.t, cents: snap.cents, currency: snap.currency });
  return list.slice(-365);
}

// Total playtime per local day for the last `days` days, oldest first.
function dailyTotals(sessions, days, now = Date.now()) {
  const end = new Date(now); end.setHours(0, 0, 0, 0);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end); d.setDate(d.getDate() - i);
    out.push({ day: d.getTime(), ms: 0 });
  }
  for (const s of sessions || []) {
    const d = new Date(s.t); d.setHours(0, 0, 0, 0);
    const slot = out.find(o => o.day === d.getTime());
    if (slot) slot.ms += s.ms;
  }
  return out;
}

const LW = { norm, isUri, detectPlatform, steamIdFromPath, pickSteamMatch, decodeEntities, infoboxImage, fmtDuration, appendPrice, dailyTotals };
if (typeof module === 'object') module.exports = LW;
