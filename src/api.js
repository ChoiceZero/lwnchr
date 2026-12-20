'use strict';
/* global LW */
// window.api: everything the UI needs from the system, on top of Tauri.
// Rust (src-tauri/src/lib.rs) only does the privileged parts; data fetching, library scanning and
// Wine/Proton command building live here so they share lib.js with the tests.

const T = window.__TAURI__;
const invoke = (cmd, args) => T.core.invoke(cmd, args);
let INFO, infoP; // filled by api.info()
const WIN = () => INFO?.platform === 'windows';
const MAC = () => INFO?.platform === 'macos';
const join = (...parts) => parts.filter(Boolean).join(WIN() ? '\\' : '/').replace(/([^:])[\\/]{2,}/g, '$1' + (WIN() ? '\\' : '/'));
const basename = p => p.split(/[\\/]/).pop();
const dirname = p => p.replace(/[\\/][^\\/]*$/, '');
const isAbs = p => /^([a-z]:[\\/]|\\\\|\/)/i.test(p);

const fsRead = path => invoke('fs_read', { path });
const fsList = path => invoke('fs_list', { path });
const exists = path => invoke('fs_exists', { path });
const which = cmd => invoke('which', { cmd });
const readJSON = async path => { try { return JSON.parse(await fsRead(path)); } catch { return null; } };

/* ---------- web data (Steam, Wikipedia, CheapShark) ---------- */
// The HTTP plugin only reaches the hosts allowed in src-tauri/capabilities/default.json.
async function getJSON(url) {
  const r = await T.http.fetch(url, { headers: { 'User-Agent': `lwnchr/${INFO?.version || '1'}` }, connectTimeout: 10000 });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

async function steamDetails(id) {
  const j = await getJSON(`https://store.steampowered.com/api/appdetails?appids=${id}&cc=us&l=english`);
  const d = j?.[id]?.success && j[id].data;
  if (!d) return null;
  const po = d.price_overview;
  return {
    steamAppId: String(id),
    name: d.name,
    description: LW.decodeEntities(d.short_description),
    image: d.header_image,
    hero: `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_hero.jpg`,
    meta: {
      source: 'Steam',
      url: `https://store.steampowered.com/app/${id}/`,
      developer: d.developers?.join(', '),
      publisher: d.publishers?.join(', '),
      release: d.release_date?.date,
      genres: d.genres?.map(g => g.description).join(', '),
      metacritic: d.metacritic?.score ?? null,
      reviews: d.recommendations?.total ?? null,
    },
    price: po ? { cents: po.final, currency: po.currency } : d.is_free ? { cents: 0, currency: 'USD' } : null,
  };
}

// shortcut: plain-name Wikipedia search can hit a non-game article; add SteamGridDB (needs a key) if that bites.
async function wikiDetails(name) {
  const W = 'https://en.wikipedia.org/w/api.php?format=json&';
  const s = await getJSON(`${W}action=query&list=search&srlimit=1&srsearch=${encodeURIComponent(name)}`);
  const title = s.query?.search?.[0]?.title;
  if (!title) return null;
  const slug = encodeURIComponent(title.replace(/ /g, '_'));
  const [sum, parsed] = await Promise.all([
    getJSON(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`),
    getJSON(`${W}action=parse&prop=wikitext&section=0&redirects=1&page=${encodeURIComponent(title)}`),
  ]);
  // The summary API skips non-free cover art, so prefer the infobox image (usually the logo or cover).
  let img = sum.originalimage?.source || '';
  const file = LW.infoboxImage(parsed.parse?.wikitext?.['*']);
  if (file) {
    const ii = await getJSON(`${W}action=query&prop=imageinfo&iiprop=url&iiurlwidth=920&titles=${encodeURIComponent('File:' + file)}`);
    img = Object.values(ii.query?.pages || {})[0]?.imageinfo?.[0]?.thumburl || img;
  }
  return { description: sum.extract || '', image: img, hero: img, meta: { source: 'Wikipedia', url: `https://en.wikipedia.org/wiki/${slug}` } };
}

let stores;
async function cheapshark(steamId) {
  const [hit] = await getJSON(`https://www.cheapshark.com/api/1.0/games?steamAppID=${steamId}`);
  if (!hit) return null;
  stores ??= Object.fromEntries((await getJSON('https://www.cheapshark.com/api/1.0/stores')).map(s => [s.storeID, s.storeName]));
  const g = await getJSON(`https://www.cheapshark.com/api/1.0/games?id=${hit.gameID}`);
  return {
    lowest: g.cheapestPriceEver ? { cents: Math.round(g.cheapestPriceEver.price * 100), t: g.cheapestPriceEver.date * 1000 } : null,
    deals: (g.deals || []).map(d => ({
      store: stores[d.storeID] || `Store ${d.storeID}`,
      cents: Math.round(d.price * 100),
      retail: Math.round(d.retailPrice * 100),
      savings: Math.round(+d.savings),
    })),
  };
}

/* ---------- installed games ---------- */
async function steamRoots() {
  const h = INFO.home;
  const list = WIN()
    ? [LW.parseRegQuery(await invoke('win_query', { kind: 'reg', args: ['HKCU\\Software\\Valve\\Steam', '/v', 'SteamPath'] }))[0]?.SteamPath?.replace(/\//g, '\\'), 'C:\\Program Files (x86)\\Steam']
    : MAC() ? [`${h}/Library/Application Support/Steam`]
    : [`${h}/.local/share/Steam`, `${h}/.steam/steam`, `${h}/.var/app/com.valvesoftware.Steam/.local/share/Steam`];
  const out = [];
  for (const p of list) if (p && await exists(p)) out.push(p);
  return out;
}

async function scanSteam() {
  const games = new Map();
  for (const root of await steamRoots()) {
    const lf = LW.parseVdf(await fsRead(join(root, 'steamapps', 'libraryfolders.vdf'))).libraryfolders || {};
    for (const lib of new Set([root, ...Object.values(lf).map(l => l.path).filter(Boolean)])) {
      const dir = join(lib, 'steamapps');
      for (const f of await fsList(dir)) {
        if (!/^appmanifest_\d+\.acf$/.test(f)) continue;
        const a = LW.parseVdf(await fsRead(join(dir, f))).AppState;
        if (a?.appid && a.name && !LW.isSteamTool(a.name))
          games.set(a.appid, { name: a.name, path: `steam://rungameid/${a.appid}`, steamAppId: a.appid, platform: 'steam' });
      }
    }
  }
  return [...games.values()];
}

// Heroic Games Launcher covers Epic (legendary) and GOG on Linux, and on Windows too.
const heroicRoots = () => WIN() || MAC()
  ? [join(INFO.appdata, 'heroic')]
  : [`${INFO.home}/.config/heroic`, `${INFO.home}/.var/app/com.heroicgameslauncher.hgl/config/heroic`];

async function scanEpic() {
  const out = [];
  if (WIN() || MAC()) {
    const dir = WIN() ? join(INFO.programdata, 'Epic', 'EpicGamesLauncher', 'Data', 'Manifests')
      : `${INFO.home}/Library/Application Support/Epic/EpicGamesLauncher/Data/Manifests`;
    for (const f of await fsList(dir)) {
      if (!f.endsWith('.item')) continue;
      const m = await readJSON(join(dir, f));
      if (!m?.AppName || !(m.AppCategories || []).includes('games')) continue;
      const id = [m.CatalogNamespace, m.CatalogItemId, m.AppName].map(encodeURIComponent).join('%3A');
      out.push({ name: m.DisplayName || m.AppName, path: `com.epicgames.launcher://apps/${id}?action=launch&silent=true`, platform: 'epic' });
    }
  }
  for (const root of heroicRoots()) {
    const installed = await readJSON(join(root, 'legendaryConfig', 'legendary', 'installed.json'));
    for (const g of Object.values(installed || {}))
      if (g?.app_name && !g.is_dlc) out.push({ name: g.title || g.app_name, path: `heroic://launch/legendary/${g.app_name}`, platform: 'epic' });
  }
  return out;
}

async function scanGog() {
  const out = [];
  if (WIN()) {
    const keys = LW.parseRegQuery(await invoke('win_query', { kind: 'reg', args: ['HKLM\\SOFTWARE\\WOW6432Node\\GOG.com\\Games', '/s'] }));
    for (const k of keys) if (k.gameName && k.exe && !k.dependsOn) out.push({ name: k.gameName, path: k.exe, platform: 'gog' });
  }
  for (const root of heroicRoots()) {
    const installed = (await readJSON(join(root, 'gog_store', 'installed.json')))?.installed || [];
    if (!installed.length) continue;
    // Titles live in Heroic's store cache; the file name changed across Heroic versions.
    const lib = (await readJSON(join(root, 'store_cache', 'gog_library.json'))) || (await readJSON(join(root, 'gog_store', 'library.json')));
    const titles = Object.fromEntries((lib?.games || []).map(g => [g.app_name, g.title]));
    for (const g of installed)
      if (g?.appName && !g.is_dlc) out.push({ name: titles[g.appName] || basename(g.install_path || g.appName), path: `heroic://launch/gog/${g.appName}`, platform: 'gog' });
  }
  return out;
}

// shortcut: only finds PC Game Pass / Microsoft Store games that ship a MicrosoftGame.config (GDK titles).
async function scanXbox() {
  if (!WIN()) return null;
  let list;
  try { list = JSON.parse(await invoke('win_query', { kind: 'xbox', args: [] }) || '[]'); } catch { return []; }
  return [].concat(list).filter(g => g?.pfn && g.app)
    .map(g => ({ name: g.name, path: `shell:AppsFolder\\${g.pfn}!${g.app}`, platform: 'xbox' }));
}

/* ---------- store: owned and trending games ---------- */
// Store items share one shape: { key, service, name, image, hero, url, steamAppId?, description, meta, price?, owned?, installed?, players?, badge? }
const STEAM_CDN = 'https://shared.akamai.steamstatic.com/store_item_assets/';
const steamAsset = (it, k) => it.assets?.[k] ? STEAM_CDN + it.assets.asset_url_format.replace('${FILENAME}', it.assets[k]) : '';
const names = list => list?.map(x => x.name).join(', ') || undefined;

function steamItem(it) {
  const bp = it.best_purchase_option, rv = it.reviews?.summary_filtered;
  return {
    key: `steam:${it.appid}`, service: 'steam', steamAppId: String(it.appid), name: it.name,
    image: steamAsset(it, 'header') || `${STEAM_CDN}steam/apps/${it.appid}/header.jpg`,
    hero: steamAsset(it, 'library_hero') || steamAsset(it, 'header'),
    url: `https://store.steampowered.com/app/${it.appid}/`,
    description: LW.decodeEntities(it.basic_info?.short_description),
    meta: {
      developer: names(it.basic_info?.developers), publisher: names(it.basic_info?.publishers),
      release: it.release?.steam_release_date ? new Date(it.release.steam_release_date * 1000).toISOString().slice(0, 10) : undefined,
      reviews: rv?.review_score_label ? `${rv.review_score_label} · ${rv.percent_positive}%` : undefined,
    },
    price: it.is_free ? { cents: 0, currency: 'USD' }
      : bp ? { cents: +bp.final_price_in_cents, base: +bp.original_price_in_cents, discount: bp.discount_pct || 0, currency: 'USD' } : null,
  };
}

const STEAM_REQ = { include_assets: true, include_basic_info: true, include_release: true, include_reviews: true };
const steamGet = (method, input) =>
  getJSON(`https://api.steampowered.com/${method}/v1/?input_json=${encodeURIComponent(JSON.stringify(input))}`);

// Store details for many Steam apps, 100 per request, in the order given. Only games (type 0) are kept.
async function steamItems(ids) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 100) {
    const r = await steamGet('IStoreBrowseService/GetItems', {
      ids: ids.slice(i, i + 100).map(appid => ({ appid: +appid })),
      context: { language: 'english', country_code: 'US' }, data_request: STEAM_REQ,
    });
    for (const it of r.response?.store_items || []) if (it.success === 1 && it.type === 0 && it.name) out.set(String(it.appid), steamItem(it));
  }
  return ids.map(id => out.get(String(id))).filter(Boolean);
}

function gogItem(p) {
  const money = m => m ? Math.round(+m.amount * 100) : 0;
  return {
    key: `gog:${p.id}`, service: 'gog', name: p.title, image: p.coverHorizontal, hero: p.coverHorizontal, url: p.storeLink,
    meta: { developer: p.developers?.join(', '), genres: p.genres?.map(g => g.name).join(', '), release: p.releaseDate?.replace(/\./g, '-') },
    price: p.price?.finalMoney ? { cents: money(p.price.finalMoney), base: money(p.price.baseMoney), discount: Math.abs(parseInt(p.price.discount, 10)) || 0, currency: p.price.finalMoney.currency } : null,
  };
}
const gogCatalog = async params => ((await getJSON(`https://catalog.gog.com/v1/catalog?limit=48&productType=in:game,pack&countryCode=US&locale=en-US&currencyCode=USD&${params}`)).products || []).map(gogItem);

// Epic's weekly free games: the only Epic list available without signing in.
async function epicFree() {
  const j = await getJSON('https://store-site-backend-static-ipv4.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=US&allowCountries=US');
  return (j.data?.Catalog?.searchStore?.elements || [])
    .filter(e => e.promotions?.promotionalOffers?.[0]?.promotionalOffers?.length)
    .map(e => {
      const img = type => e.keyImages?.find(k => k.type === type)?.url;
      const slug = e.catalogNs?.mappings?.[0]?.pageSlug || e.productSlug || e.urlSlug;
      return {
        key: `epic:${e.id}`, service: 'epic', name: e.title, description: e.description, badge: 'freeNow',
        image: img('OfferImageWide') || img('DieselStoreFrontWide') || e.keyImages?.[0]?.url, hero: img('DieselStoreFrontWide') || img('OfferImageWide'),
        url: slug ? `https://store.epicgames.com/p/${slug}` : `https://store.epicgames.com/browse?q=${encodeURIComponent(e.title)}`,
        meta: { publisher: e.seller?.name }, price: { cents: 0, currency: e.price?.totalPrice?.currencyCode || 'USD' },
      };
    });
}

// Steam games in this account's library. Without a Web API key Steam has no offline list of owned games, so this
// combines the apps Steam cached library art for with the apps the most recent account has played.
// shortcut: can include family-shared or once-played free games; use GetOwnedGames with a user key if that matters.
async function steamOwnedIds() {
  const ids = new Set();
  for (const root of await steamRoots()) {
    for (const f of await fsList(join(root, 'appcache', 'librarycache'))) if (/^\d+$/.test(f)) ids.add(f);
    const users = LW.parseVdf(await fsRead(join(root, 'config', 'loginusers.vdf'))).users || {};
    const recent = Object.keys(users).find(id => users[id].MostRecent === '1') || Object.keys(users)[0];
    if (!recent) continue;
    const account = String(BigInt(recent) - 76561197960265728n);
    const cfg = LW.parseVdf(await fsRead(join(root, 'userdata', account, 'config', 'localconfig.vdf')));
    const steam = cfg.UserLocalConfigStore?.Software?.Valve?.Steam || cfg.UserLocalConfigStore?.Software?.valve?.Steam || {};
    for (const [id, a] of Object.entries(steam.apps || steam.Apps || {})) if (a?.LastPlayed || a?.Playtime) ids.add(id);
  }
  return [...ids];
}

// Every owned game lwnchr can see, each marked installed or not.
async function ownedGames() {
  const installedSteam = new Set((await scanSteam()).map(g => g.steamAppId));
  const steam = (await steamItems(await steamOwnedIds()))
    .filter(g => !LW.isSteamTool(g.name))
    .map(g => ({ ...g, owned: true, installed: installedSteam.has(g.steamAppId) }));
  const heroic = [];
  for (const root of heroicRoots()) {
    const epic = (await readJSON(join(root, 'store_cache', 'legendary_library.json')))?.library || [];
    const gog = (await readJSON(join(root, 'store_cache', 'gog_library.json')))?.games || [];
    for (const [service, list] of [['epic', epic], ['gog', gog]]) {
      for (const g of list) {
        if (!g?.app_name || !g.title || g.install?.is_dlc || g.app_name === 'gog-redist') continue;
        heroic.push({
          key: `${service}:${g.app_name}`, service, name: g.title, owned: true, installed: !!g.is_installed,
          image: g.art_cover || g.art_square, hero: g.art_cover,
          url: /^https:/.test(g.store_url || '') ? g.store_url : service === 'gog' ? `https://www.gog.com/en/games?query=${encodeURIComponent(g.title)}` : `https://store.epicgames.com/browse?q=${encodeURIComponent(g.title)}`,
          description: g.extra?.about?.shortDescription || g.extra?.about?.description || '', meta: { developer: g.developer || undefined },
        });
      }
    }
  }
  // Heroic can list a game under both roots (native and Flatpak).
  const seen = new Set();
  return [...steam, ...heroic].filter(g => !seen.has(g.key) && seen.add(g.key));
}

async function trendingGames(kind) {
  const settle = async p => { try { return await p; } catch { return []; } };
  if (kind === 'popular') {
    const ranks = (await getJSON('https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/')).response?.ranks || [];
    const peak = Object.fromEntries(ranks.map(r => [String(r.appid), r.peak_in_game]));
    const [steam, gog] = await Promise.all([steamItems(ranks.slice(0, 100).map(r => r.appid)), settle(gogCatalog('order=desc:bestselling'))]);
    return [...steam.map(g => ({ ...g, players: peak[g.steamAppId] })), ...gog];
  }
  const top = await steamGet('IStoreTopSellersService/GetWeeklyTopSellers', {
    country_code: 'US', context: { language: 'english', country_code: 'US' }, data_request: STEAM_REQ, page_count: 100,
  });
  const steam = (top.response?.ranks || []).map(r => r.item).filter(it => it?.success === 1 && it.type === 0 && it.name).map(steamItem);
  const [gog, epic] = await Promise.all([settle(gogCatalog('order=desc:trending')), settle(epicFree())]);
  return [...epic, ...steam, ...gog];
}

async function storeSearch(q) {
  const s = await getJSON(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(q)}&l=english&cc=us`);
  const [steam, gog] = await Promise.all([
    steamItems((s.items || []).filter(i => i.type === 'app').map(i => i.id)),
    gogCatalog(`query=like:${encodeURIComponent(q)}&order=desc:score`).catch(() => []),
  ]);
  return [...steam, ...gog];
}

/* ---------- Wine / Proton (Linux) ---------- */
// Wine and every Proton build Steam or the user installed (including GE-Proton in compatibilitytools.d).
async function compatTools() {
  if (INFO.platform !== 'linux') return { tools: [], umu: false };
  const tools = [];
  if (await which('wine')) tools.push({ id: 'wine', label: 'Wine' });
  const dirs = [];
  for (const r of await steamRoots()) dirs.push(join(r, 'steamapps', 'common'), join(r, 'compatibilitytools.d'));
  dirs.push(`${INFO.home}/.steam/root/compatibilitytools.d`, '/usr/share/steam/compatibilitytools.d');
  const seen = new Set();
  for (const d of dirs) {
    for (const name of await fsList(d)) {
      const dir = join(d, name);
      const real = await invoke('fs_realpath', { path: dir });
      if (seen.has(real) || !await exists(join(dir, 'proton'))) continue;
      seen.add(real);
      tools.push({ id: `proton:${dir}`, label: name });
    }
  }
  return { tools, umu: !!await which('umu-run') };
}

// Wrap a command in the chosen compatibility layer.
// c: { tool: 'native' | 'wine' | 'proton:<dir>', env?, wrapper?: argv, args?: argv, prefix? } (a Proton profile, or just a tool).
// Each shortcut gets its own prefix unless the profile names a shared one (a name, or an absolute path).
async function withCompat(cmd, args, c, id) {
  const tool = c?.tool;
  if (INFO.platform !== 'linux' || !tool || tool === 'native') return { cmd, args, env: {} };
  const prefix = c.prefix && isAbs(c.prefix) ? c.prefix
    : join(INFO.data_dir, 'prefixes', String(c.prefix || id).replace(/[^\w-]/g, '') || String(id));
  args = [...args, ...(c.args || [])];
  let run;
  if (tool === 'wine') run = { cmd: 'wine', args: [cmd, ...args], env: { WINEPREFIX: prefix } };
  else {
    const dir = tool.startsWith('proton:') && tool.slice(7);
    if (!dir || !await exists(join(dir, 'proton'))) return { error: 'Compatibility tool not found' };
    // umu-run sets up the Steam runtime Proton expects; plain `proton run` is the fallback.
    if (await which('umu-run')) run = { cmd: 'umu-run', args: [cmd, ...args], env: { WINEPREFIX: prefix, PROTONPATH: dir, GAMEID: 'umu-default' } };
    else {
      const [steam] = await steamRoots();
      run = { cmd: join(dir, 'proton'), args: ['run', cmd, ...args], env: { STEAM_COMPAT_DATA_PATH: prefix, STEAM_COMPAT_CLIENT_INSTALL_PATH: steam || '' } };
    }
  }
  // A wrapper such as `gamemoderun` or `gamescope -f --` goes in front; the profile's variables win.
  const [w, ...wargs] = c.wrapper || [];
  if (w) run = { ...run, cmd: w, args: [...wargs, run.cmd, ...run.args] };
  return { ...run, env: { ...run.env, ...c.env }, prefix };
}

const win = () => T.window.getCurrentWindow();
let onFull = () => {};

window.api = {
  async load() {
    const empty = { games: [], settings: { accent: '#5e6ad2', lang: 'en' } };
    const data = JSON.parse(await invoke('store_load') || 'null') || {};
    // Fill in missing settings so a hand-edited or older file can't break the UI.
    return { games: Array.isArray(data.games) ? data.games : [], settings: { ...empty.settings, ...data.settings } };
  },
  save: data => invoke('store_save', { data: JSON.stringify(data, null, 2) }),

  async pick(kind) {
    const filters = kind === 'image' ? [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'ico'] }]
      : kind === 'exe' && WIN() ? [{ name: 'Programs', extensions: ['exe', 'bat', 'cmd', 'lnk', 'url'] }, { name: 'All files', extensions: ['*'] }]
      : [];
    return (await T.dialog.open({ multiple: false, directory: false, filters })) || null;
  },

  // g: { id, path, emulator?: { path, args }, compat?: see withCompat }
  async launch({ id, path, emulator, compat }) {
    try {
      if (!path) return { error: 'No path set' };
      if (WIN() && /^shell:AppsFolder\\/i.test(path)) {
        await invoke('open_uri', { uri: path });
        return { tracked: false };
      }
      if (!emulator && LW.isUri(path)) { await invoke('open_uri', { uri: path }); return { tracked: false }; }
      if (emulator && !emulator.path) return { error: 'Emulator path not set' };
      const cmd = emulator ? emulator.path : path;
      const args = emulator ? LW.splitArgs(emulator.args || '"{rom}"', { rom: path }) : [];
      let run = await withCompat(cmd, args, compat, id);
      if (run.error) return run;
      // A macOS .app is a folder: `open -W` starts it and waits, so playtime is still tracked.
      if (MAC() && /\.app\/?$/i.test(run.cmd)) run = { ...run, cmd: '/usr/bin/open', args: ['-W', '-a', run.cmd, ...(run.args.length ? ['--args', ...run.args] : [])] };
      // Games expect to start in their own folder, even when Wine, Proton or a wrapper is the program.
      const cwd = isAbs(cmd) ? dirname(cmd) : null;
      // Only a plain file falls back to "open with the default app"; emulators and Proton report errors.
      const tracked = await invoke('launch', { req: { id, cmd: run.cmd, args: run.args, env: run.env, cwd, prefix: run.prefix || null, open_fallback: !emulator && run.cmd === path } });
      return { tracked };
    } catch (e) {
      return { error: String(e) };
    }
  },

  async fetchMeta(name, path) {
    try {
      let id = LW.steamIdFromPath(path);
      if (!id) {
        const s = await getJSON(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(name)}&l=english&cc=us`);
        id = LW.pickSteamMatch(s.items, name)?.id;
      }
      return (id && await steamDetails(id)) || await wikiDetails(name);
    } catch (e) {
      return { error: String(e?.message || e) };
    }
  },

  async live(id) {
    const [players, cs, details] = await Promise.allSettled([
      getJSON(`https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${id}`),
      cheapshark(id),
      steamDetails(id),
    ]);
    return {
      players: players.value?.response?.player_count ?? null,
      lowest: cs.value?.lowest ?? null,
      deals: cs.value?.deals ?? [],
      price: details.value?.price ?? null,
      at: Date.now(),
    };
  },

  // Memoized: other calls made at startup wait on it instead of reading INFO too early.
  info: () => infoP ??= Promise.all([invoke('sys_info'), T.app.getVersion(), T.app.getTauriVersion()])
    .then(([sys, version, tauri]) => (INFO = { ...sys, version, tauri })),

  async scan() {
    const libs = [['steam', scanSteam], ['epic', scanEpic], ['gog', scanGog], ['xbox', scanXbox]];
    return Promise.all(libs.map(async ([id, scan]) => {
      try {
        const games = await scan();
        return games ? { id, games: games.sort((a, b) => a.name.localeCompare(b.name)) } : { id, games: [], unsupported: true };
      } catch (e) {
        return { id, games: [], error: String(e?.message || e) };
      }
    }));
  },
  compat: () => api.info().then(compatTools),
  owned: () => ownedGames(),
  trending: kind => trendingGames(kind),
  storeSearch: q => storeSearch(q),

  fileSrc: path => T.core.convertFileSrc(path),
  open: url => invoke('open_link', { url }),
  close: () => win().close(),
  minimize: () => win().minimize(),
  async fullscreen() {
    const on = !await win().isFullscreen();
    await win().setFullscreen(on);
    onFull(on);
  },
  onFullscreen: cb => { onFull = cb; },
  onExit: cb => T.event.listen('game-exited', e => cb(e.payload)),
  onDrop: cb => T.webview.getCurrentWebview().onDragDropEvent(e => { if (e.payload.type === 'drop' && e.payload.paths?.length) cb(e.payload.paths); }),
};
