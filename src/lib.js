// Pure helpers shared by the main process (require), the renderer (<script>) and tests.
const DAY = 864e5;

const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

const isUri = p => /^[a-z][\w+.-]*:\/\//i.test(String(p ?? ''));

function detectPlatform(p) {
  p = String(p ?? '');
  if (/^steam:/i.test(p)) return 'steam';
  if (/^com\.epicgames\.launcher:/i.test(p) || /^heroic:\/\/launch(\/legendary|.*runner=legendary)/i.test(p)) return 'epic';
  if (/^goggalaxy:/i.test(p) || /^heroic:\/\/launch(\/gog|.*runner=gog)/i.test(p)) return 'gog';
  if (/^shell:AppsFolder\\/i.test(p)) return 'xbox';
  if (isUri(p) && !/^file:/i.test(p)) return 'link';
  return p ? 'local' : '';
}

// A shortcut's platform: emulator profile first, then what an importer recorded, then the path.
const platformOf = g => (g?.emulator ? 'emulator' : g?.platform || detectPlatform(g?.path));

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

// Where to see a game in its platform's store. Steam gets the exact page when the app id is known.
function storeUrl(g) {
  const q = encodeURIComponent(g?.name || '');
  const id = g?.steamAppId || steamIdFromPath(g?.path);
  const steam = id ? `https://store.steampowered.com/app/${id}/` : null;
  switch (platformOf(g)) {
    case 'steam': return steam || `https://store.steampowered.com/search/?term=${q}`;
    case 'epic': return `https://store.epicgames.com/browse?q=${q}`;
    case 'gog': return `https://www.gog.com/en/games?query=${q}`;
    case 'xbox': return `https://apps.microsoft.com/search?query=${q}`;
    default: return steam;
  }
}

// Search ignores case and accents: "pokemon" finds "Pokémon".
const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const matches = (g, q) => !q.trim() || q.trim().split(/\s+/).every(w => fold(g?.name).includes(fold(w)));

const SORTS = {
  name: (a, b) => fold(a.name).localeCompare(fold(b.name)),
  recent: (a, b) => (b.stats?.last || 0) - (a.stats?.last || 0),
  played: (a, b) => (b.stats?.playMs || 0) - (a.stats?.playMs || 0),
};
const sortGames = (list, key) => SORTS[key] ? list.slice().sort(SORTS[key]) : list;

// "Co-op, favorites ,co-op" -> ['Co-op', 'favorites']: trimmed, no blanks, no case-insensitive repeats.
function parseTags(text) {
  const seen = new Set();
  return String(text ?? '').split(',').map(s => s.trim()).filter(s => s && !seen.has(fold(s)) && seen.add(fold(s)));
}

// Split a list into labelled groups. by: 'platform' | 'tag' | anything else (one group).
// A game with several tags appears under each; untagged games go under ''.
function groupGames(list, by) {
  if (by !== 'platform' && by !== 'tag') return [{ key: null, games: list }];
  const groups = new Map();
  for (const g of list) {
    const keys = by === 'platform' ? [platformOf(g) || 'local'] : (g.tags?.length ? g.tags : ['']);
    for (const k of keys) (groups.get(k) || groups.set(k, []).get(k)).push(g);
  }
  return [...groups].map(([key, games]) => ({ key, games }))
    .sort((a, b) => (a.key === '') - (b.key === '') || fold(a.key).localeCompare(fold(b.key)));
}

// Small Markdown subset for CHANGELOG.md: #/##/### headings, - lists, paragraphs, **bold**, `code`,
// and [text](https://…) links. Input is escaped first, so it can't inject HTML.
function markdown(md) {
  const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const inline = s => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
  const out = [];
  let list = false;
  for (const line of String(md ?? '').split(/\r?\n/)) {
    const h = line.match(/^(#{1,3})\s+(.*)$/), li = line.match(/^\s*[-*]\s+(.*)$/);
    if (!li && list) { out.push('</ul>'); list = false; }
    if (h) out.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`);
    else if (li) { if (!list) { out.push('<ul>'); list = true; } out.push(`<li>${inline(li[1])}</li>`); }
    else if (line.trim()) out.push(`<p>${inline(line.trim())}</p>`);
  }
  if (list) out.push('</ul>');
  return out.join('');
}

// Valve KeyValues text (libraryfolders.vdf, appmanifest_*.acf) to nested objects.
function parseVdf(text) {
  const root = {}, stack = [root];
  const re = /"((?:[^"\\]|\\.)*)"|([{}])/g;
  let key = null, m;
  while ((m = re.exec(String(text ?? '')))) {
    const cur = stack[stack.length - 1];
    if (m[2] === '{') { const o = {}; if (key != null) cur[key] = o; stack.push(o); key = null; }
    else if (m[2] === '}') { if (stack.length > 1) stack.pop(); key = null; }
    else {
      const v = m[1].replace(/\\(.)/g, '$1');
      if (key == null) key = v; else { cur[key] = v; key = null; }
    }
  }
  return root;
}

// Steam installs its own runtimes as "apps"; they are not games.
const isSteamTool = name => /^(Proton|Steam Linux Runtime|Steamworks Common Redistributables|SteamVR)/i.test(String(name ?? ''));

// Output of `reg query <key> /s` to [{ key, valueName: data }].
function parseRegQuery(out) {
  const keys = [];
  let cur = null;
  for (const line of String(out ?? '').split(/\r?\n/)) {
    if (/^HKEY_/.test(line)) keys.push(cur = { key: line.trim() });
    else {
      const m = line.match(/^\s{2,}(.+?)\s{2,}REG_\w+(?:\s{2,}(.*))?$/);
      if (m && cur) cur[m[1]] = (m[2] ?? '').trim();
    }
  }
  return keys;
}

// Emulator argument template to argv: quoted parts stay one argument, {rom} etc. are filled in.
function splitArgs(template, vars = {}) {
  const out = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m;
  while ((m = re.exec(String(template ?? '')))) out.push((m[1] ?? m[2]).replace(/\{(\w+)\}/g, (s, k) => vars[k] ?? s));
  return out;
}

// "KEY=value" lines (a Proton profile's variables) to an object. Blank lines and # comments are skipped,
// and so is anything that is not a valid variable name.
function parseEnv(text) {
  const env = {};
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_]\w*)=(.*)$/);
    if (m) env[m[1]] = m[2].trim();
  }
  return env;
}

// GitHub rejects very long URLs, so cut text until its URL-encoded form fits in `max` characters.
function fitEncoded(text, max) {
  let s = String(text ?? '');
  while (encodeURIComponent(s).length > max) s = s.slice(0, Math.floor(s.length * 0.9));
  return s;
}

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

const LW = { parseEnv, fitEncoded, markdown, norm, isUri, detectPlatform, platformOf, storeUrl, matches, sortGames, parseTags, groupGames, steamIdFromPath, parseVdf, isSteamTool, parseRegQuery, splitArgs, pickSteamMatch, decodeEntities, infoboxImage, fmtDuration, appendPrice, dailyTotals };
if (typeof module === 'object') module.exports = LW;
