const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('./src/lib');

test('detectPlatform', () => {
  assert.equal(L.detectPlatform('steam://rungameid/730'), 'steam');
  assert.equal(L.detectPlatform('com.epicgames.launcher://apps/Fortnite?action=launch'), 'epic');
  assert.equal(L.detectPlatform('https://example.com'), 'link');
  assert.equal(L.detectPlatform('C:\\Games\\mc.exe'), 'local');
  assert.equal(L.detectPlatform('/usr/bin/blender'), 'local');
  assert.equal(L.detectPlatform(''), '');
  assert.equal(L.detectPlatform('heroic://launch/legendary/Fortnite'), 'epic');
  assert.equal(L.detectPlatform('heroic://launch?appName=1207658924&runner=gog'), 'gog');
  assert.equal(L.detectPlatform('shell:AppsFolder\\Microsoft.Halo_8wekyb3d8bbwe!Game'), 'xbox');
});

test('platformOf prefers emulator, then recorded platform', () => {
  assert.equal(L.platformOf({ emulator: 'x', path: '/roms/a.iso' }), 'emulator');
  assert.equal(L.platformOf({ platform: 'gog', path: 'C:\\GOG\\w3.exe' }), 'gog');
  assert.equal(L.platformOf({ path: 'steam://rungameid/1' }), 'steam');
});

test('storeUrl', () => {
  assert.equal(L.storeUrl({ name: 'CS2', path: 'steam://rungameid/730' }), 'https://store.steampowered.com/app/730/');
  assert.equal(L.storeUrl({ name: 'Hades II', platform: 'epic', path: 'heroic://launch/legendary/x' }), 'https://store.epicgames.com/browse?q=Hades%20II');
  assert.equal(L.storeUrl({ name: 'Witcher 3', platform: 'gog', path: 'C:\\g.exe' }), 'https://www.gog.com/en/games?query=Witcher%203');
  assert.equal(L.storeUrl({ name: 'Halo', path: 'shell:AppsFolder\\X!App' }), 'https://apps.microsoft.com/search?query=Halo');
  assert.equal(L.storeUrl({ name: 'Minecraft', path: '/usr/bin/mc' }), null);
  assert.equal(L.storeUrl({ name: 'Portal', path: '/games/portal', steamAppId: '400' }), 'https://store.steampowered.com/app/400/');
});

test('matches folds case and accents, needs every word', () => {
  assert.ok(L.matches({ name: 'Pokémon Emerald' }, 'pokemon'));
  assert.ok(L.matches({ name: 'Counter-Strike 2' }, 'strike count'));
  assert.ok(!L.matches({ name: 'Minecraft' }, 'craft mine x'));
  assert.ok(L.matches({ name: 'Anything' }, '  '));
});

test('sortGames', () => {
  const g = [{ name: 'b', stats: { last: 1, playMs: 9 } }, { name: 'Á', stats: { last: 5 } }, { name: 'c' }];
  assert.deepEqual(L.sortGames(g, 'name').map(x => x.name), ['Á', 'b', 'c']);
  assert.deepEqual(L.sortGames(g, 'recent').map(x => x.name), ['Á', 'b', 'c']);
  assert.deepEqual(L.sortGames(g, 'played').map(x => x.name), ['b', 'Á', 'c']);
  assert.equal(L.sortGames(g, 'default'), g);
});

test('parseTags', () => {
  assert.deepEqual(L.parseTags(' Co-op, favorites ,co-op,, '), ['Co-op', 'favorites']);
  assert.deepEqual(L.parseTags(''), []);
});

test('groupGames', () => {
  const a = { name: 'A', tags: ['RPG', 'Co-op'], path: 'steam://rungameid/1' };
  const b = { name: 'B', tags: [], path: '/bin/b' };
  const c = { name: 'C', tags: ['co-op'], platform: 'gog' };
  assert.deepEqual(L.groupGames([a, b], 'none'), [{ key: null, games: [a, b] }]);
  assert.deepEqual(L.groupGames([a, b, c], 'tag').map(g => [g.key, g.games.map(x => x.name).join('')]), [['Co-op', 'A'], ['co-op', 'C'], ['RPG', 'A'], ['', 'B']]);
  assert.deepEqual(L.groupGames([a, b, c], 'platform').map(g => g.key), ['gog', 'local', 'steam']);
});

test('markdown renders the changelog subset and escapes HTML', () => {
  assert.equal(L.markdown('## 1.0.0\n\n- **New** `x` [site](https://a.b/c)\n- <script>\n\nText'),
    '<h3>1.0.0</h3><ul><li><b>New</b> <code>x</code> <a href="https://a.b/c">site</a></li><li>&#60;script&#62;</li></ul><p>Text</p>');
  assert.equal(L.markdown('[bad](javascript:alert(1))'), '<p>[bad](javascript:alert(1))</p>');
});

test('parseVdf reads library folders and app manifests', () => {
  const lf = L.parseVdf('"libraryfolders"\n{\n\t"0"\n\t{\n\t\t"path"\t\t"C:\\\\Program Files (x86)\\\\Steam"\n\t\t"apps" { "730" "123" }\n\t}\n\t"1" { "path" "/mnt/games/SteamLibrary" }\n}');
  assert.equal(lf.libraryfolders['0'].path, 'C:\\Program Files (x86)\\Steam');
  assert.equal(lf.libraryfolders['1'].path, '/mnt/games/SteamLibrary');
  const am = L.parseVdf('"AppState"\n{\n\t"appid"\t\t"730"\n\t"name"\t\t"Counter-Strike 2"\n}');
  assert.deepEqual(am.AppState, { appid: '730', name: 'Counter-Strike 2' });
});

test('isSteamTool', () => {
  assert.ok(L.isSteamTool('Proton 9.0'));
  assert.ok(L.isSteamTool('Steam Linux Runtime 3.0 (sniper)'));
  assert.ok(!L.isSteamTool('Portal 2'));
});

test('parseRegQuery', () => {
  const out = '\r\nHKEY_LOCAL_MACHINE\\SOFTWARE\\WOW6432Node\\GOG.com\\Games\\1207664643\r\n    gameName    REG_SZ    The Witcher 3\r\n    exe    REG_SZ    C:\\GOG Games\\Witcher 3\\bin\\witcher3.exe\r\n    dependsOn    REG_SZ    \r\n\r\n';
  const [k] = L.parseRegQuery(out);
  assert.equal(k.gameName, 'The Witcher 3');
  assert.equal(k.exe, 'C:\\GOG Games\\Witcher 3\\bin\\witcher3.exe');
  assert.equal(k.dependsOn, '');
});

test('splitArgs keeps quoted paths whole and fills placeholders', () => {
  assert.deepEqual(L.splitArgs('-b -e "{rom}"', { rom: '/roms/Super Game.iso' }), ['-b', '-e', '/roms/Super Game.iso']);
  assert.deepEqual(L.splitArgs('-L "/cores/snes core.so" {rom}', { rom: 'a.sfc' }), ['-L', '/cores/snes core.so', 'a.sfc']);
  assert.deepEqual(L.splitArgs(''), []);
});

test('steamIdFromPath', () => {
  assert.equal(L.steamIdFromPath('steam://rungameid/553850'), '553850');
  assert.equal(L.steamIdFromPath('/usr/bin/steam'), null);
});

test('pickSteamMatch needs an exact normalized name', () => {
  const items = [{ id: 1, name: 'Minecraft Dungeons' }, { id: 730, name: 'Counter-Strike 2' }];
  assert.equal(L.pickSteamMatch(items, 'Counter Strike 2').id, 730);
  assert.equal(L.pickSteamMatch(items, 'Minecraft'), null);
});

test('decodeEntities', () => {
  assert.equal(L.decodeEntities('Tom &amp; Jerry&#39;s &quot;game&quot; <b>x</b> &#x263A;'), 'Tom & Jerry\'s "game" x ☺');
});

test('infoboxImage', () => {
  assert.equal(L.infoboxImage('{{Infobox video game\n| title = Minecraft\n| image = Minecraft Logo (higher quality).png\n| developer = Mojang'), 'Minecraft Logo (higher quality).png');
  assert.equal(L.infoboxImage('| logo = [[File:FortniteLogo.svg|250px]]'), 'FortniteLogo.svg');
  assert.equal(L.infoboxImage('| image = \n| caption = x'), null);
});

test('fmtDuration', () => {
  assert.equal(L.fmtDuration(0), '0m');
  assert.equal(L.fmtDuration(45 * 6e4), '45m');
  assert.equal(L.fmtDuration(192 * 6e4), '3h 12m');
});

test('appendPrice dedupes same-day points and keeps changes', () => {
  const d = Date.UTC(2026, 0, 1, 12);
  let p = L.appendPrice([], { t: d, cents: 1999, currency: 'USD' });
  p = L.appendPrice(p, { t: d + 1000, cents: 1999, currency: 'USD' });
  assert.equal(p.length, 1);
  p = L.appendPrice(p, { t: d + 2000, cents: 999, currency: 'USD' });
  assert.deepEqual(p.map(x => x.cents), [999]);
  p = L.appendPrice(p, { t: d + 864e5, cents: 999, currency: 'USD' });
  assert.equal(p.length, 2);
});

test('dailyTotals buckets sessions by day', () => {
  const now = new Date(2026, 5, 10, 15).getTime();
  const out = L.dailyTotals([{ t: now - 1000, ms: 60000 }, { t: now - 864e5, ms: 30000 }, { t: now - 30 * 864e5, ms: 1 }], 3, now);
  assert.deepEqual(out.map(o => o.ms), [0, 30000, 60000]);
});

test('parseEnv reads KEY=value lines and skips the rest', () => {
  assert.deepEqual(L.parseEnv('DXVK_HUD=fps\n# comment\n\n PROTON_LOG = 1\nBAD-NAME=x\nWINEDLLOVERRIDES=d3d9=n,b\nEMPTY='),
    { DXVK_HUD: 'fps', WINEDLLOVERRIDES: 'd3d9=n,b', EMPTY: '' });
});

test('fitEncoded keeps the encoded length under the limit', () => {
  const s = 'ñ'.repeat(5000);
  const out = L.fitEncoded(s, 6000);
  assert.ok(encodeURIComponent(out).length <= 6000);
  assert.ok(out.length > 900);
  assert.equal(L.fitEncoded('short', 6000), 'short');
});

test('galleryBase turns GitHub links into raw base URLs', () => {
  assert.equal(L.galleryBase('https://github.com/ChoiceZero/lwnchr-plugins'), 'https://raw.githubusercontent.com/ChoiceZero/lwnchr-plugins/HEAD/');
  assert.equal(L.galleryBase('https://github.com/a/b.git'), 'https://raw.githubusercontent.com/a/b/HEAD/');
  assert.equal(L.galleryBase('https://github.com/a/b/tree/dev/'), 'https://raw.githubusercontent.com/a/b/dev/');
  assert.equal(L.galleryBase('https://raw.githubusercontent.com/a/b/main/gallery.json'), 'https://raw.githubusercontent.com/a/b/main/');
  assert.equal(L.galleryBase('http://github.com/a/b'), null);
  assert.equal(L.galleryBase('https://example.com/gallery.json'), null);
});

test('isNewer compares versions', () => {
  assert.ok(L.isNewer('1.10.0', '1.9.9'));
  assert.ok(!L.isNewer('1.0.0', '1.0.0'));
  assert.ok(L.isNewer('1.0.0', '1.0.0-beta.1'));
  assert.ok(!L.isNewer('1.0.0-beta.2', '1.0.0'));
  assert.ok(L.isNewer('2', '1.9'));
});

test('themeStyle validates values and builds the layout grid', () => {
  const s = L.themeStyle({ colors: { bg: '#fff', 'bad key': '#000', text: 'red;} body{display:none', accent: 'url(https://x)' },
    font: { size: 40 }, layout: { sidebar: 'right', panel: 'bottom', toolbar: 'nope' } });
  assert.deepEqual(s.vars, { '--bg': '#fff', '--font-size': '18px' });
  assert.deepEqual(s.attrs, { sidebar: 'right', panel: 'bottom', toolbar: 'top', density: 'comfortable' });
  assert.deepEqual(s.grid, { areas: '"col side" "panel side"', columns: 'minmax(0, 1fr) var(--side-w)', rows: 'minmax(0, 1fr) var(--panel-h)' });
  assert.equal(L.themeStyle({ layout: { panel: 'left', sidebar: 'hidden' } }).grid.areas, '"panel col"');
  assert.equal(L.themeStyle(null).grid.areas, '"side col panel"');
  assert.equal(L.themeStyle({ css: '.a{background:url("https://t.co/p.gif")} .b{background:url(data:image/png;base64,AA)}' }).css,
    '.a{background:none} .b{background:url(data:image/png;base64,AA)}');
});
