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
  if (/^heroic:\/\/launch(\/nile|.*runner=nile)/i.test(p)) return 'amazon';
  if (/^heroic:\/\/launch(\/sideload|.*runner=sideload)/i.test(p)) return 'heroic';
  if (/^lutris:/i.test(p)) return 'lutris';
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
    e[0] === '#' ? codePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1), m)
      : ENT[e.toLowerCase()] ?? m);
// A numeric entity outside Unicode stays as written instead of throwing.
const codePoint = (n, raw) => Number.isInteger(n) && n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : raw;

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

// Search ignores case and accents: "pokemon" finds "Pokémon". Every word must appear in the name, description,
// developer, publisher, genres or collections.
const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const searchText = g => fold([g?.name, g?.description, g?.meta?.developer, g?.meta?.publisher, g?.meta?.genres, ...(g?.tags || [])].join(' '));
const matches = (g, q) => !q.trim() || (t => q.trim().split(/\s+/).every(w => t.includes(fold(w))))(searchText(g));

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

// A gallery link to the base URL its files are fetched from: a GitHub repo (optionally /tree/<branch>) maps to its raw
// files; any other https:// folder or gallery.json link is used as is. Anything else is null.
function galleryBase(url) {
  const s = String(url ?? '').trim();
  const gh = s.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/tree\/([\w./-]+?))?\/?$/);
  if (gh) return `https://raw.githubusercontent.com/${gh[1]}/${gh[2]}/${gh[3] || 'HEAD'}/`;
  if (/^https:\/\/[a-z0-9.-]+(:\d+)?(\/[\w.~%+-]+)*\/?$/i.test(s) && !/[?#]/.test(s)) return s.replace(/\/?(gallery\.json)?$/, '/');
  return null;
}

// Is version a newer than b? Compares dotted numbers; a pre-release suffix sorts before the release.
function isNewer(a, b) {
  const parse = v => String(v ?? '0').split('-');
  const [ma, pa] = parse(a), [mb, pb] = parse(b);
  const na = ma.split('.').map(n => +n || 0), nb = mb.split('.').map(n => +n || 0);
  for (let i = 0; i < Math.max(na.length, nb.length); i++) if ((na[i] || 0) !== (nb[i] || 0)) return (na[i] || 0) > (nb[i] || 0);
  return !pa && !!pb;
}

// Steam's binary KeyValues (appcache/stats/*.bin): a type byte, a null-terminated key, then the value. 8 or 11 ends a map.
function parseBinaryVdf(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), td = new TextDecoder();
  let i = 0;
  const str = () => { const s = i; while (i < b.length && b[i]) i++; return td.decode(b.subarray(s, i++)); };
  const map = () => {
    const o = {};
    while (i < b.length) {
      const type = b[i++];
      if (type === 8 || type === 11) return o;
      const k = str();
      if (i > b.length) return o;
      if (type === 0) o[k] = map();
      else if (type === 1) o[k] = str();
      else if (type === 2) { o[k] = dv.getInt32(i, true); i += 4; }
      else if (type === 3) { o[k] = dv.getFloat32(i, true); i += 4; }
      else if (type === 4 || type === 6) { o[k] = dv.getUint32(i, true); i += 4; }
      else if (type === 7) { o[k] = String(dv.getBigUint64(i, true)); i += 8; }
      else if (type === 10) { o[k] = String(dv.getBigInt64(i, true)); i += 8; }
      else return o; // unknown type: stop rather than misread the rest
    }
    return o;
  };
  try { return map(); } catch { return {}; }
}

// lwnchr language codes to the names Steam uses for its languages.
const STEAM_LANGS = { en: 'english', es: 'spanish', 'es-419': 'latam', fr: 'french', de: 'german', it: 'italian', pt: 'portuguese', 'pt-BR': 'brazilian', ru: 'russian',
  ja: 'japanese', ko: 'koreana', 'zh-CN': 'schinese', 'zh-TW': 'tchinese', pl: 'polish', tr: 'turkish', nl: 'dutch', sv: 'swedish', da: 'danish', fi: 'finnish',
  no: 'norwegian', cs: 'czech', hu: 'hungarian', uk: 'ukrainian', ar: 'arabic', th: 'thai', ro: 'romanian', el: 'greek', bg: 'bulgarian', vi: 'vietnamese', id: 'indonesian' };
const steamLang = code => STEAM_LANGS[code] || STEAM_LANGS[String(code || '').split('-')[0]] || 'english';

// A game's achievements from Steam's local cache: UserGameStatsSchema_<app>.bin (names, icons) and
// UserGameStats_<account>_<app>.bin, where each achievement is one bit of a stat's "data".
function steamAchievements(schema, user, appId, lang = 'english') {
  const stats = Object.values(schema || {})[0]?.stats || {}, cache = user?.cache || {};
  const pick = o => o && typeof o === 'object' ? o[lang] || o.english || '' : String(o ?? '');
  const out = [];
  for (const [sid, st] of Object.entries(stats)) {
    if (!st?.bits || typeof st.bits !== 'object') continue;
    const data = Number(cache[sid]?.data || 0) >>> 0, times = cache[sid]?.AchievementTimes || {};
    for (const [bit, a] of Object.entries(st.bits)) {
      const d = a?.display || {}, unlocked = ((data >>> Number(bit)) & 1) === 1;
      out.push({
        id: String(a?.name ?? `${sid}_${bit}`), name: pick(d.name), description: pick(d.desc), hidden: String(d.hidden) === '1', unlocked,
        unlockedAt: unlocked && times[bit] ? Number(times[bit]) * 1000 : undefined,
        icon: d.icon ? `https://cdn.akamai.steamstatic.com/steamcommunity/public/images/apps/${appId}/${d.icon}` : undefined,
      });
    }
  }
  return out;
}

// RPCS3's TROPUSR.DAT (big-endian): a 48-byte header, 32-byte table headers, then entries. Type 6 entries hold
// each trophy's id, state (1 = unlocked) and unlock time in microseconds since year 1.
function parseTropusr(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), out = {};
  if (b.length < 48 || dv.getUint32(0) !== 0x818F54AD) return out;
  const tables = Math.min(dv.getUint32(8), 16);
  for (let t = 0; t < tables && 48 + t * 32 + 32 <= b.length; t++) {
    const h = 48 + t * 32, count = Math.min(dv.getUint32(h + 12), 1000);
    if (dv.getUint32(h) !== 6) continue;
    let e = Number(dv.getBigUint64(h + 16));
    for (let n = 0; n < count && e + 40 <= b.length; n++) {
      const id = dv.getUint32(e + 16), unlocked = dv.getUint32(e + 20) === 1;
      const ms = Number(dv.getBigUint64(e + 32) / 1000n) - 62135596800000;
      out[id] = { unlocked, at: unlocked && ms > 946684800000 && ms < Date.now() + 864e5 ? ms : undefined };
      e += 16 + dv.getUint32(e + 4);
    }
  }
  return out;
}

// A PS3 trophy list (TROPCONF.SFM, TROP.SFM or TROP_xx.SFM): plain XML with one <trophy> per trophy.
const GRADES = { P: 'platinum', G: 'gold', S: 'silver', B: 'bronze' };
function parseTrophyXml(xml) {
  const s = String(xml ?? ''), tag = (src, name) => decodeEntities(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(src)?.[1]?.trim() || '');
  const trophies = [...s.matchAll(/<trophy\b([^>]*)>([\s\S]*?)<\/trophy>/g)].map(([, attrs, body]) => ({
    id: Number(/\bid="(\d+)"/.exec(attrs)?.[1]), name: tag(body, 'name'), description: tag(body, 'detail'),
    hidden: /\bhidden="yes"/.test(attrs), grade: GRADES[/\bttype="(\w)"/.exec(attrs)?.[1]] || 'bronze',
  })).filter(x => Number.isFinite(x.id));
  return { title: tag(s, 'title-name'), npcommid: tag(s, 'npcommid'), trophies };
}

// A sync's fresh list replaces the synced achievements. Manual changes survive, labelled, until the platform agrees with them;
// achievements the user added by hand always stay. "synced" and "syncedAt" keep what the platform said.
function mergeAchievements(prev = [], fresh = []) {
  const old = new Map(prev.map(a => [a.id, a])), ids = new Set(fresh.map(a => a.id));
  const out = fresh.map(a => {
    const o = old.get(a.id);
    return o?.manual && !o.added && o.unlocked !== a.unlocked
      ? { ...a, unlocked: o.unlocked, unlockedAt: o.unlockedAt, manual: true, synced: a.unlocked, syncedAt: a.unlockedAt }
      : { ...a, synced: a.unlocked, syncedAt: a.unlockedAt };
  });
  return [...out, ...prev.filter(a => a.added && !ids.has(a.id))];
}

// Environment that asks a program for a language: 'pt-BR' gives LANG=pt_BR.UTF-8. Wine and Proton read it too.
const REGIONS = { en: 'US', es: 'ES', fr: 'FR', de: 'DE', it: 'IT', pt: 'PT', ru: 'RU', ja: 'JP', ko: 'KR', zh: 'CN', pl: 'PL', tr: 'TR', nl: 'NL', sv: 'SE',
  da: 'DK', fi: 'FI', no: 'NO', nb: 'NO', cs: 'CZ', hu: 'HU', uk: 'UA', ar: 'SA', th: 'TH', ro: 'RO', el: 'GR', bg: 'BG', vi: 'VN', id: 'ID', ca: 'ES', eu: 'ES', gl: 'ES' };
function localeEnv(code) {
  const m = /^([a-z]{2,3})(?:-([A-Za-z]{2}|\d{3}))?$/.exec(code || '');
  if (!m) return {};
  const region = m[2] && /^[A-Za-z]{2}$/.test(m[2]) ? m[2].toUpperCase() : REGIONS[m[1]] || m[1].toUpperCase();
  const loc = `${m[1]}_${region}`;
  return { LANG: `${loc}.UTF-8`, LC_ALL: `${loc}.UTF-8`, LANGUAGE: loc };
}

// Markup from language packs: a few text tags survive, links only to https or in-app pages; everything else is escaped.
const SAFE_TAGS = new Set(['a', 'b', 'i', 'em', 'strong', 'code', 'kbd', 'small', 'br', 'p', 'h3', 'h4', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 's']);
function safeHtml(text) {
  return String(text ?? '').replace(/<(\/?)([a-z][a-z0-9]*)\b([^<>]*)>|[<>]/gi, (m, close, tag, attrs) => {
    const name = tag?.toLowerCase();
    if (!name || !SAFE_TAGS.has(name)) return m.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (close) return `</${name}>`;
    const href = name === 'a' && /\bhref\s*=\s*"(https:\/\/[^"\s<>]*|#)"/i.exec(attrs)?.[1];
    const page = name === 'a' && /\bdata-page\s*=\s*"([a-z]+)"/i.exec(attrs)?.[1];
    const cls = /\bclass\s*=\s*"([a-z -]+)"/i.exec(attrs)?.[1];
    return `<${name}${href ? ` href="${href}"` : ''}${page ? ` data-page="${page}"` : ''}${cls ? ` class="${cls}"` : ''}>`;
  });
}

const LAYOUT = { sidebar: ['left', 'right', 'hidden'], panel: ['right', 'left', 'bottom'], toolbar: ['top', 'bottom'], density: ['comfortable', 'compact'] };
// Raw theme CSS may not load anything from the network: escapes (u\\72l) are dropped so url() can't hide,
// then @import rules, url() (except data: URIs) and quoted URLs (image-set("https://…")) go.
const themeCss = css => css.slice(0, 100000).replace(/\\/g, '').replace(/@import[^;]*;?/gi, '')
  .replace(/url\s*\([^)]*\)/gi, u => /^url\s*\(\s*['"]?data:/i.test(u) ? u : 'none')
  .replace(/(["'])\s*(?:[a-z][a-z0-9+.-]*:)?\/\/[^"']*\1/g, '""');
const cssSafe = v => typeof v === 'string' && v.length < 300 && !/[;{}<>]|url\s*\(|expression|@import/i.test(v);

// A theme JSON to what the page applies: CSS variables, layout attributes and the main grid.
// Unknown or unsafe values fall back to the defaults, so a broken theme can't hide the panel or toolbar.
// Raw css may only use data: URLs, so a theme can't load anything from the network.
function themeStyle(theme) {
  const t = theme && typeof theme === 'object' ? theme : {};
  const vars = {};
  for (const [k, v] of Object.entries(t.colors || {})) if (/^[a-z][a-z0-9-]{0,40}$/.test(k) && cssSafe(v)) vars[`--${k}`] = v;
  if (cssSafe(t.font?.family)) vars['--font'] = t.font.family;
  const px = (v, min, max) => Number.isFinite(+v) && v !== '' && v !== null ? `${Math.min(max, Math.max(min, +v))}px` : null;
  const set = (k, v) => { if (v) vars[k] = v; };
  set('--font-size', px(t.font?.size, 10, 18));
  set('--radius', px(t.radius?.large, 0, 24));
  set('--radius-sm', px(t.radius?.small, 0, 16));
  const L = t.layout || {};
  const attrs = Object.fromEntries(Object.entries(LAYOUT).map(([k, ok]) => [k, ok.includes(L[k]) ? L[k] : ok[0]]));
  set('--side-w', px(L.sidebarWidth, 140, 320));
  set('--panel-w', px(L.panelWidth, 320, 640));
  set('--panel-h', px(L.panelHeight, 200, 520));
  // Grid areas: the sidebar sits on its side, the panel beside or below the list.
  const side = attrs.sidebar !== 'hidden';
  let areas, columns, rows = 'minmax(0, 1fr)';
  if (attrs.panel === 'bottom') {
    const top = ['col'], bottom = ['panel'], cols = ['minmax(0, 1fr)'];
    if (side) { const f = attrs.sidebar === 'left' ? 'unshift' : 'push'; top[f]('side'); bottom[f]('side'); cols[f]('var(--side-w)'); }
    areas = `"${top.join(' ')}" "${bottom.join(' ')}"`; columns = cols.join(' '); rows = 'minmax(0, 1fr) var(--panel-h)';
  } else {
    const order = attrs.panel === 'left' ? ['panel', 'col'] : ['col', 'panel'];
    if (side) attrs.sidebar === 'left' ? order.unshift('side') : order.push('side');
    areas = `"${order.join(' ')}"`;
    columns = order.map(a => a === 'col' ? 'minmax(0, 1fr)' : a === 'side' ? 'var(--side-w)' : 'var(--panel-w)').join(' ');
  }
  return { vars, attrs, grid: { areas, columns, rows }, scheme: t.scheme === 'light' ? 'light' : 'dark', css: typeof t.css === 'string' ? themeCss(t.css) : '' };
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
  // One entry per day and currency: a region change starts a separate history instead of replacing today's price.
  const same = last && sameDay && (last.currency || 'USD') === (snap.currency || 'USD');
  if (same && last.cents === snap.cents) return list;
  if (same) list.pop();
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

/* ---------- metadata from plugins ---------- */
// Plugins are untrusted: everything they return is cut to known fields, plain strings and https:// links.
const text = (v, n = 500) => typeof v === 'string' ? v.slice(0, n) : '';
const https = v => /^https:\/\//.test(text(v, 2000)) ? text(v, 2000) : '';
const num0 = v => Number.isFinite(v) ? v : undefined;
const appId = v => /^\d+$/.test(String(v ?? '')) ? String(v) : undefined;
const META_KEYS = ['source', 'developer', 'publisher', 'release', 'genres', 'reviews', 'metacritic'];
function cleanMeta(m) {
  const o = {};
  for (const k of META_KEYS) { const v = m?.[k]; if (Number.isFinite(v)) o[k] = v; else if (text(v)) o[k] = text(v, 300); }
  const url = https(m?.url);
  return url ? { ...o, url } : o;
}
const cleanPrice = p => p && Number.isFinite(p.cents) && p.cents >= 0
  ? { cents: Math.round(p.cents), base: num0(p.base), discount: num0(p.discount), currency: /^[A-Z]{3}$/.test(p.currency) ? p.currency : 'USD' } : null;
// A store item: { key, service, name, image, hero, url, steamAppId?, description, meta, price, players?, badge? }, or null without a name.
function cleanStoreItem(x, fallbackService) {
  const name = text(x?.name, 200);
  if (!name) return null;
  const service = text(x.service, 30) || fallbackService, image = https(x.image), steamAppId = appId(x.steamAppId);
  return {
    key: `${service}:${text(String(x.id ?? ''), 200) || steamAppId || norm(name)}`, service, name, image, hero: https(x.hero) || image, steamAppId,
    url: https(x.url) || storeUrl({ name, platform: service }) || '', description: text(x.description, 4000), meta: cleanMeta(x.meta),
    price: cleanPrice(x.price), players: num0(x.players), badge: x.badge === 'freeNow' ? 'freeNow' : undefined,
  };
}

/* ---------- plugin checks ---------- */
// Hooks lwnchr calls, by plugin type.
/* ---------- SQLite ---------- */
// The rows of one table in an SQLite database file, as objects by column name, or null if the file isn't SQLite.
// Read-only and small: rowid tables and overflow pages, enough for Lutris's pga.db and itch's butler.db.
// shortcut: no WITHOUT ROWID tables and no WAL; changes still waiting in a -wal file are missed until SQLite checkpoints them.
function sqliteRows(bytes, table) {
  const b = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes || []);
  if (b.length < 100 || new TextDecoder().decode(b.subarray(0, 15)) !== 'SQLite format 3') return null;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const pageSize = dv.getUint16(16) === 1 ? 65536 : dv.getUint16(16), usable = pageSize - b[20];
  const start = n => (n - 1) * pageSize;
  const varint = (a, at) => {
    let v = 0;
    for (let i = 0; i < 9; i++) {
      const c = a[at + i];
      if (i === 8) return [v * 256 + c, at + 9];
      v = v * 128 + (c & 127);
      if (c < 128) return [v, at + i + 1];
    }
  };
  // A cell's payload, following its overflow pages when it doesn't fit on the page.
  const payload = (at, size) => {
    const X = usable - 35;
    if (size <= X) return b.subarray(at, at + size);
    const M = Math.floor((usable - 12) * 32 / 255) - 23, K = M + (size - M) % (usable - 4), local = K <= X ? K : M;
    const out = new Uint8Array(size);
    out.set(b.subarray(at, at + local));
    for (let got = local, next = dv.getUint32(at + local), hops = 0; got < size && next && hops < 1e5; hops++) {
      const o = start(next), n = Math.min(usable - 4, size - got);
      out.set(b.subarray(o + 4, o + 4 + n), got);
      got += n; next = dv.getUint32(o);
    }
    return out;
  };
  const record = p => {
    const pv = new DataView(p.buffer, p.byteOffset, p.byteLength), types = [];
    let [end, at] = varint(p, 0);
    while (at < end) { const [t, n] = varint(p, at); types.push(t); at = n; }
    let off = end;
    return types.map(t => {
      if (t === 0) return null;
      if (t === 8 || t === 9) return t - 8;
      if (t <= 6) {
        const n = [0, 1, 2, 3, 4, 6, 8][t];
        let x = 0;
        for (let i = 0; i < n; i++) x = x * 256 + p[off + i];
        if (p[off] & 128) x -= 2 ** (8 * n);
        off += n;
        return x;
      }
      if (t === 7) { off += 8; return pv.getFloat64(off - 8); }
      const n = (t - (t % 2 ? 13 : 12)) / 2, v = p.subarray(off, off + n);
      off += n;
      return t % 2 ? new TextDecoder().decode(v) : v;
    });
  };
  // [rowid, values] for every row of the table b-tree rooted at page n.
  const rows = root => {
    const out = [], seen = new Set();
    const walk = n => {
      if (!n || seen.has(n) || start(n) >= b.length) return;
      seen.add(n);
      const h = start(n) + (n === 1 ? 100 : 0), type = b[h], count = dv.getUint16(h + 3), cells = h + (type === 5 ? 12 : 8);
      for (let i = 0; i < count; i++) {
        const c = start(n) + dv.getUint16(cells + 2 * i);
        if (type === 5) walk(dv.getUint32(c));
        else if (type === 13) {
          const [size, a] = varint(b, c), [rowid, at] = varint(b, a);
          out.push([rowid, record(payload(at, size))]);
        }
      }
      if (type === 5) walk(dv.getUint32(h + 8));
    };
    walk(root);
    return out;
  };
  const def = rows(1).map(r => r[1]).find(r => r[0] === 'table' && r[1] === table);
  if (!def) return [];
  // Column names from the CREATE TABLE statement; an INTEGER PRIMARY KEY column holds the rowid.
  const body = String(def[4]).slice(String(def[4]).indexOf('(') + 1, String(def[4]).lastIndexOf(')'));
  const parts = [];
  for (let depth = 0, cur = '', i = 0; i <= body.length; i++) {
    const ch = body[i] ?? ',';
    if (ch === ',' && !depth) { parts.push(cur.trim()); cur = ''; continue; }
    depth += ch === '(' ? 1 : ch === ')' ? -1 : 0;
    cur += ch;
  }
  const cols = parts.filter(c => c && !/^(primary|unique|check|foreign|constraint)\b/i.test(c))
    .map(c => ({ name: c.match(/^("[^"]+"|`[^`]+`|\[[^\]]+\]|\S+)/)[1].replace(/^["`[]|["`\]]$/g, ''), rowid: /^\S+\s+integer\s+primary\s+key/i.test(c) }));
  return rows(def[3]).map(([rowid, v]) => Object.fromEntries(cols.map((c, i) => [c.name, c.rowid && v[i] == null ? rowid : v[i] ?? null])));
}

// Store regions for prices, with the currency the stores charge there.
const STORE_REGIONS = { us: 'USD', ca: 'CAD', gb: 'GBP', de: 'EUR', fr: 'EUR', es: 'EUR', it: 'EUR', nl: 'EUR', pt: 'EUR', ie: 'EUR', pl: 'PLN', no: 'NOK', ch: 'CHF', br: 'BRL', mx: 'MXN', au: 'AUD', nz: 'NZD', jp: 'JPY', kr: 'KRW', in: 'INR' };
const TYPE_HOOKS = { library: ['scan', 'owned', 'achievements', 'playtime'], achievements: ['achievements'], metadata: ['details', 'trending', 'search', 'items', 'live'] };
const SETTING_TYPES = ['text', 'bool', 'select'];
// Problems a plugin will hit, from its manifest and code: [{ level: 'error' | 'warning', key, args }]. key is a message id
// the page translates. hooks (what the plugin registered, from a test run) enables the hook checks.
function pluginIssues(m, code, { appVersion, platform, hooks } = {}) {
  const out = [], add = (level, key, ...args) => out.push({ level, key, args: args.map(String) });
  const src = String(code ?? ''), perms = Array.isArray(m?.permissions) ? m.permissions : [], type = m?.type;
  if (m?.minAppVersion && appVersion && isNewer(m.minAppVersion, appVersion)) add('error', 'needsApp', m.minAppVersion);
  if (Array.isArray(m?.platforms) && platform && !m.platforms.includes(platform)) add('warning', 'otherSystem', m.platforms.join(', '));
  if (src.length > 1 << 20) add('error', 'tooBig');
  if (!/\blwnchr\s*\.\s*register\s*\(/.test(src)) add('error', 'noRegister');
  // Access the code uses but did not ask for (the sandbox refuses it), and access it asked for but never uses.
  const uses = { fs: /\bctx\.fs\b/.test(src), registry: /\bctx\.(reg|windows)\b/.test(src), network: /\bctx\.fetch(JSON)?\b/.test(src) };
  for (const [perm, used] of Object.entries(uses)) {
    if (used && !perms.includes(perm)) add('error', 'needsPerm', perm);
    if (!used && perms.includes(perm)) add('warning', 'unusedPerm', perm);
  }
  if (perms.includes('network') && !(m.hosts || []).length) add('error', 'noHosts');
  // Browser APIs the sandbox blocks.
  for (const [re, name] of [[/(^|[^.\w])fetch\s*\(/, 'fetch()'], [/\bXMLHttpRequest\b/, 'XMLHttpRequest'], [/\bWebSocket\b/, 'WebSocket'],
    [/\b(localStorage|sessionStorage|indexedDB)\b/, 'storage'], [/\bdocument\.cookie\b/, 'document.cookie'], [/__TAURI__/, '__TAURI__'], [/\b(window\.)?(parent|top)\.document\b/, 'parent.document']]) {
    if (re.test(src)) add('warning', 'sandboxApi', name);
  }
  for (const k of ['version', 'author', 'description', 'license', 'repository']) if (!m?.[k]) add('warning', 'missingField', k);
  const keys = new Set();
  for (const f of Array.isArray(m?.settings) ? m.settings : []) {
    const bad = !f?.key || keys.has(f.key) || (f.type && !SETTING_TYPES.includes(f.type)) || (f.type === 'select' && !Array.isArray(f.options));
    if (bad) add('warning', 'badSetting', f?.key || '?');
    if (f?.key) keys.add(f.key);
  }
  if (Array.isArray(hooks) && TYPE_HOOKS[type]) {
    const mine = TYPE_HOOKS[type];
    if (!hooks.some(h => mine.includes(h))) add('error', 'noHooks', type);
    for (const h of hooks) if (!mine.includes(h)) add('warning', 'wrongHook', h, type);
    if (type === 'metadata') {
      const provides = Array.isArray(m.provides) ? m.provides : [];
      for (const h of provides) if (!hooks.includes(h)) add('error', 'missingHook', h);
      for (const h of hooks) if (mine.includes(h) && !provides.includes(h)) add('warning', 'unlistedHook', h);
    }
  }
  return out;
}

// Checks between plugins: list is [{ id, manifest, enabled, hooks? }]; the result is { id: [{ level, key, args }] }
// for enabled plugins. A manifest may say what it needs and what it can't run beside:
// "requires": ["epic", "steam>=1.2.0"] (each installed and on) and "conflicts": ["other-id"] (not both on).
function pluginConflicts(list) {
  const out = {}, byId = new Map(list.map(p => [p.id, p])), on = list.filter(p => p.enabled && p.manifest);
  const add = (id, level, key, ...args) => (out[id] ||= []).push({ level, key, args: args.map(String) });
  const name = p => p.manifest?.name || p.id, arr = v => Array.isArray(v) ? v : [];
  for (const p of on) {
    for (const r of arr(p.manifest.requires)) {
      const [, id, min] = String(r).match(/^([a-z0-9-]+)(?:\s*>=\s*(\d+(?:\.\d+)*))?$/) || [];
      const q = byId.get(id);
      if (!id || id === p.id) add(p.id, 'warning', 'badRequire', r);
      else if (!q?.manifest) add(p.id, 'error', 'needsPlugin', id);
      else if (!q.enabled) add(p.id, 'error', 'needsOn', name(q));
      else if (min && isNewer(min, q.manifest.version)) add(p.id, 'error', 'needsVersion', name(q), min, q.manifest.version || '?');
    }
    for (const id of arr(p.manifest.conflicts)) {
      const q = byId.get(id);
      if (!q || q === p || !q.enabled || !q.manifest) continue;
      add(p.id, 'error', 'conflicts', name(q));
      if (!arr(q.manifest.conflicts).includes(p.id)) add(q.id, 'error', 'conflicts', name(p));
    }
  }
  // Pairs that step on each other without saying so. Without a test load, a library plugin is taken to scan.
  const scans = p => (p.hooks || ['scan']).includes('scan');
  for (const [i, p] of on.entries()) for (const q of on.slice(i + 1)) {
    const a = p.manifest, b = q.manifest, both = (key, ...args) => { add(p.id, 'warning', key, name(q), ...args); add(q.id, 'warning', key, name(p), ...args); };
    if (a.type === 'library' && b.type === 'library' && a.platform && a.platform === b.platform && scans(p) && scans(q)) both('sameScan', a.platform);
    if (a.type === 'metadata' && b.type === 'metadata' && (a.priority ?? 50) === (b.priority ?? 50)) {
      const shared = arr(a.provides).filter(h => arr(b.provides).includes(h));
      if (shared.length) both('samePriority', shared.join(', '), a.priority ?? 50);
    }
  }
  return out;
}

const LW = { pluginConflicts, sqliteRows, STORE_REGIONS, pluginIssues, TYPE_HOOKS, num0, appId, cleanMeta, cleanPrice, cleanStoreItem, parseBinaryVdf, steamLang, steamLangs: STEAM_LANGS, steamAchievements, parseTropusr, parseTrophyXml, mergeAchievements, localeEnv, safeHtml, galleryBase, isNewer, themeStyle, parseEnv, fitEncoded, markdown, norm, isUri, detectPlatform, platformOf, storeUrl, matches, sortGames, parseTags, groupGames, steamIdFromPath, parseVdf, isSteamTool, parseRegQuery, splitArgs, pickSteamMatch, decodeEntities, infoboxImage, fmtDuration, appendPrice, dailyTotals };
if (typeof module === 'object') module.exports = LW;
