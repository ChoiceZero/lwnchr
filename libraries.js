// Finds installed games from platform launchers, and Wine/Proton tools on Linux. Main process only.
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { execFile } = require('node:child_process');
const { parseVdf, isSteamTool, parseRegQuery } = require('./lib');

const home = os.homedir();
const WIN = process.platform === 'win32';
const read = p => fs.readFile(p, 'utf8').catch(() => null);
const readJSON = async p => { try { return JSON.parse(await read(p)); } catch { return null; } };
const exists = p => fs.access(p).then(() => true, () => false);
const run = (cmd, args) => new Promise(res => execFile(cmd, args, { timeout: 20000, maxBuffer: 16 << 20, windowsHide: true }, (err, out) => res(err ? '' : out)));

async function which(cmd) {
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    const p = path.join(dir, cmd);
    if (await fs.access(p, fs.constants.X_OK).then(() => true, () => false)) return p;
  }
  return null;
}

const steamRoots = async () => {
  const list = WIN
    ? [parseRegQuery(await run('reg', ['query', 'HKCU\\Software\\Valve\\Steam', '/v', 'SteamPath']))[0]?.SteamPath, 'C:\\Program Files (x86)\\Steam']
    : [`${home}/.local/share/Steam`, `${home}/.steam/steam`, `${home}/.var/app/com.valvesoftware.Steam/.local/share/Steam`];
  const out = [];
  for (const p of list) if (p && await exists(p)) out.push(path.normalize(p));
  return out;
};

async function scanSteam() {
  const games = new Map();
  for (const root of await steamRoots()) {
    const lf = parseVdf(await read(path.join(root, 'steamapps', 'libraryfolders.vdf'))).libraryfolders || {};
    for (const lib of new Set([root, ...Object.values(lf).map(l => l.path).filter(Boolean)])) {
      const dir = path.join(lib, 'steamapps');
      for (const f of await fs.readdir(dir).catch(() => [])) {
        if (!/^appmanifest_\d+\.acf$/.test(f)) continue;
        const a = parseVdf(await read(path.join(dir, f))).AppState;
        if (a?.appid && a.name && !isSteamTool(a.name))
          games.set(a.appid, { name: a.name, path: `steam://rungameid/${a.appid}`, steamAppId: a.appid, platform: 'steam' });
      }
    }
  }
  return [...games.values()];
}

// Heroic Games Launcher covers Epic (legendary) and GOG on Linux, and on Windows too.
const heroicRoots = () => WIN
  ? [path.join(process.env.APPDATA || '', 'heroic')]
  : [`${home}/.config/heroic`, `${home}/.var/app/com.heroicgameslauncher.hgl/config/heroic`];

async function scanEpic() {
  const out = [];
  if (WIN) {
    const dir = path.join(process.env.ProgramData || 'C:\\ProgramData', 'Epic', 'EpicGamesLauncher', 'Data', 'Manifests');
    for (const f of await fs.readdir(dir).catch(() => [])) {
      if (!f.endsWith('.item')) continue;
      const m = await readJSON(path.join(dir, f));
      if (!m?.AppName || !(m.AppCategories || []).includes('games')) continue;
      const id = [m.CatalogNamespace, m.CatalogItemId, m.AppName].map(encodeURIComponent).join('%3A');
      out.push({ name: m.DisplayName || m.AppName, path: `com.epicgames.launcher://apps/${id}?action=launch&silent=true`, platform: 'epic' });
    }
  }
  for (const root of heroicRoots()) {
    const installed = await readJSON(path.join(root, 'legendaryConfig', 'legendary', 'installed.json'));
    for (const g of Object.values(installed || {}))
      if (g?.app_name && !g.is_dlc) out.push({ name: g.title || g.app_name, path: `heroic://launch/legendary/${g.app_name}`, platform: 'epic' });
  }
  return out;
}

async function scanGog() {
  const out = [];
  if (WIN) {
    const keys = parseRegQuery(await run('reg', ['query', 'HKLM\\SOFTWARE\\WOW6432Node\\GOG.com\\Games', '/s']));
    for (const k of keys) if (k.gameName && k.exe && !k.dependsOn) out.push({ name: k.gameName, path: k.exe, platform: 'gog' });
  }
  for (const root of heroicRoots()) {
    const installed = (await readJSON(path.join(root, 'gog_store', 'installed.json')))?.installed || [];
    if (!installed.length) continue;
    // Titles live in Heroic's store cache; the file name changed across Heroic versions.
    const lib = (await readJSON(path.join(root, 'store_cache', 'gog_library.json'))) || (await readJSON(path.join(root, 'gog_store', 'library.json')));
    const titles = Object.fromEntries((lib?.games || []).map(g => [g.app_name, g.title]));
    for (const g of installed)
      if (g?.appName && !g.is_dlc) out.push({ name: titles[g.appName] || path.basename(g.install_path || g.appName), path: `heroic://launch/gog/${g.appName}`, platform: 'gog' });
  }
  return out;
}

// shortcut: only finds PC Game Pass / Microsoft Store games that ship a MicrosoftGame.config (GDK titles).
const XBOX_PS = `
Get-AppxPackage | Where-Object { $_.InstallLocation -and (Test-Path (Join-Path $_.InstallLocation 'MicrosoftGame.config')) } | ForEach-Object {
  $cfg = [xml](Get-Content -Raw (Join-Path $_.InstallLocation 'MicrosoftGame.config'))
  $m = Get-AppxPackageManifest $_
  $n = $cfg.Game.ShellVisuals.DefaultDisplayName
  if (-not $n -or $n -like 'ms-resource:*') { $n = $m.Package.Properties.DisplayName }
  if (-not $n -or $n -like 'ms-resource:*') { $n = $_.Name }
  [pscustomobject]@{ name = $n; pfn = $_.PackageFamilyName; app = @($m.Package.Applications.Application)[0].Id }
} | ConvertTo-Json -Compress`;

async function scanXbox() {
  if (!WIN) return null;
  let list;
  try { list = JSON.parse(await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', XBOX_PS]) || '[]'); } catch { return []; }
  return [].concat(list).filter(g => g?.pfn && g.app)
    .map(g => ({ name: g.name, path: `shell:AppsFolder\\${g.pfn}!${g.app}`, platform: 'xbox' }));
}

async function scanAll() {
  const libs = [['steam', scanSteam], ['epic', scanEpic], ['gog', scanGog], ['xbox', scanXbox]];
  return Promise.all(libs.map(async ([id, scan]) => {
    try {
      const games = await scan();
      return games ? { id, games: games.sort((a, b) => a.name.localeCompare(b.name)) } : { id, games: [], unsupported: true };
    } catch (e) {
      return { id, games: [], error: e.message };
    }
  }));
}

// Wine and every Proton build Steam or the user installed (including GE-Proton in compatibilitytools.d).
async function compatTools() {
  if (process.platform !== 'linux') return { tools: [], umu: false };
  const tools = [];
  if (await which('wine')) tools.push({ id: 'wine', label: 'Wine' });
  const dirs = [];
  for (const r of await steamRoots()) dirs.push(path.join(r, 'steamapps', 'common'), path.join(r, 'compatibilitytools.d'));
  dirs.push(`${home}/.steam/root/compatibilitytools.d`, '/usr/share/steam/compatibilitytools.d');
  const seen = new Set();
  for (const d of dirs) {
    for (const name of await fs.readdir(d).catch(() => [])) {
      const dir = path.join(d, name);
      const real = await fs.realpath(dir).catch(() => dir);
      if (seen.has(real) || !await exists(path.join(dir, 'proton'))) continue;
      seen.add(real);
      tools.push({ id: `proton:${dir}`, label: name });
    }
  }
  return { tools, umu: !!await which('umu-run') };
}

// Wrap a command in the chosen compatibility layer. Each shortcut gets its own prefix.
async function withCompat(cmd, args, compat, prefix) {
  if (process.platform !== 'linux' || !compat || compat === 'native') return { cmd, args, env: process.env };
  await fs.mkdir(prefix, { recursive: true });
  if (compat === 'wine') return { cmd: 'wine', args: [cmd, ...args], env: { ...process.env, WINEPREFIX: prefix } };
  const dir = compat.startsWith('proton:') && compat.slice(7);
  if (!dir || !await exists(path.join(dir, 'proton'))) return { error: 'Compatibility tool not found' };
  // umu-run sets up the Steam runtime Proton expects; plain `proton run` is the fallback.
  if (await which('umu-run')) return { cmd: 'umu-run', args: [cmd, ...args], env: { ...process.env, WINEPREFIX: prefix, PROTONPATH: dir, GAMEID: 'umu-default' } };
  const [steam] = await steamRoots();
  return { cmd: path.join(dir, 'proton'), args: ['run', cmd, ...args], env: { ...process.env, STEAM_COMPAT_DATA_PATH: prefix, STEAM_COMPAT_CLIENT_INSTALL_PATH: steam || '' } };
}

module.exports = { scanAll, compatTools, withCompat };
