// Pure helpers shared by the main process (require), the renderer (<script>) and tests.
const DAY = 864e5;

// Names in other alphabets keep their letters. Latin letters beyond a-z go, as they always did: saved wishlist keys depend on it.
const norm = s => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{M}\p{Nd}]|(?![a-z])\p{Script=Latin}|\p{Script=Inherited}/gu, '');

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
const accents = /[\u0300-\u036f]/g;
// Most text has no accents, and plain ASCII needs no normalizing.
const fold = s => { s = String(s ?? ''); return (/^[\0-\x7f]*$/.test(s) ? s : s.normalize('NFD').replace(accents, '')).toLowerCase(); };
const searchText = g => fold([g?.name, g?.description, g?.meta?.developer, g?.meta?.publisher, g?.meta?.genres, ...(g?.tags || [])].join(' '));
const matches = (g, q) => !q.trim() || (t => q.trim().split(/\s+/).every(w => t.includes(fold(w))))(searchText(g));

const collator = new Intl.Collator();
const SORTS = {
  recent: (a, b) => (b.stats?.last || 0) - (a.stats?.last || 0),
  played: (a, b) => (b.stats?.playMs || 0) - (a.stats?.playMs || 0),
};
function sortGames(list, key) {
  // Each name is folded once, not in every comparison.
  if (key === 'name') return list.map(g => [fold(g.name), g]).sort((a, b) => collator.compare(a[0], b[0])).map(x => x[1]);
  return SORTS[key] ? list.slice().sort(SORTS[key]) : list;
}

// "Co-op, favorites ,co-op" -> ['Co-op', 'favorites']: trimmed, no blanks, no case-insensitive repeats.
function parseTags(text) {
  const seen = new Set();
  return String(text ?? '').split(',').map(s => s.trim()).filter(s => s && !seen.has(fold(s)) && seen.add(fold(s)));
}

// What an app's tag selector lists. Nothing typed: the app's own tags, then the 3 others used last. Typed: the tags that
// contain it, and the text as a new tag unless one is called that. recent: tags by last use; ones no app has are left out.
function tagChoices(all, mine, recent, text) {
  const q = parseTags(text)[0] || '';
  if (!q) return { mine, recent: [...new Set([...(recent || []), ...all])].filter(x => all.includes(x) && !mine.includes(x)).slice(0, 3), found: [], create: '' };
  return { mine: [], recent: [], found: all.filter(x => fold(x).includes(fold(q))), create: all.some(x => fold(x) === fold(q)) ? '' : q };
}

// Split a list into labelled groups. by: 'platform' | 'category' | 'tag' | anything else (one group).
// A game with several tags appears under each; untagged games go under ''.
function groupGames(list, by) {
  if (by !== 'platform' && by !== 'tag' && by !== 'category') return [{ key: null, games: list }];
  const groups = new Map();
  for (const g of list) {
    const keys = by === 'platform' ? [platformOf(g) || 'local'] : by === 'category' ? [g.category || ''] : (g.tags?.length ? g.tags : ['']);
    for (const k of keys) (groups.get(k) || groups.set(k, []).get(k)).push(g);
  }
  return [...groups].map(([key, games]) => ({ key, games }))
    .sort((a, b) => (a.key === '') - (b.key === '') || fold(a.key).localeCompare(fold(b.key)));
}

/* ---------- installed apps (the Apps tab) ---------- */
// String escapes of the Desktop Entry spec: \s \n \t \r \\.
const unescapeDesktop = s => s.replace(/\\([sntr\\])/g, (_, c) => ({ s: ' ', n: '\n', t: '\t', r: '\r', '\\': '\\' })[c]);

// The [Desktop Entry] group of a .desktop file: { name, exec, icon, categories }, or null when the menu
// doesn't show it (not an application, NoDisplay, Hidden) or it needs a terminal.
// lang ('pt-BR') picks Name[pt_BR], then Name[pt], then Name.
function parseDesktopEntry(text, lang = 'en') {
  const e = {};
  let inEntry = false;
  for (const line of String(text ?? '').split(/\r?\n/)) {
    if (/^\s*\[/.test(line)) { inEntry = line.trim() === '[Desktop Entry]'; continue; }
    const m = inEntry && line.match(/^([\w-]+(?:\[[^\]]+\])?)\s*=\s*(.*)$/);
    if (m && !(m[1] in e)) e[m[1]] = m[2].trim();
  }
  const loc = String(lang || 'en').replace('-', '_');
  const name = e[`Name[${loc}]`] || e[`Name[${loc.split('_')[0]}]`] || e.Name;
  if (e.Type !== 'Application' || !name || !e.Exec || [e.NoDisplay, e.Hidden, e.Terminal].includes('true')) return null;
  return { name: unescapeDesktop(name), exec: unescapeDesktop(e.Exec), icon: e.Icon || '', categories: (e.Categories || '').split(';').filter(Boolean) };
}

// Exec= as argv, split the way GLib's launcher does: "double quotes" with \" \\ \$ \` escapes, 'single quotes',
// backslash escapes, adjacent parts joined. Field codes (%f, %U, %i…) are dropped, %% is kept as %.
function desktopExec(exec) {
  const out = [];
  let cur = null, quoted = false;
  const end = () => { if (cur !== null && (cur || quoted)) out.push(cur); cur = null; quoted = false; };
  for (const [, dq, sq, bs, ws, bare] of String(exec ?? '').matchAll(/"((?:[^"\\]|\\.)*)"|'([^']*)'|\\(.)|(\s+)|([^\s"'\\]+)/g)) {
    if (ws !== undefined) { end(); continue; }
    if (bare === undefined) quoted = true;
    cur = (cur ?? '') + (dq !== undefined ? dq.replace(/\\(.)/g, '$1') : sq ?? bs ?? bare.replace(/%([%fFuUdDnNickvm])/g, (_, c) => c === '%' ? '%' : ''));
  }
  end();
  return out;
}

// The menu's main categories (freedesktop.org). An app goes under the first one it lists, or Other.
const APP_CATS = ['AudioVideo', 'Development', 'Education', 'Game', 'Graphics', 'Network', 'Office', 'Science', 'Settings', 'System', 'Utility'];
const appCategory = cats => (cats || []).map(c => c === 'Audio' || c === 'Video' ? 'AudioVideo' : c).find(c => APP_CATS.includes(c)) || 'Other';
// One value from an INI-style file (kdeglobals, settings.ini, lxqt.conf): key in [section], or ''. KDE's [$e] suffix is allowed.
function iniValue(text, section, key) {
  let inSec = false;
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const h = /^\s*\[(.+)\]\s*$/.exec(line);
    if (h) { inSec = h[1] === section; continue; }
    const m = inSec && /^\s*([^=\[]+?)(\[\$\w+\])?\s*=\s*(.*?)\s*$/.exec(line);
    if (m && m[1] === key) return m[3].replace(/^"(.*)"$/, '$1');
  }
  return '';
}

// A freedesktop icon theme's index.theme: { inherits, dirs } where dirs are its application icon folders, best first:
// scalable, then the sizes nearest 64 px, then those under 48 px (larger first). Symbolic (one-color) folders are left out.
function parseIconTheme(text) {
  const sec = {};
  let cur = null;
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const h = /^\s*\[(.+)\]\s*$/.exec(line);
    if (h) { cur = sec[h[1]] ??= {}; continue; }
    const m = cur && /^\s*([\w-]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m) cur[m[1]] = m[2];
  }
  const head = sec['Icon Theme'] || {}, list = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);
  const rank = d => d.scalable ? -1 : d.size >= 48 ? Math.abs(d.size - 64) : 1000 - d.size;
  const dirs = [...new Set([...list(head.Directories), ...list(head.ScaledDirectories)])].map(path => {
    const d = sec[path] || {};
    return { path, size: (+d.Size || 0) * (+d.Scale || 1), scalable: d.Type === 'Scalable', context: d.Context || '' };
  }).filter(d => !/symbolic/i.test(d.path) && (!d.context || d.context === 'Applications' || d.context === 'Apps'));
  return { inherits: list(head.Inherits), dirs: dirs.sort((a, b) => rank(a) - rank(b)) };
}

// macOS LSApplicationCategoryType (public.app-category.<name>) mapped onto the same categories.
const MAC_CATS = { 'developer-tools': 'Development', 'graphics-design': 'Graphics', photography: 'Graphics', music: 'AudioVideo', video: 'AudioVideo',
  entertainment: 'AudioVideo', education: 'Education', productivity: 'Office', business: 'Office', finance: 'Office', utilities: 'Utility',
  'social-networking': 'Network', news: 'Network', medical: 'Science', reference: 'Education' };
const macCategory = plist => {
  const c = (/<key>LSApplicationCategoryType<\/key>\s*<string>public\.app-category\.([\w-]+)<\/string>/.exec(String(plist ?? '')) || [])[1];
  return !c ? 'Other' : /games$/.test(c) ? 'Game' : MAC_CATS[c] || 'Other';
};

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
  // Quoted and plain parts that touch form one argument: --config="/a b.ini" is one.
  const re = /(?:"[^"]*"|[^\s"]+)+/g;
  let m;
  while ((m = re.exec(String(template ?? '')))) out.push(m[0].replace(/"/g, '').replace(/\{(\w+)\}/g, (s, k) => vars[k] ?? s));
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
  // A cut may not leave half of a surrogate pair: encodeURIComponent throws on one.
  while (encodeURIComponent(s).length > max) s = s.slice(0, Math.floor(s.length * 0.9)).replace(/[\uD800-\uDBFF]$/, '');
  return s;
}

// An install link: lwnchr://install?kind=theme&id=moss&gallery=https://github.com/you/your-gallery
// Without a gallery it means the default one. null: not a link lwnchr understands.
function parseInstallLink(url) {
  const m = /^lwnchr:\/\/install\/?\?([^#]*)/i.exec(String(url ?? ''));
  const q = new URLSearchParams(m?.[1]), kind = q.get('kind'), id = q.get('id') || '';
  return ['plugin', 'theme', 'big', 'lang'].includes(kind) && /^[A-Za-z0-9-]{1,41}$/.test(id) ? { kind, id, gallery: q.get('gallery') || '' } : null;
}

// The computer a Windows path is on: '' for this one, a name for a network path (\\nas\games), null if it can't be told.
function pathHost(path) {
  const s = String(path).replace(/\//g, '\\').replace(/^\\\\\?\\(?=[a-z]:\\)/i, '').replace(/^\\\\\?\\UNC\\/i, '\\\\');
  if (!/^\\[\\?]/.test(s)) return '';
  return /^\\\\([^\\@?.][^\\@?]*)(?:\\|$)/.exec(s)?.[1].toLowerCase() ?? null;
}
// Whether a Windows path may be on a computer outside the local network. Opening one sends the user's sign-in there, so
// plugins may not. known: paths whose computers are fine, such as the folders the user typed in the plugin's settings.
function farPath(path, known = []) {
  const h = pathHost(path);
  if (!h) return h === null;
  const near = /^(?!\d+$|0x)[\w$-]+$|\.(?:local|lan|home|home\.arpa|internal|localdomain|localhost)$|^(?:10|127|169\.254|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d{1,3}){1,3}$/;
  return !near.test(h) && !known.some(k => pathHost(k) === h);
}

// A gallery link to the base URL its files are fetched from: a GitHub repo (optionally /tree/<branch>) maps to its raw
// files; any other https:// folder or gallery.json link is used as is. Anything else is null.
function galleryBase(url) {
  const s = String(url ?? '').trim();
  // "." and ".." parts would load from another place than the link shows.
  if (/\/(?:\.|%2e){1,2}(?:\/|$)/i.test(s)) return null;
  const gh = s.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/tree\/([\w./-]+?))?\/?$/);
  if (gh) return `https://raw.githubusercontent.com/${gh[1]}/${gh[2]}/${gh[3] || 'HEAD'}/`;
  if (/^https:\/\/[a-z0-9.-]+(:\d+)?(\/[\w.~%+-]+)*\/?$/i.test(s) && !/[?#]/.test(s)) return s.replace(/\/?(gallery\.json)?$/, '/');
  return null;
}

// Is version a newer than b? Compares dotted numbers; a pre-release suffix sorts before the release, and two suffixes
// compare part by part (beta.2 < beta.10 < nightly.20261221).
function isNewer(a, b) {
  const parse = v => { const [m, ...p] = String(v ?? '0').split('-'); return [m, p.join('-')]; };
  const [ma, pa] = parse(a), [mb, pb] = parse(b);
  const na = ma.split('.').map(n => +n || 0), nb = mb.split('.').map(n => +n || 0);
  for (let i = 0; i < Math.max(na.length, nb.length); i++) if ((na[i] || 0) !== (nb[i] || 0)) return (na[i] || 0) > (nb[i] || 0);
  if (!pa || !pb) return !pa && !!pb;
  const sa = pa.split('.'), sb = pb.split('.');
  for (let i = 0; i < Math.max(sa.length, sb.length); i++) {
    const x = sa[i] ?? '', y = sb[i] ?? '';
    if (x !== y) return /^\d+$/.test(x) && /^\d+$/.test(y) ? +x > +y : x > y;
  }
  return false;
}

// The newest GitHub release on an update channel that is newer than the running version: { version, url } or null.
// 'stable' only looks at full releases; 'nightly' takes any. The rolling nightly release has the tag "nightly", so its
// version is in its name ("lwnchr 1.0.1-nightly.202612210300").
function pickUpdate(releases, channel, current) {
  let best = null;
  for (const r of Array.isArray(releases) ? releases : []) {
    if (!r || r.draft || (r.prerelease && channel !== 'nightly')) continue;
    const version = `${r.tag_name} ${r.name}`.match(/\d+\.\d+\.\d+(-[\w.]+)?/)?.[0];
    if (!version || !/^https:\/\/github\.com\//.test(r.html_url || '')) continue;
    if (isNewer(version, best?.version ?? current)) best = { version, url: r.html_url };
  }
  return best;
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
  if (b.length < 48 || dv.getUint32(0) !== 0x818F54AD) return null; // not a TROPUSR.DAT: no state at all, not "all locked"
  const tables = Math.min(dv.getUint32(8), 16);
  // A cut-off table or entry is a broken file, not a partial state.
  for (let t = 0; t < tables; t++) {
    if (48 + t * 32 + 32 > b.length) return null;
    const h = 48 + t * 32, count = Math.min(dv.getUint32(h + 12), 1000);
    if (dv.getUint32(h) !== 6) continue;
    let e = Number(dv.getBigUint64(h + 16));
    for (let n = 0; n < count; n++) {
      if (e + 40 > b.length) return null;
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

/* ---------- favorites ---------- */
// g.favorite is the user's own choice (true or false); without one, the game follows its platform (g.platFavorite).
const isFavorite = g => g.favorite ?? !!g.platFavorite;
function toggleFavorite(g) {
  const on = !isFavorite(g);
  // A choice that matches the platform again goes back to following it.
  if (on === !!g.platFavorite) delete g.favorite; else g.favorite = on;
  return on;
}
// Marks what each platform calls a favorite, from the library plugins' scan results. A game no scan listed keeps its mark
// (its plugin may be off). Returns whether anything changed.
function syncFavorites(games, found) {
  const key = x => { const id = steamIdFromPath(x.path); return id ? `steam:${id}` : x.path; };
  const fav = new Map(found.map(x => [key(x), !!x.favorite]));
  let changed = false;
  for (const g of games) {
    const on = fav.get(key(g));
    if (on === undefined || on === !!g.platFavorite) continue;
    if (on) g.platFavorite = true; else delete g.platFavorite;
    changed = true;
  }
  return changed;
}

/* ---------- big screen ---------- */
// The index of the rect to move to from `from` in a direction, or -1. Left and right stay on the row; up and down go to
// the nearest row and there to the closest one across.
function nearest(from, rects, dir) {
  const vertical = dir === 'up' || dir === 'down', sign = dir === 'down' || dir === 'right' ? 1 : -1;
  const mid = r => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }), f = mid(from);
  let best = -1, gap = Infinity, off = Infinity;
  rects.forEach((r, i) => {
    const m = mid(r), ahead = (vertical ? m.y - f.y : m.x - f.x) * sign, across = Math.abs(vertical ? m.x - f.x : m.y - f.y);
    if (ahead < 2) return;
    if (vertical ? Math.min(r.bottom, from.bottom) - Math.max(r.top, from.top) > 1 : r.bottom <= from.top || r.top >= from.bottom) return;
    // Centers within 24px of each other count as one row.
    if (ahead < gap - (vertical ? 24 : 0) || (ahead < gap + (vertical ? 24 : 0) && across < off)) { best = i; gap = ahead; off = across; }
  });
  return best;
}

// Buttons of the standard gamepad mapping. Directions repeat while held; buttons fire once.
const PAD = { 0: 'ok', 1: 'back', 2: 'play', 3: 'fav', 4: 'prev', 5: 'next', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
// One poll of a gamepad: { press, held }. held (what is down, and when each fires again) goes into the next poll.
function padPress(held, pad, now) {
  const down = new Set(Object.keys(PAD).filter(i => pad.buttons[i]?.pressed).map(i => PAD[i]));
  const [x = 0, y = 0] = pad.axes || [];
  // The stick's stronger axis wins, so a diagonal push moves one way.
  if (Math.max(Math.abs(x), Math.abs(y)) > .55) down.add(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'));
  const press = [], next = {};
  for (const k of down) {
    const repeats = ['up', 'down', 'left', 'right'].includes(k);
    if (!(k in held)) { press.push(k); next[k] = repeats ? now + 420 : Infinity; }
    else if (now >= held[k]) { press.push(k); next[k] = now + 110; }
    else next[k] = held[k];
  }
  return { press, held: next };
}

const LAYOUT = { sidebar: ['left', 'right', 'hidden'], panel: ['right', 'left', 'bottom'], toolbar: ['top', 'bottom', 'left', 'right'], density: ['comfortable', 'compact'] };
// Raw theme CSS may not load anything from the network: escapes (u\\72l) are dropped so url() can't hide, then @import
// rules, url() (except data: URIs) and the functions that load a quoted URL (image-set) go. v: text, or a list of lines.
const themeCss = v => [v].flat().filter(x => typeof x === 'string').join('\n').slice(0, 100000).replace(/\\/g, '').replace(/@import[^;]*;?/gi, ' ')
  .replace(/url\s*\((?!\s*['"]?data:)[^)]*\)?/gi, 'none').replace(/(?:image-set|image|src)\s*\(/gi, 'none(');
// Theme values: no escapes (they can spell url), and no function that loads a resource.
const cssSafe = v => typeof v === 'string' && v.length < 300 && !/[;{}<>\\]|(?:url|image-set|image|src|element|cross-fade)\s*\(|expression|@import/i.test(v);

// A picture a theme brings along: a gradient, or an image inside the file (data: URL). Nothing is fetched. '' if it isn't one.
const themeImage = v => typeof v !== 'string' ? ''
  : /^data:image\/(?:png|jpeg|webp|avif|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 4e6 ? `url("${v}")`
  : v.length < 2000 && /^(?:repeating-)?(?:linear|radial|conic)-gradient\(/i.test(v) && v.split(/,(?![^(]*\))/).every(x => cssSafe(x)) ? v : '';
const ranged = (v, min, max, unit = '') => Number.isFinite(+v) && v !== '' && v !== null && v !== undefined ? `${Math.min(max, Math.max(min, +v))}${unit}` : null;
// Settings a wallpaper takes: [name, CSS variable, min, max, unit, default].
const WALLPAPER = [['dim', '--wp-dim', 0, 90, '%', 40], ['blur', '--wp-blur', 0, 60, 'px', 0], ['panels', '--glass', 30, 100, '%', 78]];
// { image, vars } for a wallpaper (theme or settings), or null without a picture. image is a CSS image.
function wallpaper(w, image = themeImage(w?.image)) {
  return image ? { image, vars: Object.fromEntries(WALLPAPER.map(([k, name, min, max, unit, def]) => [name, ranged(w?.[k], min, max, unit) ?? def + unit])) } : null;
}
const BIG = { background: ['game', 'wallpaper', 'plain'], tiles: ['wide', 'square'] };
// A big screen theme, or the "bigScreen" of an app theme: colors, font, tile and text size for big screen only, what is
// behind the games, and CSS for the layout.
function bigStyle(b) {
  const t = b && typeof b === 'object' ? b : {};
  const vars = {};
  for (const [k, v] of Object.entries(t.colors || {})) if (/^[a-z][a-z0-9-]{0,40}$/.test(k) && cssSafe(v)) vars[`--${k}`] = v;
  const set = (k, v) => { if (v) vars[k] = v; };
  // Pixels on a 1080p screen; the page scales them to the screen's height.
  set('--big-tile', ranged(t.tileSize, 160, 600));
  set('--big-font', ranged(t.fontSize, 16, 40));
  set('--radius', ranged(t.radius, 0, 40, 'px'));
  set('--font', cssSafe(t.font?.family) && t.font.family);
  return { vars, attrs: Object.fromEntries(Object.entries(BIG).map(([k, ok]) => [k, ok.includes(t[k]) ? t[k] : ok[0]])), wallpaper: wallpaper(t.wallpaper), css: themeCss(t.css) };
}

/* The window's grid. A layout is a list of rows of area names, like CSS grid-template-areas: "nav" is the bar of tabs,
   "side" the sidebar, "list" the open page and "panel" the details. Only one of nav and side shows, so the other is taken
   out of the layout, and so is a closed panel; the areas beside them take the space. */
const AREAS = ['nav', 'side', 'list', 'panel', '.'];
const flip = g => g[0].map((_, x) => g.map(row => row[x]));
// The cells an area covers, as [top, bottom, left, right], or null when it isn't there.
function areaBox(g, name) {
  const at = g.flatMap((row, y) => row.flatMap((c, x) => c === name ? [[y, x]] : []));
  if (!at.length) return null;
  const ys = at.map(c => c[0]), xs = at.map(c => c[1]);
  return [Math.min(...ys), Math.max(...ys), Math.min(...xs), Math.max(...xs)];
}
// Rows of one length, with the page and the details in it, and every area a rectangle: CSS refuses anything else.
const gridOk = (g, needs = ['list', 'panel']) => g.length > 0 && g.length <= 12 && g.every(row => row.length === g[0].length && row.length <= 12 && row.every(c => AREAS.includes(c)))
  && needs.every(n => areaBox(g, n)) && AREAS.slice(0, 4).every(n => { const b = areaBox(g, n); return !b || g.slice(b[0], b[1] + 1).every(row => row.slice(b[2], b[3] + 1).every(c => c === n)); });
const dedupe = g => { const rows = g.filter((row, i) => !i || row.join() !== g[i - 1].join()), cols = flip(rows); return flip(cols.filter((col, i) => !i || col.join() !== cols[i - 1].join())); };
// The layout without one area: the area below or above it takes its place, else the one beside it. null when neither fits.
function dropArea(g, name) {
  if (!areaBox(g, name)) return g;
  const fill = cols => cols.map(col => col.map((c, i) => c !== name ? c : col.slice(i).find(x => x !== name) ?? col.slice(0, i).reverse().find(x => x !== name) ?? c));
  return [flip(fill(flip(g))), fill(g)].find(x => !areaBox(x, name) && gridOk(x, ['list'])) || null;
}
function windowGrid(L, attrs, panel) {
  const side = attrs.sidebar !== 'hidden';
  const rows = { right: ['nav nav', 'list panel'], left: ['nav nav', 'panel list'], bottom: ['nav', 'list', 'panel'] }[attrs.panel];
  const base = rows.map(r => (attrs.sidebar === 'right' ? `${r} side` : `side ${r}`).split(' '));
  const build = g => {
    if (side && !areaBox(g, 'side')) g = g.map(row => ['side', ...row]);
    // Without a place of its own, the bar goes above the page.
    if (!side && !areaBox(g, 'nav')) { const y = areaBox(g, 'list')[0]; g = [...g.slice(0, y), g[y].map(c => c === 'list' ? 'nav' : c), ...g.slice(y)]; }
    g = dropArea(g, side ? 'nav' : 'side');
    if (g && !panel) g = dropArea(g, 'panel');
    return g && gridOk(g, ['list']) ? dedupe(g) : null;
  };
  // Where a theme's own layout puts the sidebar and the details, for the styles that depend on it (borders, padding).
  const place = g => {
    const [, bottom, left] = areaBox(g, 'list'), s = areaBox(g, 'side'), p = areaBox(g, 'panel');
    if (s) attrs.sidebar = s[2] > left ? 'right' : 'left';
    if (p) attrs.panel = p[0] > bottom ? 'bottom' : p[2] < left ? 'left' : 'right';
    return g;
  };
  const own = Array.isArray(L.areas) && L.areas.every(r => typeof r === 'string') ? L.areas.map(r => r.trim().split(/\s+/)) : null;
  const g = place((own && gridOk(own) && build(own)) || build(base));
  // A track is as wide or tall as the area that is only in it. The page takes what is left, and something always does.
  const tracks = (cells, size) => {
    const at = cells.map((line, i) => AREAS.slice(0, 4).filter(n => line.includes(n) && !cells.some((l, j) => j !== i && l.includes(n))));
    const out = at.map(names => names.includes('list') || !names.length ? 'minmax(0, 1fr)' : size[Object.keys(size).find(n => names.includes(n))]);
    if (!out.some(v => v.endsWith('1fr)'))) out[cells.findLastIndex(l => l.includes('list'))] = 'minmax(0, 1fr)';
    return out.join(' ');
  };
  return { areas: g.map(row => `"${row.join(' ')}"`).join(' '), columns: tracks(flip(g), { side: 'var(--side-w)', panel: 'var(--panel-w)', nav: 'auto' }), rows: tracks(g, { panel: 'var(--panel-h)', nav: 'auto', side: 'auto' }) };
}

/* The pages the navigation opens. A theme's "tabs" picks and orders them, and may add tabs of its own that open the library on
   one platform or list; a plugin with a page of its own adds one too. */
const PAGE_IDS = ['library', 'apps', 'owned', 'explore', 'wishlist', 'offers', 'db', 'stats'];
const LISTS = ['all', 'favs', 'tags', 'hidden'];
const cleanTabs = v => objects((Array.isArray(v) ? v : []).map(x => typeof x === 'string' ? { open: x } : x), 24, x => {
  if (typeof x.open !== 'string' || !(PAGE_IDS.includes(x.open) || /^plugin:[a-z0-9][a-z0-9-]{0,40}$/.test(x.open))) return null;
  const lib = x.open === 'library', word = s => typeof s === 'string' && /^[\w-]{1,40}$/.test(s) ? s : '';
  return { open: x.open, label: blockText(x.label, 40), icon: word(x.icon), platform: lib ? word(x.platform) : '', list: lib && LISTS.includes(x.list) ? x.list : '' };
});
// The tabs to show. pages: the ids that are on. plugins: [{ id, before, auto }], those a tab can open; auto ones have a tab
// even when the theme names none. wanted: the theme's tabs, or null.
// The library is always there, and so is a plugin's tab: the user turned that plugin on, and a theme can't know about it.
function navTabs(pages, plugins, wanted, platforms = []) {
  const tab = open => ({ open, label: '', icon: '', platform: '', list: '' }), own = plugins.map(p => `plugin:${p.id}`);
  const out = (wanted?.length ? wanted : pages.map(tab)).filter(x => (pages.includes(x.open) || own.includes(x.open)) && (!x.platform || platforms.includes(x.platform)));
  if (!out.some(x => x.open === 'library' && !x.platform && !x.list)) out.unshift(tab('library'));
  for (const p of plugins) {
    if (!p.auto || out.some(x => x.open === `plugin:${p.id}`)) continue;
    const at = out.findIndex(x => x.open === p.before);
    out.splice(at < 0 ? out.length : at, 0, tab(`plugin:${p.id}`));
  }
  return out;
}

// Icons a theme redraws, as the path data of a 24 x 24 picture. Path data can't hold markup.
const themeIcons = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).slice(0, 200).filter(([k, d]) => /^\w{1,30}$/.test(k) && typeof d === 'string' && d.length < 4000 && /^[Mm][MmLlHhVvCcSsQqTtAaZzEe\d\s,.+-]*$/.test(d)));

// A theme JSON to what the page applies: CSS variables, layout attributes, the window's grid, tabs and icons.
// nav: the user's choice of 'bar' or 'sidebar', '' for the theme's. noPanel: the user closed the details panel.
// Unknown or unsafe values fall back to the defaults, so a broken theme can't hide the page, the details or the toolbar.
// Raw css may only use data: URLs, so a theme can't load anything from the network.
function themeStyle(theme, { nav = '', noPanel = false } = {}) {
  const t = theme && typeof theme === 'object' ? theme : {};
  const vars = {};
  for (const [k, v] of Object.entries({ ...t.colors, ...t.vars })) if (/^[a-z][a-z0-9-]{0,40}$/.test(k) && cssSafe(v)) vars[`--${k}`] = v;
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
  // The user's own choice of navigation wins over the theme's.
  if (nav === 'bar') attrs.sidebar = 'hidden';
  else if (nav === 'sidebar' && attrs.sidebar === 'hidden') attrs.sidebar = 'left';
  return { vars, attrs, grid: windowGrid(L, attrs, !noPanel), tabs: Array.isArray(L.tabs) ? cleanTabs(L.tabs) : null, icons: themeIcons(t.icons), wallpaper: wallpaper(t.wallpaper), big: bigStyle(t.bigScreen), scheme: t.scheme === 'light' ? 'light' : 'dark', css: themeCss(t.css) };
}

// A stretch of time in its two largest units: 3d 4h, 4h 12m, 12m.
const fmtSpan = ms => ms < DAY ? fmtDuration(ms) : `${Math.floor(ms / DAY)}d ${Math.floor(ms % DAY / 36e5)}h`.replace(' 0h', '');

function fmtDuration(ms) {
  const m = Math.round((ms || 0) / 6e4);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

// Record a price snapshot only when it changed or on a new day; keep a year of points.
function appendPrice(prices, snap) {
  const list = prices ? prices.slice() : [];
  // One entry per day and currency, where the newest snapshot wins; a region change starts a separate history
  // instead of replacing today's price. Snapshots merge in time order, so an older one (a draft's Fetch) still
  // fills its own day.
  const key = p => `${Math.floor(p.t / DAY)} ${p.currency || 'USD'}`, i = list.findIndex(p => key(p) === key(snap));
  if (i >= 0) {
    if (list[i].t > snap.t) return list;
    // Even an unchanged price moves the entry's time forward, so an older snapshot can't replace it later.
    list.splice(i, 1);
  }
  const at = list.findIndex(p => p.t > snap.t);
  list.splice(at < 0 ? list.length : at, 0, { t: snap.t, cents: snap.cents, currency: snap.currency });
  // Of a run of equal prices, only the first and the last day are kept.
  const like = p => q => (q.currency || 'USD') === (p.currency || 'USD');
  return list.filter((p, i) => [list.slice(0, i).filter(like(p)).at(-1), list.slice(i + 1).find(like(p))].some(q => q?.cents !== p.cents)).slice(-365);
}

// Whether a gallery update keeps the plugin's saved keys: only for code from the gallery the plugin came from
// (from is undefined when that isn't known) that reaches no new hosts.
const updateKeepsKeys = (from, url, oldHosts, newHosts) => !!from && from === url && (newHosts || []).every(h => (oldHosts || []).includes(h));

// Undoes applyEdits after a failed save: each field (meta per key) goes back to `before` unless it changed again
// since `after` was taken (a scan or merge wrote it while the save was pending).
function revertEdits(g, before, after, keys) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const put = (o, k, v) => v === undefined ? delete o[k] : (o[k] = v), restored = [];
  for (const k of keys) {
    if (k === 'meta' && obj(g.meta) && obj(after.meta)) {
      for (const f of new Set([...Object.keys(before.meta || {}), ...Object.keys(after.meta)])) {
        if (same(g.meta[f], after.meta[f]) && !same(g.meta[f], before.meta?.[f])) { put(g.meta, f, before.meta?.[f]); restored.push(['meta', f]); }
      }
    } else if (same(g[k], after[k]) && !same(g[k], before[k])) { put(g, k, before[k]); restored.push([k]); }
  }
  return restored; // [[key]] or [['meta', field]]: what was put back
}

// Total playtime per local day for the last `days` days, oldest first.
function dailyTotals(sessions, days, now = Date.now()) {
  const end = new Date(now); end.setHours(0, 0, 0, 0);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end); d.setDate(d.getDate() - i);
    out.push({ day: d.getTime(), ms: 0 });
  }
  const slots = new Map(out.map(o => [o.day, o])), from = out[0]?.day ?? 0;
  const to = new Date(end); to.setDate(to.getDate() + 1);
  // A session that runs past midnight counts toward each day it covers; only the part inside the chart is walked.
  for (const s of sessions || []) {
    for (let t = Math.max(s.t, from), end = Math.min(s.t + s.ms, to.getTime()); t < end;) {
      const d = new Date(t); d.setHours(0, 0, 0, 0);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      const to = Math.min(end, next.getTime()), slot = slots.get(d.getTime());
      if (slot) slot.ms += to - t;
      t = to;
    }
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
// A store item: { key, service, name, image, hero, url, steamAppId?, description, meta, price, players?, badge?, adult?, dlc?, tempUrl? }, or null without a name.
function cleanStoreItem(x, fallbackService) {
  const name = text(x?.name, 200);
  if (!name) return null;
  const service = text(x.service, 30) || fallbackService, image = https(x.image), steamAppId = appId(x.steamAppId);
  return {
    key: `${service}:${text(String(x.id ?? ''), 200) || steamAppId || norm(name)}`, service, name, image, hero: https(x.hero) || image, steamAppId,
    url: https(x.url) || storeUrl({ name, platform: service }) || '', description: text(x.description, 4000), meta: cleanMeta(x.meta),
    price: cleanPrice(x.price), players: num0(x.players), badge: x.badge === 'freeNow' ? 'freeNow' : undefined, adult: x.adult === true || undefined, dlc: x.dlc === true || undefined, tempUrl: x.tempUrl === true || undefined,
  };
}

// A link from a library plugin that starts or installs a game in its launcher ("lutris://…"), or ''. Web pages, files and
// Windows' own handlers (ms-*, search-ms) aren't launchers.
const launchUri = v => /^[a-z][\w+.-]*:\/\/\S+$/i.test(text(v, 2000)) && !/^(file|https?|ms|search)\b/i.test(v) ? text(v, 2000) : '';

// shortcut: only for copies of the Epic, GOG and Heroic plugins that don't return "launch" yet; delete it once those are gone.
// The link that starts an Epic, GOG or Amazon game in Heroic, from its store item key ("gog:<app name>"). Heroic offers to
// install a game that isn't installed. Null for other stores and for ids that don't belong in a link.
function heroicUri(key) {
  const [, service, app] = /^(epic|gog|amazon):([\w.-]+)$/.exec(String(key ?? '')) || [];
  return service ? `heroic://launch/${{ epic: 'legendary', gog: 'gog', amazon: 'nile' }[service]}/${app}` : null;
}

// The store app that can show the page at an https address, and the link that opens it there: { name, uri }, or null.
// Built here from the address, so a plugin can't make lwnchr open any other kind of link. Epic has no app for Linux.
function launcherLink(url, platform) {
  const [, slug] = /^https:\/\/store\.epicgames\.com\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?p\/([\w-]+)(?:[/?#]|$)/.exec(url) || [];
  if (slug) return platform === 'linux' ? null : { name: 'Epic Games', uri: `com.epicgames.launcher://store/p/${slug}` };
  const [, app] = /^https:\/\/store\.steampowered\.com\/app\/(\d+)(?:[/?#]|$)/.exec(url) || [];
  return app ? { name: 'Steam', uri: `steam://store/${app}` } : null;
}

// The shortcut editor's starting values for a store item. A game the user owns starts through Steam, or with the link
// its library plugin gave (g.launch); any other may be owned somewhere else, so its store and path are left for the user to fill in.
function draftFromStore(g, owned) {
  return { name: g.name, image: g.image, hero: g.hero, description: g.description, meta: g.meta, steamAppId: g.steamAppId,
    platform: owned ? g.service : '', path: g.launch || (owned && g.service === 'steam' && g.steamAppId ? `steam://rungameid/${g.steamAppId}` : '') };
}

// The games the user put on their wishlist here (settings.wishlist) with g first, or without it when it was there.
// Prices, player counts and links a plugin marked as temporary (tempUrl) go out of date, so they aren't kept. search: the
// store's search page for the game, when a plugin gives one.
function toggleWish(mine, g, search) {
  if (mine.some(w => w.key === g.key)) return mine.filter(w => w.key !== g.key);
  const { price, players, badge, tempUrl, ...kept } = g;
  // shortcut: CheapShark's links by address, for copies of its plugin before 1.2.1; drop it once those are gone.
  if (tempUrl || kept.url.startsWith('https://www.cheapshark.com/')) kept.url = search || storeUrl({ name: g.name, platform: g.service }) || '';
  return [kept, ...mine];
}
// The Wishlist tab: the games added here, with the fresh details in loaded when they are there, then the ones a service lists.
function wishItems(mine, loaded) {
  const fresh = new Map(loaded.map(g => [g.key, g])), keys = new Set(mine.map(w => w.key));
  return [...mine.map(w => fresh.get(w.key) || w), ...loaded.filter(g => g.listed && !keys.has(g.key))];
}

// An emulator from a plugin: { id, name, path, args, needsSetup }. path is empty when it isn't installed; needsSetup: the
// user has to complete its arguments. Null without an id and a name.
function cleanEmulator(x) {
  const line = (v, n) => text(v, n).replace(/[\0-\x1f]+/g, ' ').trim();
  const id = line(x?.id, 200), name = line(x?.name, 200);
  return id && name ? { id, name, path: line(x.path, 2000), args: line(x.args, 2000) || '"{rom}"', needsSetup: x.needsSetup === true } : null;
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
const TYPE_HOOKS = { library: ['scan', 'owned', 'achievements', 'playtime'], achievements: ['achievements'], apps: ['apps'], emulators: ['emulators'], stats: ['stats'], offers: ['offers', 'search', 'compare'], pages: ['pages'], keys: ['key'], database: ['charts', 'search', 'summary', 'info'], metadata: ['details', 'trending', 'search', 'items', 'live', 'prices', 'wishlist'] };
const SETTING_TYPES = ['text', 'bool', 'select', 'range'];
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
  const uses = { fs: /\bctx\.(fs|desktop|icons)\b/.test(src), registry: /\bctx\.(reg|windows)\b/.test(src), network: /\bctx\.fetch(JSON)?\b/.test(src), library: /\bctx\.library\b/.test(src) };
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
    const bad = !f?.key || keys.has(f.key) || (f.type && !SETTING_TYPES.includes(f.type)) || (f.type === 'select' && !Array.isArray(f.options)) || (f.type === 'range' && !(f.min < f.max));
    if (bad) add('warning', 'badSetting', f?.key || '?');
    if (f?.key) keys.add(f.key);
  }
  // Keys work with any type of plugin.
  const ownKeys = Array.isArray(m?.keys) ? m.keys : [];
  for (const k of ownKeys) if (k?.key && keyTaken([...bindKeys(), { id: '', where: 'app' }], '', parseKey(k.key))) add('warning', 'keyTaken', k.key);
  if (Array.isArray(hooks) && !!ownKeys.length !== hooks.includes('key')) { if (ownKeys.length) add('error', 'missingHook', 'key'); else add('warning', 'noKeys'); }
  if (Array.isArray(hooks) && TYPE_HOOKS[type]) {
    const mine = TYPE_HOOKS[type];
    if (!hooks.some(h => mine.includes(h))) add('error', 'noHooks', type);
    for (const h of hooks) if (!mine.includes(h) && h !== 'key') add('warning', 'wrongHook', h, type);
    if (type === 'metadata') {
      const provides = Array.isArray(m.provides) ? m.provides : [];
      for (const h of provides) if (!hooks.includes(h)) add('error', 'missingHook', h);
      for (const h of hooks) if (mine.includes(h) && !provides.includes(h)) add('warning', 'unlistedHook', h);
    }
  }
  return out;
}

// Checks between plugins. list is [{ id, manifest, enabled, hooks? }], where enabled means on and able to run by itself.
// Returns { issues: { id: [{ level, key, args }] }, blocked: [ids] }. A manifest may say what it needs and what it
// can't run beside: "requires": ["epic", "steam>=1.2.0"] (each installed, on and able to run) and "conflicts": ["id"].
// Blocked plugins don't run: their requires aren't met (also through a chain), or they declared a conflict with a plugin
// that runs. Requires are settled first, so a conflict only counts against a plugin that can run. When two plugins
// conflict with each other, the later one in the list keeps running.
function pluginConflicts(list) {
  const issues = Object.create(null), byId = new Map(list.map(p => [p.id, p])), on = list.filter(p => p.enabled && p.manifest);
  const add = (id, level, key, ...args) => (issues[id] ||= []).push({ level, key, args: args.map(String) });
  const name = p => p.manifest?.name || p.id, arr = v => Array.isArray(v) ? v : [];
  const reqs = p => arr(p.manifest.requires).map(r => {
    const [, id, min] = String(r).match(/^([a-z0-9-]+)(?:\s*>=\s*(\d+(?:\.\d+)*))?$/) || [];
    return { r, id: id !== p.id ? id : undefined, min, q: byId.get(id) };
  });
  const blocked = new Set(), runs = q => !!q?.manifest && q.enabled && !blocked.has(q.id);
  const unmet = ({ id, min, q }) => id && (!runs(q) || (min && isNewer(min, q.manifest.version)));
  const clash = p => arr(p.manifest.conflicts).map(id => byId.get(id)).filter(q => q && q !== p && runs(q));
  const settle = () => {
    for (let changed = true; changed;) {
      changed = false;
      for (const p of on) if (!blocked.has(p.id) && reqs(p).some(unmet)) { blocked.add(p.id); changed = true; }
    }
  };
  // Conflicts and requires depend on each other (a conflict block can break a require, which can end another
  // conflict), so both are recomputed until the conflict blocks stop changing.
  const reset = ids => { blocked.clear(); for (const id of ids) blocked.add(id); };
  let conf = new Set();
  const history = [''];
  let settled = false;
  for (let round = 0; round <= on.length + 1; round++) {
    reset(conf); settle();
    reset([...blocked].filter(id => !conf.has(id))); // blocked by requires only
    const next = new Set();
    for (const p of on) if (!blocked.has(p.id) && clash(p).length) { blocked.add(p.id); next.add(p.id); }
    const key = [...next].sort().join();
    if (key === [...conf].sort().join()) { settled = true; break; }
    // A cycle (a conflicts with b, b requires a) never settles: every plugin in it is blocked.
    const seen = history.indexOf(key);
    if (seen >= 0) { conf = new Set(history.slice(seen).flatMap(k => k ? k.split(',') : [])); settled = true; break; }
    history.push(key);
    conf = next;
  }
  // No answer within the round limit: every plugin a round blocked for a conflict stays blocked, so no two
  // conflicting plugins run together.
  if (!settled) conf = new Set(history.flatMap(k => k ? k.split(',') : []));
  reset(conf); settle();
  for (const p of on) {
    for (const x of reqs(p)) {
      if (!x.id) add(p.id, 'warning', 'badRequire', x.r);
      else if (!x.q?.manifest) add(p.id, 'error', 'needsPlugin', x.id);
      else if (!x.q.enabled) add(p.id, 'error', 'needsOn', name(x.q));
      else if (blocked.has(x.q.id)) add(p.id, 'error', 'needsBlocked', name(x.q));
      else if (x.min && isNewer(x.min, x.q.manifest.version)) add(p.id, 'error', 'needsVersion', name(x.q), x.min, x.q.manifest.version || '?');
    }
    // In a cycle the plugin it conflicts with is blocked too, so name the declared conflicts that still exist.
    const cs = clash(p), shown = cs.length || !conf.has(p.id) ? cs : arr(p.manifest.conflicts).map(id => byId.get(id)).filter(q => q?.manifest && q.enabled && q !== p);
    if (blocked.has(p.id)) for (const q of shown) { add(p.id, 'error', 'conflicts', name(q)); add(q.id, 'warning', 'conflictedBy', name(p)); }
  }
  // Pairs that step on each other without saying so. Without a test load, a library plugin is taken to scan.
  const scans = p => (p.hooks || ['scan']).includes('scan'), live = on.filter(p => !blocked.has(p.id));
  for (const [i, p] of live.entries()) for (const q of live.slice(i + 1)) {
    const a = p.manifest, b = q.manifest, both = (key, ...args) => { add(p.id, 'warning', key, name(q), ...args); add(q.id, 'warning', key, name(p), ...args); };
    if (a.type === 'library' && b.type === 'library' && a.platform && a.platform === b.platform && scans(p) && scans(q)) both('sameScan', a.platform);
    if (a.type === 'metadata' && b.type === 'metadata' && (a.priority ?? 50) === (b.priority ?? 50)) {
      const shared = arr(a.provides).filter(h => arr(b.provides).includes(h));
      if (shared.length) both('samePriority', shared.join(', '), a.priority ?? 50);
    }
  }
  return { issues, blocked: [...blocked] };
}

// Older plugin.json shapes lwnchr still reads: a single string where a list belongs, and hosts written as URLs.
// Returns { manifest, changes: [field names] }; the caller warns that the plugin should be updated.
function upgradeManifest(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return { manifest: m, changes: [] };
  const out = { ...m }, changes = [];
  for (const k of ['permissions', 'platforms', 'hosts', 'provides', 'requires', 'conflicts']) {
    if (typeof out[k] === 'string') { out[k] = out[k].split(/[\s,]+/).filter(Boolean); changes.push(k); }
  }
  if (Array.isArray(out.hosts) && out.hosts.some(h => /[:/]/.test(h))) {
    out.hosts = out.hosts.map(h => String(h).replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').replace(/[/:].*$/, '')).filter(Boolean);
    if (!changes.includes('hosts')) changes.push('hosts');
  }
  if (out.permissions === undefined) { out.permissions = []; changes.push('permissions'); }
  if (typeof out.priority === 'string' && Number.isFinite(+out.priority)) { out.priority = +out.priority; changes.push('priority'); }
  return { manifest: out, changes };
}

// The editor's changes onto the game g: only keys the draft d changed since base (the game when editing started).
// Objects (meta) are merged field by field, so fields that arrived meanwhile from elsewhere stay.
function applyEdits(g, d, base, keys) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const plain = v => v && typeof v === 'object' && !Array.isArray(v);
  for (const k of keys) {
    if (same(d[k], base?.[k])) continue;
    if (plain(d[k]) && plain(g[k])) {
      const next = { ...g[k] };
      for (const f of new Set([...Object.keys(d[k]), ...Object.keys(base?.[k] || {})])) {
        if (same(d[k][f], base?.[k]?.[f])) continue;
        if (f in d[k]) next[f] = d[k][f]; else delete next[f];
      }
      g[k] = next;
    } else if (k in d) g[k] = d[k];
    else delete g[k];
  }
  return g;
}

// One signal that fires when any of them does (AbortSignal.any, which older WebKit lacks, done by hand).
function anySignal(signals) {
  const c = new AbortController();
  for (const s of signals.filter(Boolean)) {
    if (s.aborted) { c.abort(s.reason); break; }
    s.addEventListener('abort', () => c.abort(s.reason), { once: true });
  }
  return c.signal;
}

/* ---------- export and import ---------- */
const BACKUP_KINDS = ['plugins', 'themes', 'bigthemes', 'langs'];
const clone = v => JSON.parse(JSON.stringify(v ?? null));
// Calls f(config, key) for each secret plugin setting. secretKeys: { pluginId: [setting keys] } from the manifests.
const eachSecret = (settings, secretKeys, f) => {
  for (const [id, keys] of Object.entries(secretKeys || {})) for (const k of keys) { const c = settings?.plugins?.[id]?.config; if (c && k in c) f(c, k, id); }
};

// One file with everything lwnchr keeps. files: { plugins|themes|bigthemes|langs: { relative path: text } }.
// Secret plugin settings (API keys, tokens) stay out unless secrets is true.
function makeBackup({ games, settings, files, app, secretKeys, secrets = false, now = Date.now() }) {
  const s = clone(settings) || {};
  if (!secrets) eachSecret(s, secretKeys, (c, k) => delete c[k]);
  return { format: 'lwnchr-backup', version: 1, app: String(app || ''), exported: new Date(now).toISOString(), secrets: !!secrets, games: clone(games) || [], settings: s, files: clone(files) || {} };
}

// A backup file's text as { backup } or { error: 'notJson' | 'notBackup' | 'newer' }. Keeps only games with an id,
// name and path, and files in the known folders with plain relative names.
function readBackup(text) {
  let b;
  try { b = JSON.parse(text); } catch { return { error: 'notJson' }; }
  if (b?.format !== 'lwnchr-backup' || !Array.isArray(b.games) || !b.settings || typeof b.settings !== 'object') return { error: 'notBackup' };
  if (+b.version > 1) return { error: 'newer' };
  const files = {};
  for (const kind of BACKUP_KINDS) for (const [path, body] of Object.entries(b.files?.[kind] || {})) {
    if (typeof body === 'string' && /^[\w.-]+(\/[\w.-]+)*$/.test(path) && !path.split('/').some(x => /^\.+$/.test(x))) (files[kind] ||= {})[path] = body;
  }
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const games = b.games.filter(g => obj(g) && typeof g.id === 'string' && typeof g.name === 'string' && typeof g.path === 'string').map(g => {
    // Optional fields the app reads as lists or objects: anything of the wrong shape is dropped.
    const out = { ...g };
    if ('tags' in out) out.tags = Array.isArray(g.tags) ? g.tags.filter(x => typeof x === 'string') : [];
    if ('sessions' in out) out.sessions = Array.isArray(g.sessions) ? g.sessions.filter(x => obj(x) && Number.isFinite(x.t) && Number.isFinite(x.ms) && x.ms >= 0) : [];
    for (const k of ['stats', 'meta', 'achievements']) if (k in out && !obj(g[k])) delete out[k];
    if (out.achievements && !Array.isArray(out.achievements.list)) out.achievements = { ...out.achievements, list: [] };
    return out;
  });
  return { backup: { ...b, games, files } };
}

// The ids of the plugins, themes or language packs a backup's files hold ('steam' for plugins/steam/main.js).
const backupIds = (files, kind) => [...new Set(Object.keys(files?.[kind] || {}).map(p => kind === 'plugins' ? p.split('/')[0] : p.replace(/\.json$/, '')))];

// Blocks of facts from a plugin, as plain text and numbers in the shapes lwnchr draws (blockHtml in stats.js).
// Block: { type, title, text, items }, with items { label, value, text, id, platform }. "links" items have a url instead,
// and a "table" has columns and rows of text.
const BLOCKS = ['tiles', 'bars', 'columns', 'games', 'text', 'table', 'links'];
const blockText = (v, n = 300) => typeof v === 'string' || Number.isFinite(v) ? String(v).slice(0, n) : '';
const objects = (v, n, f) => (Array.isArray(v) ? v : []).slice(0, n).filter(x => x && typeof x === 'object').map(f).filter(Boolean);
const texts = (v, n) => (Array.isArray(v) ? v : []).slice(0, n).map(x => blockText(x));
const amount = v => { const n = typeof v === 'string' || typeof v === 'number' ? +v : 0; return Number.isFinite(n) ? Math.max(0, n) : 0; };
const cleanBlocks = v => objects(v, 30, b => {
  const base = { type: b.type, title: blockText(b.title), text: blockText(b.text, 2000), items: [] };
  if (b.type === 'text') return base.text && base;
  if (b.type === 'table') {
    const rows = (Array.isArray(b.rows) ? b.rows : []).slice(0, 400).map(r => texts(r, 8)).filter(r => r.some(Boolean));
    return rows.length > 0 && { ...base, columns: texts(b.columns, 8), rows };
  }
  if (!BLOCKS.includes(b.type)) return null;
  base.items = b.type === 'links' ? objects(b.items, 100, i => blockText(i.label) && https(i.url) && { label: blockText(i.label), text: blockText(i.text), url: https(i.url) })
    : objects(b.items, 400, i => ({ label: blockText(i.label), value: b.type === 'tiles' ? blockText(i.value, 60) : amount(i.value), text: blockText(i.text), id: blockText(i.id, 100), platform: blockText(i.platform, 40) }));
  return base.items.length > 0 && base;
});
const cleanLinks = (v, n) => objects(v, n, l => blockText(l.label) && https(l.url) && { label: blockText(l.label, 60), url: https(l.url) });
const cleanPages = (v, n) => objects(v, n, p => blockText(p.title) && { id: blockText(p.id, 40), title: blockText(p.title, 60), blocks: cleanBlocks(p.blocks) });

// What a stats plugin returned: { pages, wrapped }. Page: { id, title, blocks }.
// Wrapped: { year, title, slides }. Slide: a title, a big value, text, a background game and any blocks.
const cleanStats = r => ({
  pages: cleanPages(r?.pages, 8),
  wrapped: objects(r?.wrapped, 20, w => {
    const slides = objects(w.slides, 20, s => ({ title: blockText(s.title), value: blockText(s.value, 80), text: blockText(s.text, 600), game: blockText(s.game, 100), blocks: cleanBlocks(s.blocks) }));
    return Number.isInteger(w.year) && slides.length && { year: w.year, title: blockText(w.title) || String(w.year), slides };
  }).sort((a, b) => b.year - a.year),
});

// What a database plugin's hook returned (database.js), or null when it has nothing.
// charts: { charts: [{ id, title }], chart, note, columns, items }. search: { columns, items }. summary: { id, blocks }.
// info: { id, name, image, description, links: [{ label, url }], pages }. A list item: { id, name, image, adult, cells }.
// hosts: the plugin's. The app's own window loads the images, so they may only come from where the plugin may connect.
function cleanDb(hook, r, hosts = []) {
  const image = v => {
    try { const u = new URL(https(v)); return !u.username && !u.password && hosts.some(h => String(h).toLowerCase() === u.hostname) ? https(v) : ''; } catch { return ''; }
  };
  if (!r || typeof r !== 'object') return null;
  const id = blockText(r.id, 200), name = blockText(r.name, 200);
  if (hook === 'summary') { const blocks = cleanBlocks(r.blocks); return blocks.length ? { id, blocks } : null; }
  if (hook === 'info') {
    return !name ? null : { id, name, image: image(r.image), description: blockText(r.description, 2000), pages: cleanPages(r.pages, 12),
      links: cleanLinks(r.links, 6) };
  }
  const items = objects(r.items, 200, i => blockText(i.id) && blockText(i.name) && { id: blockText(i.id, 200), name: blockText(i.name, 200), image: image(i.image), adult: i.adult === true, cells: texts(i.cells, 4) });
  return { charts: objects(r.charts, 12, c => blockText(c.id) && blockText(c.title) && { id: blockText(c.id, 40), title: blockText(c.title, 60) }), chart: blockText(r.chart, 40), note: blockText(r.note), columns: texts(r.columns, 4), items };
}

// What an offers plugin's hook returned (offers.js), or null when it has nothing.
// offers, search: { note, credit: [{ label, url }], items }. compare: { note, deals: [{ store, price, url }], lowest: { price, t }, links }.
// An item: { id, title, url, image, shop, kind, platforms, start, end, approx, mystery, page, price, eligibility, description }.
// start and end are times in ms; approx marks them as days rather than exact times. page: an official page to visit, not one offer.
function cleanOffers(hook, r) {
  if (!r || typeof r !== 'object') return null;
  const time = v => Number.isFinite(v) && v > 0 && v < 8e15 ? v : undefined, seen = new Set();
  if (hook === 'compare') {
    const low = cleanPrice(r.lowest?.price);
    return { note: blockText(r.note), links: cleanLinks(r.links, 12), lowest: low && { price: low, t: time(r.lowest.t) },
      deals: objects(r.deals, 50, d => blockText(d.store) && https(d.url) && cleanPrice(d.price) && { store: blockText(d.store, 100), url: https(d.url), price: cleanPrice(d.price) }) };
  }
  return { note: blockText(r.note), credit: cleanLinks(r.credit, 6), items: objects(r.items, 300, o => {
    const id = blockText(o.id, 200), title = blockText(o.title, 200), url = https(o.url);
    if (!id || !title || !url || seen.has(id)) return null;
    seen.add(id);
    return { id, title, url, image: https(o.image), shop: blockText(o.shop, 60), kind: blockText(o.kind, 40), platforms: blockText(o.platforms, 200), start: time(o.start), end: time(o.end),
      approx: o.approx === true, mystery: o.mystery === true, page: o.page === true, price: cleanPrice(o.price), eligibility: blockText(o.eligibility), description: blockText(o.description, 2000) };
  }) };
}
// Where an offer stands: 'page' (no offer of its own), 'soon', 'now' or 'over'.
const offerState = (o, now = Date.now()) => o.page ? 'page' : o.end <= now ? 'over' : o.start > now ? 'soon' : 'now';

// The library after an import: { games, settings, added }.
// replace: the backup's games and settings; secret values the backup left out keep this computer's values.
// merge: everything here stays; games from the backup that aren't here (by id or path) are added, and so are plugin
// settings and galleries this computer doesn't have.
function applyBackup(cur, b, mode, secretKeys) {
  if (mode === 'replace') {
    const settings = clone(b.settings);
    if (!b.secrets) eachSecret(cur.settings, secretKeys, (c, k, id) => { (((settings.plugins ??= {})[id] ??= {}).config ??= {})[k] ??= c[k]; });
    return { games: clone(b.games), settings, added: b.games.length };
  }
  const ids = new Set(cur.games.map(g => g.id)), paths = new Set(cur.games.map(g => g.path));
  // Checked against what was already added too, so a backup with two entries for one id or path adds one.
  // Games saved without a path are not the same game.
  const add = b.games.filter(g => !ids.has(g.id) && !(g.path && paths.has(g.path)) && (ids.add(g.id), paths.add(g.path)));
  const settings = clone(cur.settings);
  for (const [id, st] of Object.entries(b.settings.plugins || {})) (settings.plugins ??= {})[id] ??= clone(st);
  if (Array.isArray(b.settings.galleries)) settings.galleries = [...new Set([...(settings.galleries || []), ...b.settings.galleries])];
  return { games: [...cur.games, ...clone(add)], settings, added: add.length };
}

// Where a dropdown's menu goes: under its control, or above it when it fits better there, and never past the window.
function placeMenu(top, bottom, height, win) {
  const below = win - bottom - 12, above = top - 12, up = height > below && above > below;
  const h = Math.min(height, up ? above : below);
  return { top: up ? top - 4 - h : bottom + 4, height: h };
}

// The option typed text points at, from the current one on, or -1. Repeating one letter steps through its options.
function typeahead(labels, at, text) {
  let q = fold(text), from = at;
  if ([...q].every(c => c === q[0])) { q = q[0]; from++; }
  for (let n = 0; n < labels.length; n++) { const i = (from + n) % labels.length; if (fold(labels[i]).startsWith(q)) return i; }
  return -1;
}

/* ---------- keys ---------- */
// What the user can put on another key: [id, default key, where it works]. The same key can do one thing in the app's window
// and another in big screen; 'all' works in both. Keys are written like 'Ctrl Shift K'.
const KEYS = [['new', 'N', 'app'], ['search', '/', 'app'], ['fav', 'F', 'app'], ['details', 'D', 'app'], ['big', 'B', 'app'], ['fullscreen', 'F11', 'all'],
  ['bigPlay', 'P', 'big'], ['bigFav', 'F', 'big'], ['bigPrev', 'Q', 'big'], ['bigNext', 'E', 'big']];
// Keys lwnchr or the system's controls already use, which no action can take.
const FIXED_KEYS = new Set(['Enter', 'Escape', 'Tab', 'Shift Tab', 'Space', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Ctrl F', 'Meta F', 'Ctrl Shift D']);
const NO_KEYS = new Set(['Control', 'Shift', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock', 'Fn', 'Dead', 'Process', 'Unidentified']);

// The key a keydown event stands for, or '' while only modifiers are down.
function keyOf(e) {
  if (!e.key || NO_KEYS.has(e.key)) return '';
  const char = [...e.key].length === 1, letter = char && e.key.toLowerCase() !== e.key.toUpperCase(), typed = char && e.getModifierState?.('AltGraph');
  // Shift and AltGr are how some keyboards type a symbol: '/' is Shift+7 on a Spanish one. They only count when they don't.
  return [e.ctrlKey && !typed && 'Ctrl', e.altKey && !typed && 'Alt', e.shiftKey && (!char || letter) && 'Shift', e.metaKey && 'Meta',
    e.key === ' ' ? 'Space' : letter ? e.key.toUpperCase() : e.key].filter(Boolean).join(' ');
}
const keyFor = (keys, id) => (typeof keys?.[id] === 'string' && keys[id]) || KEYS.find(k => k[0] === id)[1];
// A key as a plugin's author writes it ('Ctrl+Shift+K', 'ctrl k'), in lwnchr's form; '' when it isn't one.
const KEY_MODS = new Map([['ctrl', 'ctrlKey'], ['alt', 'altKey'], ['shift', 'shiftKey'], ['meta', 'metaKey'], ['cmd', 'metaKey']]);
function parseKey(text) {
  const parts = String(text ?? '').split(/[\s+]+/).filter(Boolean), key = parts.pop() || '', mods = parts.map(p => KEY_MODS.get(p.toLowerCase()));
  if (mods.includes(undefined) || KEY_MODS.has(key.toLowerCase()) || !([...key].length === 1 || /^[A-Z][A-Za-z\d]{1,20}$/.test(key))) return '';
  return keyOf({ key: key === 'Space' ? ' ' : key, ...Object.fromEntries(mods.map(m => [m, true])) });
}
// Every action with the key it has now: { id, first (its default), where, key }. more is the plugins' actions, { id, first },
// which keep their other fields. They get only a key that is free: lwnchr's own go first, then the ones the user chose.
function bindKeys(keys, more = []) {
  const rows = KEYS.map(([id, first, where]) => ({ id, first, where, key: keyFor(keys, id) }));
  const own = more.map(x => ({ ...x, first: parseKey(x.first), where: 'app', key: '' })), chosen = r => typeof keys?.[r.id] === 'string';
  const all = [...rows, ...own];
  for (const r of [...own.filter(chosen), ...own.filter(x => !chosen(x))]) {
    const key = chosen(r) ? keys[r.id] : r.first; // the user can leave a plugin's action without a key: ''
    if (key && !keyTaken(all, r.id, key)) r.key = key;
  }
  return all;
}
// The action a key does in the app's window ('app') or in big screen ('big'). rows comes from bindKeys.
const keyAction = (rows, where, key) => key ? rows.find(r => (r.where === where || r.where === 'all') && r.key === key)?.id : undefined;
// Why an action can't take a key: 'fixed', the id of the action that has it, or '' when it can.
function keyTaken(rows, id, key) {
  if (!key) return '';
  if (FIXED_KEYS.has(key)) return 'fixed';
  const { where } = rows.find(r => r.id === id);
  return rows.find(r => r.id !== id && (r.where === where || r.where === 'all' || where === 'all') && r.key === key)?.id || '';
}
// What a plugin's key hook asks for: a message, a web page to open, or its own tab.
const cleanKey = r => r && typeof r === 'object' ? { text: blockText(r.text, 200), url: https(r.url), tab: r.tab === true } : null;
// Whether a key writes or edits text, so it can't act while the user is in a field.
const keyTypes = key => !/^((Ctrl|Alt|Shift|Meta) )*F\d+$/.test(key) && !/^(Ctrl|Alt|Meta) /.test(key);

// Where the walkthrough's card goes: beside the part it is about (a DOMRect), on the first side with room, else over it.
function placeCard(r, w, h, W, H, gap = 14) {
  const fit = (v, size, max) => Math.max(8, Math.min(v, max - size - 8)), x = fit(r.left + r.width / 2 - w / 2, w, W), y = fit(r.top + r.height / 2 - h / 2, h, H);
  if (r.bottom + gap + h <= H - 8) return { left: x, top: r.bottom + gap };
  if (r.right + gap + w <= W - 8) return { left: r.right + gap, top: y };
  if (r.left - gap - w >= 8) return { left: r.left - gap - w, top: y };
  if (r.top - gap - h >= 8) return { left: x, top: r.top - gap - h };
  return { left: x, top: y };
}

const LW = { farPath, KEYS, keyOf, keyFor, parseKey, bindKeys, cleanKey, keyAction, keyTaken, keyTypes, placeCard, cleanTabs, navTabs, cleanPages, cleanOffers, offerState, fmtSpan, tagChoices, placeMenu, typeahead, isFavorite, toggleFavorite, syncFavorites, nearest, padPress, wallpaper, WALLPAPER, applyEdits, updateKeepsKeys, revertEdits, anySignal, pluginConflicts, upgradeManifest, makeBackup, readBackup, applyBackup, backupIds, BACKUP_KINDS, sqliteRows, STORE_REGIONS, pluginIssues, TYPE_HOOKS, num0, appId, cleanMeta, cleanPrice, cleanStoreItem, launchUri, heroicUri, launcherLink, draftFromStore, toggleWish, wishItems, cleanEmulator, parseBinaryVdf, steamLang, steamLangs: STEAM_LANGS, steamAchievements, parseTropusr, parseTrophyXml, mergeAchievements, localeEnv, safeHtml, galleryBase, parseInstallLink, isNewer, pickUpdate, cleanStats, cleanDb, themeStyle, bigStyle, parseEnv, fitEncoded, markdown, norm, isUri, detectPlatform, platformOf, storeUrl, matches, sortGames, parseTags, groupGames, parseDesktopEntry, desktopExec, appCategory, macCategory, APP_CATS, iniValue, parseIconTheme, steamIdFromPath, parseVdf, isSteamTool, parseRegQuery, splitArgs, pickSteamMatch, decodeEntities, fmtDuration, appendPrice, dailyTotals };
if (typeof module === 'object') module.exports = LW;
