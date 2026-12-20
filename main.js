const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { spawn } = require('node:child_process');
const { isUri, steamIdFromPath, pickSteamMatch, decodeEntities, infoboxImage, splitArgs } = require('./lib');
const { scanAll, compatTools, withCompat } = require('./libraries');

const storeFile = () => path.join(app.getPath('userData'), 'library.json');
const EMPTY = { games: [], settings: { accent: '#5e6ad2', lang: 'en' } };

async function getJSON(url) {
  const r = await fetch(url, { headers: { 'User-Agent': `lwnchr/${app.getVersion()}` }, signal: AbortSignal.timeout(10000) });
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
    description: decodeEntities(d.short_description),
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
  const [sum, parsed] = await Promise.all([
    getJSON(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`),
    getJSON(`${W}action=parse&prop=wikitext&section=0&redirects=1&page=${encodeURIComponent(title)}`),
  ]);
  // The summary API skips non-free cover art, so prefer the infobox image (usually the logo or cover).
  let img = sum.originalimage?.source || '';
  const file = infoboxImage(parsed.parse?.wikitext?.['*']);
  if (file) {
    const ii = await getJSON(`${W}action=query&prop=imageinfo&iiprop=url&iiurlwidth=920&titles=${encodeURIComponent('File:' + file)}`);
    img = Object.values(ii.query?.pages || {})[0]?.imageinfo?.[0]?.thumburl || img;
  }
  return { description: sum.extract || '', image: img, hero: img, meta: { source: 'Wikipedia', url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}` } };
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

ipcMain.handle('store:load', async () => {
  try {
    return { ...EMPTY, ...JSON.parse(await fs.readFile(storeFile(), 'utf8')) };
  } catch (e) {
    // Keep a corrupt file aside instead of overwriting it on the next save.
    if (e.code !== 'ENOENT') await fs.rename(storeFile(), storeFile() + '.bak').catch(() => {});
    return structuredClone(EMPTY);
  }
});

ipcMain.handle('store:save', async (_, data) => {
  const tmp = storeFile() + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, storeFile());
});

ipcMain.handle('dialog:pick', async (e, kind) => {
  const filters = kind === 'image' ? [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'ico'] }]
    : kind === 'exe' && process.platform === 'win32' ? [{ name: 'Programs', extensions: ['exe', 'bat', 'cmd', 'lnk', 'url'] }, { name: 'All files', extensions: ['*'] }]
    : [];
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { properties: ['openFile'], filters });
  return r.canceled ? null : r.filePaths[0];
});

ipcMain.handle('meta:fetch', async (_, name, p) => {
  try {
    let id = steamIdFromPath(p);
    if (!id) {
      const s = await getJSON(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(name)}&l=english&cc=us`);
      id = pickSteamMatch(s.items, name)?.id;
    }
    return (id && await steamDetails(id)) || await wikiDetails(name);
  } catch (e) {
    return { error: e.message };
  }
});

ipcMain.handle('meta:live', async (_, id) => {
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
});

// g: { id, path, emulator?: { path, args }, compat?: 'native' | 'wine' | 'proton:<dir>' }
ipcMain.handle('game:launch', async (e, g) => {
  const { id, path: p, emulator, compat } = g || {};
  if (typeof p !== 'string' || !p) return { error: 'No path set' };
  if (process.platform === 'win32' && /^shell:AppsFolder\\/i.test(p)) {
    spawn('explorer.exe', [p], { detached: true, stdio: 'ignore' }).unref();
    return { tracked: false };
  }
  if (!emulator && isUri(p)) return shell.openExternal(p).then(() => ({ tracked: false }), err => ({ error: err.message }));
  if (emulator && (typeof emulator.path !== 'string' || !emulator.path)) return { error: 'Emulator path not set' };
  const cmd = emulator ? emulator.path : p;
  const args = emulator ? splitArgs(emulator.args || '"{rom}"', { rom: p }) : [];
  const run = await withCompat(cmd, args, compat, path.join(app.getPath('userData'), 'prefixes', String(id).replace(/[^\w-]/g, '')));
  if (run.error) return run;
  const start = Date.now();
  return new Promise(resolve => {
    // Detached so closing the launcher never kills the game.
    const child = spawn(run.cmd, run.args, { cwd: path.isAbsolute(cmd) ? path.dirname(cmd) : undefined, env: run.env, detached: true, stdio: 'ignore' });
    child.once('spawn', () => {
      child.unref();
      resolve({ tracked: true });
      child.once('exit', () => { if (!e.sender.isDestroyed()) e.sender.send('game:exited', { id, ms: Date.now() - start }); });
    });
    // A plain file that is not executable (document, .lnk, .desktop...): hand it to the OS.
    child.once('error', async err => {
      if (emulator || run.cmd !== p) return resolve({ error: err.message });
      const openErr = await shell.openPath(p);
      resolve(openErr ? { error: openErr } : { tracked: false });
    });
  });
});

ipcMain.handle('libraries:scan', () => scanAll());
ipcMain.handle('compat:list', () => compatTools());

ipcMain.handle('app:info', () => ({
  version: app.getVersion(), arch: process.arch, platform: process.platform,
  electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node,
  library: storeFile(),
}));
// Only web links leave the app; everything else stays blocked.
ipcMain.on('open:url', (_, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });
ipcMain.on('win:close', e => BrowserWindow.fromWebContents(e.sender)?.close());
ipcMain.on('win:minimize', e => BrowserWindow.fromWebContents(e.sender)?.minimize());
ipcMain.on('win:fullscreen', e => { const w = BrowserWindow.fromWebContents(e.sender); w?.setFullScreen(!w.isFullScreen()); });

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1320, height: 800, minWidth: 1080, minHeight: 600,
    frame: false, backgroundColor: '#0e0f11', show: false, icon: path.join(__dirname, 'assets/icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.once('ready-to-show', () => win.show());
  win.on('enter-full-screen', () => win.webContents.send('win:fullscreen', true));
  win.on('leave-full-screen', () => win.webContents.send('win:fullscreen', false));
  win.loadFile(path.join(__dirname, 'index.html'));
});

app.on('window-all-closed', () => app.quit());
