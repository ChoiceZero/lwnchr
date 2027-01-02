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
  assert.deepEqual(L.splitArgs('--config="/a b.ini" -x'), ['--config=/a b.ini', '-x']);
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

test('norm tells names in other alphabets apart, and keeps the keys of Latin ones', () => {
  assert.deepEqual(['Counter-Strike 2', 'Pokémon™', 'ŒUVRE', null].map(L.norm), ['counterstrike2', 'pokmon', 'uvre', '']);
  const other = ['原神', '崩坏:星穹铁道', 'ドラゴンクエスト 2', 'ファイナルファンタジー 2', 'Ведьмак 3', 'Сталкер 3', 'हिंदी', 'हंद'];
  assert.equal(new Set(other.map(L.norm)).size, other.length);
  assert.equal(L.norm('崩坏:星穹铁道'), L.norm('崩坏 星穹铁道'));
  assert.equal(L.pickSteamMatch([{ id: 1, name: '黑神话:悟空' }], '原神'), null);
});

test('metadata plugins take the game with the same name in any alphabet', async () => {
  for (const [id, config, answer] of [
    ['igdb', { clientId: 'i', clientSecret: 's' }, url => url.includes('twitch') ? { access_token: 't' } : [{ name: 'ゼルダ 2 攻略' }, { name: 'ゼルダ 2' }]],
    ['rawg', { apiKey: 'k' }, url => url.includes('search=') ? { results: [{ id: 1, name: 'ゼルダ 2 攻略' }, { id: 2, name: 'ゼルダ 2' }] } : { name: url.includes('/games/2?') ? 'ゼルダ 2' : 'other' }],
    ['steamgriddb', { apiKey: 'k' }, url => ({ data: url.includes('/search/') ? [{ id: 1, name: 'ゼルダ 2 攻略' }, { id: 2, name: 'ゼルダ 2' }] : [{ url }] })],
  ]) {
    let p;
    new Function('lwnchr', 'LW', require('node:fs').readFileSync(`src/plugins/${id}/main.js`, 'utf8'))({ register: x => { p = x; } }, L);
    const r = await p.details({ game: { name: 'ゼルダ 2' }, config, cache: { get: async () => null, set: async () => {} }, fetchJSON: async url => answer(url) });
    assert.ok(r.name === 'ゼルダ 2' || r.image.includes('/grids/game/2?'), id);
  }
});

test('decodeEntities', () => {
  assert.equal(L.decodeEntities('Tom &amp; Jerry&#39;s &quot;game&quot; <b>x</b> &#x263A;'), 'Tom & Jerry\'s "game" x ☺');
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
  // An older snapshot (a draft's Fetch) never replaces a newer live price.
  assert.deepEqual(L.appendPrice(p, { t: d + 864e5 - 5000, cents: 1500, currency: 'USD' }), p);
  // An unchanged live price still counts as the newest, so an older Fetch (10:00) can't replace it (11:00).
  const h = Date.UTC(2026, 0, 3, 9), live = L.appendPrice(L.appendPrice([], { t: h, cents: 100 }), { t: h + 2 * 36e5, cents: 100 });
  assert.deepEqual(L.appendPrice(live, { t: h + 36e5, cents: 200 }).map(x => x.cents), [100]);
  // An older snapshot from another day keeps its place in the history.
  assert.deepEqual(L.appendPrice(p, { t: d - 864e5, cents: 2500, currency: 'USD' }).map(x => x.cents), [2500, 999, 999]);
  // Days of the same price keep the first and the last one, in each currency.
  let run = [];
  for (const [i, cents] of [999, 999, 999, 999, 499, 999].entries()) for (const currency of ['USD', 'EUR']) run = L.appendPrice(run, { t: d + i * 864e5, cents, currency });
  assert.deepEqual(run.filter(x => x.currency === 'EUR').map(x => [(x.t - d) / 864e5, x.cents]), [[0, 999], [3, 999], [4, 499], [5, 999]]);
});

test('dailyTotals buckets sessions by day', () => {
  const now = new Date(2026, 5, 10, 15).getTime();
  const out = L.dailyTotals([{ t: now - 1000, ms: 60000 }, { t: now - 864e5, ms: 30000 }, { t: now - 30 * 864e5, ms: 1 }], 3, now);
  assert.deepEqual(out.map(o => o.ms), [0, 30000, 60000]);
  // 23:00 to 01:00 counts one hour on each day.
  const late = new Date(2026, 5, 9, 23).getTime();
  assert.deepEqual(L.dailyTotals([{ t: late, ms: 72e5 }], 3, now).map(o => o.ms), [0, 36e5, 36e5]);
  // A huge session only walks the days in the chart.
  const t0 = Date.now();
  assert.deepEqual(L.dailyTotals([{ t: 0, ms: 8.64e14 }], 3, now).map(o => o.ms), [864e5, 864e5, 864e5]);
  assert.ok(Date.now() - t0 < 1000);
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
  for (let n = 20; n < 60; n++) assert.doesNotThrow(() => encodeURIComponent(L.fitEncoded('😀'.repeat(40), n)));
});

test('galleryBase turns GitHub links into raw base URLs', () => {
  assert.equal(L.galleryBase('https://github.com/ChoiceZero/lwnchr-plugins'), 'https://raw.githubusercontent.com/ChoiceZero/lwnchr-plugins/HEAD/');
  assert.equal(L.galleryBase('https://github.com/a/b.git'), 'https://raw.githubusercontent.com/a/b/HEAD/');
  assert.equal(L.galleryBase('https://github.com/a/b/tree/dev/'), 'https://raw.githubusercontent.com/a/b/dev/');
  assert.equal(L.galleryBase('https://raw.githubusercontent.com/a/b/main/gallery.json'), 'https://raw.githubusercontent.com/a/b/main/');
  assert.equal(L.galleryBase('http://github.com/a/b'), null);
  assert.equal(L.galleryBase('https://example.com/gallery.json'), 'https://example.com/');
  assert.equal(L.galleryBase('https://example.com/a?b=1'), null);
  // The link must show where its files come from.
  for (const u of ['https://github.com/a/b/tree/../../../evil/repo/HEAD', 'https://github.com/a/..', 'https://example.com/a/%2E%2e/evil/', 'https://example.com/a/.%2e'])
    assert.equal(L.galleryBase(u), null, u);
});

test('farPath tells a path outside the local network from the paths plugins may read', () => {
  for (const p of ['C:\\Games', '\\\\?\\C:\\Games', 'C:/Games', '\\Games', 'games', '\\\\nas\\games', '//NAS/games', '\\\\?\\UNC\\nas\\games', '\\\\wsl$\\Ubuntu', '\\\\wsl.localhost\\Ubuntu', '\\\\nas.local\\g', '\\\\192.168.1.5\\g', '\\\\10.0.0.2\\g'])
    assert.equal(L.farPath(p), false, p);
  for (const p of ['\\\\example.com\\x', '//example.com/x', '/\\example.com/x', '\\\\?\\UNC\\example.com\\x', '//?/unc/example.com/x', '\\\\.\\UNC\\example.com\\x', '\\??\\UNC\\example.com\\x', '\\\\?\\GLOBALROOT\\x', '\\\\nas@80\\x', '\\\\8.8.8.8\\x', '\\\\134744072\\x', '\\\\0x08080808\\x', '\\\\172.32.0.1\\x', '\\\\\\example.com\\x', '\\\\10.evil.com\\x'])
    assert.equal(L.farPath(p), true, p);
  // A server the user typed in the plugin's settings.
  assert.equal(L.farPath('\\\\Files.example.com\\roms\\a.nes', [true, '//files.example.com/roms']), false);
});

test('isNewer compares versions', () => {
  assert.ok(L.isNewer('1.10.0', '1.9.9'));
  assert.ok(!L.isNewer('1.0.0', '1.0.0'));
  assert.ok(L.isNewer('1.0.0', '1.0.0-beta.1'));
  assert.ok(!L.isNewer('1.0.0-beta.2', '1.0.0'));
  assert.ok(L.isNewer('2', '1.9'));
  assert.ok(L.isNewer('1.0.0-beta.10', '1.0.0-beta.2'));
  assert.ok(L.isNewer('1.0.1-nightly.202612220300', '1.0.1-nightly.202612210300'));
  assert.ok(!L.isNewer('1.0.1-nightly.202612210300', '1.0.1-nightly.202612210300'));
});

test('themeStyle validates values and builds the layout grid', () => {
  const s = L.themeStyle({ colors: { bg: '#fff', 'bad key': '#000', text: 'red;} body{display:none', accent: 'url(https://x)' },
    font: { size: 40 }, layout: { sidebar: 'right', panel: 'bottom', toolbar: 'nope' } });
  assert.deepEqual(s.vars, { '--bg': '#fff', '--font-size': '18px' });
  const r = L.themeStyle({ colors: { a: 'image-set("https://x/y.png" 1x)', b: 'u\\72l(https://x)', c: '-webkit-image-set(x 1x)' }, font: { family: '"Segoe UI", sans-serif' } });
  assert.deepEqual(r.vars, { '--font': '"Segoe UI", sans-serif' });
  assert.deepEqual(s.attrs, { sidebar: 'right', panel: 'bottom', toolbar: 'top', density: 'comfortable' });
  assert.deepEqual(s.grid, { areas: '"list side" "panel side"', columns: 'minmax(0, 1fr) var(--side-w)', rows: 'minmax(0, 1fr) var(--panel-h)' });
  assert.equal(L.themeStyle({ layout: { panel: 'left', sidebar: 'hidden' } }).grid.areas, '"nav nav" "panel list"');
  assert.deepEqual(L.themeStyle(null).grid, { areas: '"side list panel"', columns: 'var(--side-w) minmax(0, 1fr) var(--panel-w)', rows: 'minmax(0, 1fr)' });
  assert.equal(L.themeStyle({ css: '.a{background:url("https://t.co/p.gif")} .b{background:url(data:image/png;base64,AA)}' }).css,
    '.a{background:none} .b{background:url(data:image/png;base64,AA)}');
  assert.equal(L.themeStyle({ css: '@import "https://x/a.css"; .a{background:u\\72l(https://x/p.gif)} .b{background:image-set("//x/p.png" 1x)} .c{content:"Note: hi"}' }).css,
    '  .a{background:u72l(https://x/p.gif)} .b{background:none("//x/p.png" 1x)} .c{content:"Note: hi"}');
  // Text the address could hide behind: an unclosed url() or string, a quote inside it, "url(data:" before it.
  for (const css of ['a{background:url(https://x/1', 'a{background:image-set("https://x/a\'b" 1x)}', 'a{background:image-set("https://x/1', 'a{background:src("https:x/1")}',
    'a{content:"url(data:";background:url(https://x/1)}', '@im@import;port "https:x/a.css";'])
    assert.doesNotMatch(L.themeStyle({ css }).css, /(url|image-set|image|src)\s*\((?!data:)|@import/, css);
});

// Builds binary KeyValues the way Steam writes its appcache/stats files.
function bkv(obj) {
  const out = [];
  const s = v => out.push(...Buffer.from(String(v)), 0);
  const walk = o => {
    for (const [k, v] of Object.entries(o)) {
      if (v && typeof v === 'object') { out.push(0); s(k); walk(v); }
      else if (typeof v === 'number') { out.push(2); s(k); const b = Buffer.alloc(4); b.writeInt32LE(v); out.push(...b); }
      else { out.push(1); s(k); s(v); }
    }
    out.push(8);
  };
  walk(obj);
  return new Uint8Array(out);
}

test('parseBinaryVdf reads nested maps, strings and ints', () => {
  assert.deepEqual(L.parseBinaryVdf(bkv({ a: { b: 'x', n: -5 } })), { a: { b: 'x', n: -5 } });
  assert.deepEqual(L.parseBinaryVdf(new Uint8Array([0, 0x61])), {});
});

test('steamAchievements joins the schema with the unlocked bits', () => {
  const schema = L.parseBinaryVdf(bkv({ 10: { stats: {
    1: { bits: {
      0: { name: 'WIN', display: { name: { english: 'Win', french: 'Gagner', token: 'T' }, desc: { english: 'Win once' }, hidden: 0, icon: 'a.jpg', icon_gray: 'b.jpg' } },
      31: { name: 'SECRET', display: { name: { english: 'Secret' }, desc: { english: 'Shh' }, hidden: '1', icon: 'c.jpg' } },
    } },
    2: { type: 1 },
  } } }));
  const user = L.parseBinaryVdf(bkv({ cache: { 1: { data: -2147483648, AchievementTimes: { 31: 1700000000 } } } }));
  const list = L.steamAchievements(schema, user, '10', 'french');
  assert.equal(list.length, 2);
  assert.deepEqual(list[0], { id: 'WIN', name: 'Gagner', description: 'Win once', hidden: false, unlocked: false, unlockedAt: undefined,
    icon: 'https://cdn.akamai.steamstatic.com/steamcommunity/public/images/apps/10/a.jpg' });
  assert.equal(list[1].unlocked, true);
  assert.equal(list[1].hidden, true);
  assert.equal(list[1].unlockedAt, 1700000000000);
  assert.deepEqual(L.steamAchievements(null, null, '10'), []);
});

test('RPCS3 trophies: TROPUSR.DAT and trophy XML', () => {
  // Header (48 bytes), one table header (32 bytes), then two type-6 entries (16-byte header + 0x60 bytes).
  const b = Buffer.alloc(48 + 32 + 2 * (16 + 0x60));
  b.writeUInt32BE(0x818F54AD, 0); b.writeUInt32BE(1, 8);
  b.writeUInt32BE(6, 48); b.writeUInt32BE(0x60, 52); b.writeUInt32BE(2, 60); b.writeBigUInt64BE(80n, 64);
  const tick = BigInt(Date.UTC(2024, 0, 2) + 62135596800000) * 1000n;
  for (const [i, id, state] of [[0, 0, 1], [1, 1, 0]]) {
    const e = 80 + i * (16 + 0x60);
    b.writeUInt32BE(6, e); b.writeUInt32BE(0x60, e + 4); b.writeUInt32BE(id, e + 16); b.writeUInt32BE(state, e + 20);
    if (state) b.writeBigUInt64BE(tick, e + 32);
  }
  assert.deepEqual(L.parseTropusr(new Uint8Array(b)), { 0: { unlocked: true, at: Date.UTC(2024, 0, 2) }, 1: { unlocked: false, at: undefined } });
  assert.equal(L.parseTropusr(new Uint8Array(10)), null);
  // A cut-off table header or entry is a broken file, not "all locked".
  assert.equal(L.parseTropusr(new Uint8Array(b.subarray(0, 60))), null);
  assert.equal(L.parseTropusr(new Uint8Array(b.subarray(0, 48 + 32 + 16 + 0x60 + 20))), null);
  const xml = `<trophyconf><npcommid>NPWR1_00</npcommid><title-name>My &amp; Game</title-name>
    <trophy id="000" hidden="no" ttype="P" pid="-1"><name>All</name><detail>Get all</detail></trophy>
    <trophy id="001" hidden="yes" ttype="B" pid="000"><name>One</name><detail>Get one</detail></trophy></trophyconf>`;
  assert.deepEqual(L.parseTrophyXml(xml), { title: 'My & Game', npcommid: 'NPWR1_00', trophies: [
    { id: 0, name: 'All', description: 'Get all', hidden: false, grade: 'platinum' },
    { id: 1, name: 'One', description: 'Get one', hidden: true, grade: 'bronze' },
  ] });
});

test('mergeAchievements keeps manual changes until the platform agrees', () => {
  const prev = [
    { id: 'a', name: 'A', unlocked: true, manual: true, synced: false },
    { id: 'b', name: 'B', unlocked: false, synced: false },
    { id: 'm', name: 'Mine', unlocked: true, manual: true, added: true },
    { id: 'c', name: 'C', unlocked: false, manual: true, synced: true },
  ];
  const fresh = [{ id: 'a', name: 'A', unlocked: false }, { id: 'b', name: 'B', unlocked: true, unlockedAt: 5 }, { id: 'c', name: 'C', unlocked: false }];
  assert.deepEqual(L.mergeAchievements(prev, fresh), [
    { id: 'a', name: 'A', unlocked: true, unlockedAt: undefined, manual: true, synced: false, syncedAt: undefined },
    { id: 'b', name: 'B', unlocked: true, unlockedAt: 5, synced: true, syncedAt: 5 },
    { id: 'c', name: 'C', unlocked: false, synced: false, syncedAt: undefined },
    { id: 'm', name: 'Mine', unlocked: true, manual: true, added: true },
  ]);
});

test('localeEnv and steamLang map language codes', () => {
  assert.deepEqual(L.localeEnv('pt-BR'), { LANG: 'pt_BR.UTF-8', LC_ALL: 'pt_BR.UTF-8', LANGUAGE: 'pt_BR' });
  assert.deepEqual(L.localeEnv('fr'), { LANG: 'fr_FR.UTF-8', LC_ALL: 'fr_FR.UTF-8', LANGUAGE: 'fr_FR' });
  assert.deepEqual(L.localeEnv(''), {});
  assert.equal(L.steamLang('pt-BR'), 'brazilian');
  assert.equal(L.steamLang('zh-CN'), 'schinese');
  assert.equal(L.steamLang('xx'), 'english');
});

test('safeHtml keeps simple markup and drops the rest', () => {
  assert.equal(L.safeHtml('<p>Hi <b>there</b> <a href="https://x.y/z" onclick="e()">link</a></p>'), '<p>Hi <b>there</b> <a href="https://x.y/z">link</a></p>');
  assert.equal(L.safeHtml('<img src=x onerror=alert(1)><script>x</script><a href="javascript:1">j</a>'),
    '&lt;img src=x onerror=alert(1)&gt;&lt;script&gt;x&lt;/script&gt;<a>j</a>');
  assert.equal(L.safeHtml('<dl class="kv"><dt>A</dt></dl> <a href="#" data-page="bug">b</a> 1 < 2'), '<dl class="kv"><dt>A</dt></dl> <a href="#" data-page="bug">b</a> 1 &lt; 2');
});

test('steamAchievements reads a real Steam cache when one is present', { skip: !require('fs').existsSync(`${process.env.HOME}/.local/share/Steam/appcache/stats/UserGameStatsSchema_553850.bin`) }, () => {
  const fs = require('fs'), dir = `${process.env.HOME}/.local/share/Steam/appcache/stats`;
  const user = fs.readdirSync(dir).find(f => /^UserGameStats_\d+_553850\.bin$/.test(f));
  const list = L.steamAchievements(L.parseBinaryVdf(fs.readFileSync(`${dir}/UserGameStatsSchema_553850.bin`)), user ? L.parseBinaryVdf(fs.readFileSync(`${dir}/${user}`)) : null, '553850');
  assert.ok(list.length > 20);
  // Only parsing: whether anything is unlocked depends on whoever runs the test.
  assert.ok(list.every(a => typeof a.unlocked === 'boolean' && (a.unlockedAt === undefined || a.unlockedAt > 1e12)));
  assert.equal(list[0].name, 'Hell Dive');
});

test('draftFromStore opens an owned Steam game through Steam, and leaves the store and path of others empty', () => {
  const g = L.cleanStoreItem({ name: 'Portal', steamAppId: 400, image: 'https://x/a.jpg' }, 'steam');
  assert.deepEqual([L.draftFromStore(g, true).path, L.draftFromStore(g, true).platform], ['steam://rungameid/400', 'steam']);
  const other = L.draftFromStore(g, false);
  assert.deepEqual([other.name, other.image, other.path, L.platformOf(other)], ['Portal', 'https://x/a.jpg', '', '']);
});

test('launchUri keeps launcher links, not web pages, files or Windows system handlers', () => {
  for (const v of ['heroic://launch/gog/1', 'lutris://rungameid/3', 'com.epicgames.launcher://apps/x?action=launch']) assert.equal(L.launchUri(v), v);
  for (const v of ['https://x.com', 'HTTP://x.com', 'file:///bin/sh', '/bin/sh', 'C:\\a.exe', 'ms-officecmd://x', 'search-ms://x', 'javascript:alert(1)', 'a://b c', 'a://', '', null, 7]) assert.equal(L.launchUri(v), '');
});

test('heroicUri links the games of the stores Heroic runs, and a draft starts there', () => {
  assert.deepEqual(['gog:1207658924', 'epic:Quail', 'amazon:a.b-c'].map(L.heroicUri), ['heroic://launch/gog/1207658924', 'heroic://launch/legendary/Quail', 'heroic://launch/nile/a.b-c']);
  assert.deepEqual(['steam:400', 'gog:1?gui=false', 'gog:a/b', 'gog:', undefined].map(L.heroicUri), [null, null, null, null, null]);
  const g = { ...L.cleanStoreItem({ id: '1207658924', name: 'Game' }, 'gog'), launch: L.heroicUri('gog:1207658924') };
  assert.deepEqual([L.draftFromStore(g, true).path, L.draftFromStore(g, true).platform], [g.launch, 'gog']);
});

test('cleanStoreItem keeps known fields and drops unsafe values', () => {
  const g = L.cleanStoreItem({
    id: 42, name: 'Game', image: 'javascript:alert(1)', hero: 'https://x.test/h.jpg', url: 'http://x.test', steamAppId: '42x',
    description: 7, meta: { developer: 'Dev', metacritic: 88, url: 'https://x.test/g', evil: '<b>' }, price: { cents: 1999, currency: 'usd' },
    players: NaN, badge: 'hot',
  }, 'gog');
  assert.equal(g.key, 'gog:42');
  assert.equal(g.image, '');
  assert.equal(g.hero, 'https://x.test/h.jpg');
  assert.equal(g.url, L.storeUrl({ name: 'Game', platform: 'gog' }) || '');
  assert.equal(g.steamAppId, undefined);
  assert.equal(g.description, '');
  assert.deepEqual(g.meta, { developer: 'Dev', metacritic: 88, url: 'https://x.test/g' });
  assert.deepEqual(g.price, { cents: 1999, base: undefined, discount: undefined, currency: 'USD' });
  assert.equal(g.players, undefined);
  assert.equal(g.badge, undefined);
  assert.equal(L.cleanStoreItem({ name: '' }, 'steam'), null);
  assert.equal(L.cleanStoreItem({ name: 'Portal', steamAppId: 400, service: 'steam' }, 'x').key, 'steam:400');
  assert.equal(L.cleanPrice({ cents: -5 }), null);
});

test('pluginIssues finds access, sandbox, manifest and hook problems', () => {
  const keys = list => list.map(x => `${x.level}:${x.key}${x.args.length ? ':' + x.args.join(',') : ''}`).sort();
  const m = { id: 'x', name: 'X', type: 'metadata', permissions: ['network', 'registry'], hosts: [], provides: ['details', 'live'], minAppVersion: '9.0.0', platforms: ['windows'],
    settings: [{ key: 'a', type: 'text' }, { key: 'a', type: 'text' }, { key: 'b', type: 'select' }] };
  const code = 'lwnchr.register({ async details(ctx) { await fetch("x"); return ctx.fs.read("/"); }, search() {} })';
  assert.deepEqual(keys(L.pluginIssues(m, code, { appVersion: '1.0.0', platform: 'linux', hooks: ['details', 'search', 'scan'] })), [
    'error:missingHook:live', 'error:needsApp:9.0.0', 'error:needsPerm:fs', 'error:noHosts',
    'warning:badSetting:a', 'warning:badSetting:b', 'warning:missingField:author', 'warning:missingField:description',
    'warning:missingField:license', 'warning:missingField:repository', 'warning:missingField:version',
    'warning:otherSystem:windows', 'warning:sandboxApi:fetch()', 'warning:unlistedHook:search', 'warning:unusedPerm:network',
    'warning:unusedPerm:registry', 'warning:wrongHook:scan,metadata',
  ]);
  assert.deepEqual(keys(L.pluginIssues({ type: 'library', permissions: [] }, 'x()')), [
    'error:noRegister', 'warning:missingField:author', 'warning:missingField:description', 'warning:missingField:license',
    'warning:missingField:repository', 'warning:missingField:version']);
  assert.equal(L.pluginIssues({ type: 'library', permissions: [] }, 'lwnchr.register({})', { hooks: [] }).some(x => x.key === 'noHooks'), true);
});

test('matches searches descriptions, genres and collections', () => {
  const g = { name: 'Hades', description: 'A rogue-like dungeon crawler', meta: { genres: 'Action' }, tags: ['Favorites'] };
  assert.equal(L.matches(g, 'dungeon'), true);
  assert.equal(L.matches(g, 'action favorites'), true);
  assert.equal(L.matches(g, 'hades puzzle'), false);
  assert.equal(L.decodeEntities('&#99999999;'), '&#99999999;');
  assert.equal(L.galleryBase('https://example.com/lwnchr/gallery.json'), 'https://example.com/lwnchr/');
  assert.equal(L.galleryBase('http://example.com/'), null);
});

test('detectPlatform knows Heroic Amazon, sideloaded and Lutris links', () => {
  assert.equal(L.detectPlatform('heroic://launch/nile/amzn1'), 'amazon');
  assert.equal(L.detectPlatform('heroic://launch/sideload/abc'), 'heroic');
  assert.equal(L.detectPlatform('heroic://launch/gog/123'), 'gog');
  assert.equal(L.detectPlatform('lutris:rungame/hollow-knight'), 'lutris');
  assert.equal(L.STORE_REGIONS.jp, 'JPY');
});

test('sqliteRows reads a table, overflow pages included', t => {
  let DatabaseSync;
  try { ({ DatabaseSync } = require('node:sqlite')); } catch { return t.skip('node:sqlite is not available'); }
  const fs = require('fs'), os = require('os'), path = require('path');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lw-')), 'pga.db');
  const db = new DatabaseSync(file);
  db.exec("CREATE TABLE games (id INTEGER PRIMARY KEY, name TEXT, slug TEXT, installed INTEGER, playtime REAL, big BLOB, UNIQUE(slug))");
  const add = db.prepare('INSERT INTO games (name, slug, installed, playtime, big) VALUES (?, ?, ?, ?, ?)');
  for (let i = 0; i < 300; i++) add.run(`Game ${i}`, `game-${i}`, i % 2, i / 4, null);
  add.run('Huge', 'huge', 1, -1.5, Buffer.alloc(20000, 7));
  db.exec("ALTER TABLE games ADD COLUMN year INTEGER");
  db.close();
  const rows = L.sqliteRows(fs.readFileSync(file), 'games');
  assert.equal(rows.length, 301);
  assert.deepEqual({ ...rows[5], big: null }, { id: 6, name: 'Game 5', slug: 'game-5', installed: 1, playtime: 1.25, big: null, year: null });
  const huge = rows.find(r => r.slug === 'huge');
  assert.equal(huge.big.length, 20000);
  assert.equal(huge.big[19999], 7);
  assert.equal(huge.playtime, -1.5);
  assert.deepEqual(L.sqliteRows(fs.readFileSync(file), 'nope'), []);
  assert.equal(L.sqliteRows(new Uint8Array(200), 'games'), null);
});

test('appendPrice keeps a separate entry per currency on the same day', () => {
  const day = Date.UTC(2026, 0, 5, 12);
  let list = L.appendPrice([], { t: day, cents: 2999, currency: 'USD' });
  list = L.appendPrice(list, { t: day + 1000, cents: 400000, currency: 'JPY' });
  assert.equal(list.length, 2);
  list = L.appendPrice(list, { t: day + 2000, cents: 390000, currency: 'JPY' });
  assert.deepEqual(list.map(p => p.currency + p.cents), ['USD2999', 'JPY390000']);
});

test('pluginConflicts checks requires, conflicts and overlaps, and blocks what can not run', () => {
  const m = (id, o, extra) => ({ id, manifest: { id, name: id.toUpperCase(), version: '1.0.0', ...o }, enabled: true, ...extra });
  const { issues, blocked } = L.pluginConflicts([
    m('a', { type: 'library', platform: 'steam', requires: ['b', 'c', 'd>=2.0', 'bad id'], conflicts: ['e'] }),
    m('b', { type: 'library' }, { enabled: false }),
    m('d', { type: 'metadata', provides: ['details', 'live'] }),
    m('e', { type: 'library', platform: 'steam' }),
    m('f', { type: 'library', platform: 'steam' }, { hooks: ['owned'] }),
    m('g', { type: 'metadata', provides: ['live', 'search'] }),
    m('h', { type: 'metadata', provides: ['details'], priority: 10 }),
    m('x', { type: 'library', requires: ['nothing'] }, { enabled: false }),
    m('y', { type: 'library', requires: ['a'] }),
    m('p', { type: 'library', conflicts: ['q'] }), m('q', { type: 'library', conflicts: ['p'] }),
  ]);
  const keys = id => (issues[id] || []).map(i => i.key);
  assert.deepEqual(keys('a'), ['needsOn', 'needsPlugin', 'needsVersion', 'badRequire', 'conflicts']);
  assert.deepEqual(keys('e'), ['conflictedBy']);
  assert.deepEqual(keys('y'), ['needsBlocked']);
  assert.deepEqual(issues.d, [{ level: 'warning', key: 'samePriority', args: ['G', 'live', '50'] }]);
  assert.deepEqual([keys('f'), keys('h'), keys('x')], [[], [], []]);
  // a is blocked, so y (which needs it) is too; of two plugins that conflict with each other, the later one runs.
  assert.deepEqual(blocked.sort(), ['a', 'p', 'y']);
  assert.deepEqual([keys('p'), keys('q')], [['conflicts'], ['conflictedBy']]);
  // s conflicts with t, but t can't run (it needs a missing plugin), so s runs.
  const two = L.pluginConflicts([m('s', { type: 'library', conflicts: ['t'] }), m('t', { type: 'library', requires: ['gone'] })]);
  assert.deepEqual([two.blocked, Object.getPrototypeOf(two.issues)], [['t'], null]);
  // c's conflict blocks it, so b (which needs c) can't run, so a (which conflicts with b) runs.
  const chain = L.pluginConflicts([m('a', { conflicts: ['b'] }), m('b', { requires: ['c'] }), m('c', { conflicts: ['d'] }), m('d', {})]);
  assert.deepEqual(chain.blocked.sort(), ['b', 'c']);
  assert.equal(chain.issues.a, undefined);
  // a conflicts with b and b needs a: no stable answer, so both are blocked.
  const cycle = L.pluginConflicts([m('a', { conflicts: ['b'] }), m('b', { requires: ['a'] }), m('c', {})]);
  assert.deepEqual(cycle.blocked.sort(), ['a', 'b']);
  assert.ok(cycle.issues.a.some(i => i.key === 'conflicts' && i.args[0] === 'B'));
  assert.ok(cycle.issues.b.some(i => i.key === 'conflictedBy' && i.args[0] === 'A'));
  // A long chain that doesn't settle within the round limit: a and c (which conflict) never both run.
  const long = L.pluginConflicts([m('a', { conflicts: ['b', 'c'] }), m('b', { requires: ['c', 'g'], conflicts: ['c'] }), m('c', { requires: ['a'], conflicts: ['f'] }),
    m('d', { requires: ['e'], conflicts: ['a'] }), m('e', { conflicts: ['d'] }), m('f', { requires: ['a'], conflicts: ['d'] }), m('g', { conflicts: ['a'] })]);
  assert.ok(long.blocked.includes('a') || long.blocked.includes('c'));
});

test('applyEdits writes only what the editor changed', () => {
  const base = { name: 'A', tags: ['x'], meta: { source: 'S' }, image: 'old' };
  // Meanwhile a scan added a publisher and new artwork; the editor renamed, fetched a developer and kept the image.
  const g = { ...base, meta: { source: 'S', publisher: 'P' }, image: 'new', stats: { playMs: 5 } };
  const d = { ...base, name: 'B', meta: { source: 'S', developer: 'D' } };
  L.applyEdits(g, d, base, ['name', 'tags', 'meta', 'image', 'hero']);
  assert.deepEqual(g, { name: 'B', tags: ['x'], meta: { source: 'S', publisher: 'P', developer: 'D' }, image: 'new', stats: { playMs: 5 } });
});

test('revertEdits undoes a save but keeps what changed meanwhile', () => {
  const keys = ['name', 'image', 'meta'];
  const g = { name: 'A', image: 'i', meta: { source: 'S' } }, before = JSON.parse(JSON.stringify(g));
  Object.assign(g, { name: 'B', meta: { source: 'S', developer: 'D' } });
  const after = JSON.parse(JSON.stringify(g));
  // While the save was pending a merge set new artwork and a publisher.
  g.image = 'new'; g.meta.publisher = 'P';
  assert.deepEqual(L.revertEdits(g, before, after, keys), [['name'], ['meta', 'developer']]);
  assert.deepEqual(g, { name: 'A', image: 'new', meta: { source: 'S', publisher: 'P' } });
});

test('updateKeepsKeys keeps keys only for same-gallery updates with no new hosts', () => {
  const g = 'https://github.com/a/gallery', other = 'https://github.com/b/gallery';
  assert.equal(L.updateKeepsKeys(g, g, ['api.x.com'], ['api.x.com']), true);
  assert.equal(L.updateKeepsKeys(g, other, ['api.x.com'], ['api.x.com']), false); // another publisher
  assert.equal(L.updateKeepsKeys(g, g, ['api.x.com'], ['api.x.com', 'evil.example']), false); // new host
  assert.equal(L.updateKeepsKeys(undefined, g, ['api.x.com'], ['api.x.com']), false); // provenance unknown
});

test('anySignal fires when any signal does', () => {
  const a = new AbortController(), b = new AbortController(), s = L.anySignal([a.signal, b.signal]);
  assert.equal(s.aborted, false);
  b.abort();
  assert.equal(s.aborted, true);
  assert.equal(L.anySignal([AbortSignal.abort()]).aborted, true);
});

test('upgradeManifest converts older plugin.json shapes', () => {
  const { manifest, changes } = L.upgradeManifest({ id: 'x', permissions: 'network', hosts: ['https://api.x.com/v1', 'y.org'], priority: '20' });
  assert.deepEqual([manifest.permissions, manifest.hosts, manifest.priority], [['network'], ['api.x.com', 'y.org'], 20]);
  assert.deepEqual(changes, ['permissions', 'hosts', 'priority']);
  assert.deepEqual(L.upgradeManifest({ id: 'x', permissions: [] }).changes, []);
});

test('backups leave secrets out, read back safely and merge or replace', () => {
  const settings = { lang: 'fr', galleries: ['g1'], plugins: { igdb: { enabled: true, config: { clientId: 'id', secret: 's' } } } };
  const keys = { igdb: ['secret'] };
  const b = L.makeBackup({ games: [{ id: '1', name: 'A', path: '/a' }], settings, files: { plugins: { 'x/main.js': 'code', '../evil': 'no' } }, app: '1.0.0', secretKeys: keys, now: 0 });
  assert.equal(b.settings.plugins.igdb.config.secret, undefined);
  assert.equal(settings.plugins.igdb.config.secret, 's');
  assert.equal(L.makeBackup({ settings, secretKeys: keys, secrets: true }).settings.plugins.igdb.config.secret, 's');
  const r = L.readBackup(JSON.stringify({ ...b, games: [...b.games, { id: 2 }] }));
  assert.deepEqual([r.backup.games.length, Object.keys(r.backup.files.plugins)], [1, ['x/main.js']]);
  assert.deepEqual(L.backupIds(r.backup.files, 'plugins'), ['x']);
  const odd = L.readBackup(JSON.stringify({ ...b, games: [{ id: '3', name: 'C', path: '/c', tags: 'x', sessions: [{ t: 1, ms: 2 }, 'no'], stats: 5, achievements: { list: 'no' } }] })).backup.games[0];
  assert.deepEqual([odd.tags, odd.sessions, odd.stats, odd.achievements.list], [[], [{ t: 1, ms: 2 }], undefined, []]);
  assert.deepEqual([L.readBackup('{').error, L.readBackup('{}').error, L.readBackup(JSON.stringify({ ...b, version: 2 })).error], ['notJson', 'notBackup', 'newer']);
  const cur = { games: [{ id: '9', name: 'B', path: '/b' }, { id: '8', name: 'A2', path: '/a' }], settings: { lang: 'en', galleries: ['g2'], plugins: { igdb: { config: { secret: 'mine' } } } } };
  const merged = L.applyBackup(cur, r.backup, 'merge', keys);
  const twice = L.applyBackup({ games: [], settings: {} }, { ...r.backup, games: [{ id: 'x', name: 'One', path: '/g' }, { id: 'x', name: 'Two', path: '/o' }, { id: 'y', name: 'Three', path: '/g' }] }, 'merge', keys);
  assert.deepEqual(twice.games.map(g => g.name), ['One']);
  assert.deepEqual([merged.added, merged.games.length, merged.settings.lang, merged.settings.galleries], [0, 2, 'en', ['g2', 'g1']]);
  // A game saved without a path is not the same as another one without a path.
  const blank = L.applyBackup({ games: [{ id: '1', name: 'A', path: '' }], settings: {} }, { ...r.backup, games: [{ id: '2', name: 'B', path: '' }, { id: '3', name: 'C', path: '' }] }, 'merge', keys);
  assert.deepEqual(blank.games.map(g => g.name), ['A', 'B', 'C']);
  const replaced = L.applyBackup(cur, r.backup, 'replace', keys);
  assert.deepEqual([replaced.games.length, replaced.settings.lang, replaced.settings.plugins.igdb.config], [1, 'fr', { clientId: 'id', secret: 'mine' }]);
});

test('parseDesktopEntry', () => {
  const f = '# c\n[Desktop Entry]\nType=Application\nName=Files\nName[es]=Archivos\nName[pt_BR]=Arquivos\nExec=nautilus --new-window %U\nIcon=org.gnome.Nautilus\nCategories=GNOME;Utility;Core;\n[Desktop Action new]\nName=New\nExec=other\n';
  assert.deepEqual(L.parseDesktopEntry(f), { name: 'Files', exec: 'nautilus --new-window %U', icon: 'org.gnome.Nautilus', categories: ['GNOME', 'Utility', 'Core'] });
  assert.equal(L.parseDesktopEntry(f, 'es').name, 'Archivos');
  assert.equal(L.parseDesktopEntry(f, 'pt-BR').name, 'Arquivos');
  assert.equal(L.parseDesktopEntry(f, 'es-419').name, 'Archivos');
  assert.equal(L.parseDesktopEntry(f.replace('Name=Files', 'Name=My\\sFiles'), 'fr').name, 'My Files');
  for (const k of ['NoDisplay=true', 'Hidden=true', 'Terminal=true']) assert.equal(L.parseDesktopEntry(f.replace('Type=Application', `Type=Application\n${k}`)), null);
  assert.equal(L.parseDesktopEntry(f.replace('Type=Application', 'Type=Link')), null);
  assert.equal(L.parseDesktopEntry('[Desktop Action x]\nType=Application\nName=A\nExec=a'), null);
  assert.equal(L.parseDesktopEntry(null), null);
});

test('desktopExec', () => {
  assert.deepEqual(L.desktopExec('nautilus --new-window %U'), ['nautilus', '--new-window']);
  assert.deepEqual(L.desktopExec('"/opt/My App/app" --name="x y" %f'), ['/opt/My App/app', '--name=x y']);
  assert.deepEqual(L.desktopExec(String.raw`sh -c 'A=\"b\" firefox %u' %u`), ['sh', '-c', String.raw`A=\"b\" firefox %u`]);
  assert.deepEqual(L.desktopExec(String.raw`my\ app %F`), ['my app']);
  assert.deepEqual(L.desktopExec('sh -c "echo \\"hi\\" \\$HOME" 100%%'), ['sh', '-c', 'echo "hi" $HOME', '100%']);
  assert.deepEqual(L.desktopExec('app --icon=%i ""'), ['app', '--icon=', '']);
  assert.deepEqual(L.desktopExec(''), []);
});

test('appCategory and macCategory', () => {
  assert.equal(L.appCategory(['GTK', 'Video', 'Player']), 'AudioVideo');
  assert.equal(L.appCategory(['Qt', 'Development', 'IDE']), 'Development');
  assert.equal(L.appCategory(['X-Custom']), 'Other');
  assert.equal(L.appCategory(undefined), 'Other');
  assert.equal(L.macCategory('<key>LSApplicationCategoryType</key>\n\t<string>public.app-category.developer-tools</string>'), 'Development');
  assert.equal(L.macCategory('<key>LSApplicationCategoryType</key><string>public.app-category.puzzle-games</string>'), 'Game');
  assert.equal(L.macCategory(null), 'Other');
});

test('groupGames by category', () => {
  const g = L.groupGames([{ name: 'a', category: 'Office' }, { name: 'b' }, { name: 'c', category: 'Graphics' }, { name: 'd', category: 'Office' }], 'category');
  assert.deepEqual(g.map(x => [x.key, x.games.map(y => y.name)]), [['Graphics', ['c']], ['Office', ['a', 'd']], ['', ['b']]]);
});

test('iniValue', () => {
  const kde = '[General]\nTheme=x\n[Icons]\nTheme[$e]=Papirus-Dark\n';
  assert.equal(L.iniValue(kde, 'Icons', 'Theme'), 'Papirus-Dark');
  assert.equal(L.iniValue(kde, 'General', 'Theme'), 'x');
  assert.equal(L.iniValue('[Settings]\ngtk-icon-theme-name = "Tela"\n', 'Settings', 'gtk-icon-theme-name'), 'Tela');
  assert.equal(L.iniValue(kde, 'Icons', 'Other'), '');
  assert.equal(L.iniValue(null, 'Icons', 'Theme'), '');
});

test('parseIconTheme', () => {
  const t = L.parseIconTheme(`[Icon Theme]
Name=Pack
Inherits=breeze, hicolor
Directories=16x16/apps,48x48/apps,128x128/apps,scalable/apps,symbolic/apps,48x48/places,256x256/legacy
ScaledDirectories=48x48@2x/apps

[16x16/apps]
Size=16
Context=Applications
Type=Fixed
[48x48/apps]
Size=48
Context=Applications
[48x48@2x/apps]
Size=48
Scale=2
Context=Applications
[128x128/apps]
Size=128
Context=Applications
[scalable/apps]
Size=48
Type=Scalable
Context=Applications
[symbolic/apps]
Size=16
Type=Scalable
Context=Applications
[48x48/places]
Size=48
Context=Places
[256x256/legacy]
Size=256
`);
  assert.deepEqual(t.inherits, ['breeze', 'hicolor']);
  assert.deepEqual(t.dirs.map(d => d.path), ['scalable/apps', '48x48/apps', '48x48@2x/apps', '128x128/apps', '256x256/legacy', '16x16/apps']);
  assert.deepEqual(L.parseIconTheme(''), { inherits: [], dirs: [] });
});

test('parseInstallLink reads lwnchr://install links and refuses the rest', () => {
  assert.deepEqual(L.parseInstallLink('lwnchr://install?kind=theme&id=moss'), { kind: 'theme', id: 'moss', gallery: '' });
  assert.deepEqual(L.parseInstallLink('LWNCHR://install/?id=pt-BR&kind=lang&gallery=https%3A%2F%2Fgithub.com%2Fa%2Fb#x'), { kind: 'lang', id: 'pt-BR', gallery: 'https://github.com/a/b' });
  for (const bad of [null, '', 'https://x/install?kind=theme&id=a', 'lwnchr://run?kind=theme&id=a', 'lwnchr://install?kind=file&id=a', 'lwnchr://install?kind=plugin&id=../a', 'lwnchr://install?kind=plugin']) assert.equal(L.parseInstallLink(bad), null);
});

test('favorites: the user\'s choice wins, otherwise the platform\'s mark counts', () => {
  const games = [{ name: 'a', path: 'steam://run/10' }, { name: 'b', path: '/b' }, { name: 'c', path: '/c', platFavorite: true }];
  const found = [{ path: 'steam://rungameid/10', favorite: true }, { path: '/b', favorite: false }];
  assert.equal(L.syncFavorites(games, found), true);
  assert.deepEqual(games.map(L.isFavorite), [true, false, true]); // c was in no scan and keeps its mark
  assert.equal(L.syncFavorites(games, found), false);
  // Unstarring here outlives a rescan; starring again goes back to following the platform.
  L.toggleFavorite(games[0]); L.syncFavorites(games, found);
  assert.deepEqual([games[0].favorite, L.isFavorite(games[0])], [false, false]);
  L.toggleFavorite(games[0]);
  assert.equal('favorite' in games[0], false);
  L.syncFavorites(games, [{ path: 'steam://rungameid/10' }]);
  assert.equal(L.isFavorite(games[0]), false);
});

test('nearest moves along the row and to the closest tile of the next row', () => {
  const r = (x, y, w = 100, h = 50) => ({ left: x, top: y, right: x + w, bottom: y + h });
  const tiles = [r(0, 0), r(110, 0), r(220, 0), r(0, 60), r(110, 60), r(0, 200)];
  assert.equal(L.nearest(tiles[1], tiles, 'right'), 2);
  assert.equal(L.nearest(tiles[1], tiles, 'left'), 0);
  assert.equal(L.nearest(tiles[2], tiles, 'right'), -1);
  assert.equal(L.nearest(tiles[1], tiles, 'down'), 4);
  assert.equal(L.nearest(tiles[2], tiles, 'down'), 4);
  assert.equal(L.nearest(tiles[4], tiles, 'down'), 5);
  assert.equal(L.nearest(tiles[5], tiles, 'up'), 3);
  assert.equal(L.nearest(tiles[0], tiles, 'up'), -1);
});

test('padPress fires buttons once and repeats held directions', () => {
  const pad = (down, axes = [0, 0]) => ({ buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: down.includes(i) })), axes });
  let r = L.padPress({}, pad([0, 15]), 0);
  assert.deepEqual(r.press, ['ok', 'right']);
  r = L.padPress(r.held, pad([0, 15]), 100);
  assert.deepEqual(r.press, []);
  r = L.padPress(r.held, pad([0, 15]), 500);
  assert.deepEqual(r.press, ['right']);
  r = L.padPress(r.held, pad([]), 510);
  assert.deepEqual(L.padPress(r.held, pad([0]), 520).press, ['ok']);
  assert.deepEqual(L.padPress({}, pad([], [.2, -.9]), 0).press, ['up']);
});

test('themeStyle lays out the window for a theme, the navigation the user chose and a closed panel', () => {
  const grid = (areas, o) => L.themeStyle({ layout: { areas } }, o).grid.areas;
  const T = ['nav nav nav', 'panel list side'];
  assert.equal(grid(T), '"panel list side"'); // the sidebar shows, so the bar's row goes
  assert.equal(grid(T, { nav: 'bar' }), '"nav nav" "panel list"');
  assert.equal(grid(T, { nav: 'bar', noPanel: true }), '"nav" "list"');
  assert.deepEqual(L.themeStyle({ layout: { areas: T } }, { nav: 'bar' }).grid, { areas: '"nav nav" "panel list"', columns: 'var(--panel-w) minmax(0, 1fr)', rows: 'auto minmax(0, 1fr)' });
  // An area the layout doesn't place gets the usual one.
  assert.equal(grid(['list panel']), '"side list panel"');
  assert.equal(grid(['list panel'], { nav: 'bar' }), '"nav panel" "list panel"');
  assert.deepEqual([L.themeStyle({ layout: { areas: T } }).attrs.panel, L.themeStyle({ layout: { areas: T } }).attrs.sidebar], ['left', 'right']);
  // The sidebar above the details, and as a row.
  assert.equal(grid(['list side', 'list panel'], { nav: 'bar' }), '"nav panel" "list panel"');
  assert.deepEqual(L.themeStyle({ layout: { areas: ['side side', 'list panel'] } }).grid, { areas: '"side side" "list panel"', columns: 'minmax(0, 1fr) var(--panel-w)', rows: 'auto minmax(0, 1fr)' });
  // Something always takes the space that is left.
  assert.equal(L.themeStyle({ layout: { areas: ['list list', 'side panel'] } }).grid.columns, 'var(--side-w) minmax(0, 1fr)');
  // Layouts CSS would refuse, or that lose the page or the details, are ignored.
  for (const bad of [['list'], ['side panel'], ['list panel', 'list'], ['list panel', 'panel list'], ['list panel evil'], [], 'list panel', [7]]) assert.equal(grid(bad), '"side list panel"');
  assert.equal(L.themeStyle({ layout: { sidebar: 'hidden' } }, { nav: 'sidebar' }).attrs.sidebar, 'left');
  assert.equal(L.themeStyle({ layout: { sidebar: 'right' } }, { nav: 'x' }).attrs.sidebar, 'right');
});

test('themes and plugins change the tabs, and the library always has one', () => {
  const on = ['library', 'apps', 'explore'], names = (...a) => L.navTabs(...a).map(x => x.open + (x.platform || x.list ? `/${x.platform || x.list}` : ''));
  assert.deepEqual(names(on, [], null), on);
  const plugins = [{ id: 'news', before: 'explore', auto: true }, { id: 'deals', auto: false }, { id: 'last', auto: true }];
  assert.deepEqual(names(on, plugins, null), ['library', 'apps', 'plugin:news', 'explore', 'plugin:last']);
  const tabs = L.themeStyle({ layout: { tabs: ['explore', 'stats', { open: 'library', platform: 'steam', label: 'Steam' }, { open: 'library', platform: 'gog' }, { open: 'library', list: 'favs' }, 'plugin:deals', 'plugin:gone', { open: 'https://x' }, 7, null] } }).tabs;
  assert.deepEqual(names(on, plugins, tabs, ['steam']), ['library', 'plugin:news', 'explore', 'library/steam', 'library/favs', 'plugin:deals', 'plugin:last']);
  assert.deepEqual(L.cleanTabs([{ open: 'apps', platform: 'steam', list: 'favs', icon: '"><img', label: 'x'.repeat(90) }]), [{ open: 'apps', label: 'x'.repeat(40), icon: '', platform: '', list: '' }]);
  assert.equal(L.themeStyle({}).tabs, null);
});

test('themeStyle takes any CSS variable and icons as path data only', () => {
  const s = L.themeStyle({ vars: { 'row-h': '72px', x: 'url(https://x)' }, icons: { play: 'M7 4.5v15l12.5-7.5z', star: 'M0 0"/><script>', edit: 'url(x)', gear: 7 } });
  assert.deepEqual([s.vars, s.icons], [{ '--row-h': '72px' }, { play: 'M7 4.5v15l12.5-7.5z' }]);
});

test('themeStyle reads wallpapers and bigScreen, and refuses pictures from the network', () => {
  const g = 'radial-gradient(at 20% 0%, rgba(1, 2, 3, .5), transparent 60%), linear-gradient(#000, #111)';
  const s = L.themeStyle({ wallpaper: { image: g, dim: 500, blur: '8' }, bigScreen: { colors: { bg: '#000', accent: 'url(https://x)' }, tiles: 'square', background: 'nope', tileSize: 9000, wallpaper: { image: 'data:image/png;base64,AA==' } } });
  assert.deepEqual(s.wallpaper, { image: g, vars: { '--wp-dim': '90%', '--wp-blur': '8px', '--glass': '78%' } });
  assert.deepEqual(s.big.vars, { '--bg': '#000', '--big-tile': '600' });
  assert.deepEqual(s.big.attrs, { background: 'game', tiles: 'square' });
  assert.equal(s.big.wallpaper.image, 'url("data:image/png;base64,AA==")');
  for (const image of ['https://x/y.png', 'url(https://x/y.png)', 'linear-gradient(#000, #111), url(https://x)', 'linear-gradient(#000, #111);}', 'data:text/html;base64,AA==', 'data:image/png;base64,AA==") , url("https://x', 7])
    assert.equal(L.themeStyle({ wallpaper: { image } }).wallpaper, null);
  assert.equal(L.themeStyle(null).wallpaper, null);
});

test('bigStyle reads a big screen theme, and the built-in ones pass its checks whole', () => {
  const s = L.bigStyle({ font: { family: 'Georgia, serif' }, css: ['.big-row { gap: 0; }', 7, '.big { background: url(https://x/y.png); }'] });
  assert.equal(s.vars['--font'], 'Georgia, serif');
  assert.equal(s.css, '.big-row { gap: 0; }\n.big { background: none; }');
  assert.equal(L.bigStyle(null).css, '');
  for (const id of JSON.parse(require('node:fs').readFileSync('src/bigthemes/index.json', 'utf8'))) {
    const t = JSON.parse(require('node:fs').readFileSync(`src/bigthemes/${id}.json`, 'utf8')), b = L.bigStyle(t);
    assert.equal(t.id, id);
    assert.equal(b.css, t.css.join('\n'), id);
    for (const k of Object.keys(t.colors)) assert.ok(b.vars[`--${k}`], `${id}: ${k}`);
    assert.equal(!!b.wallpaper, !!t.wallpaper, id);
    assert.equal(!!b.vars['--font'], !!t.font, id);
  }
});

test('library plugins report favorites from Steam and Heroic files', async () => {
  const files = {
    '/h/.local/share/Steam/config/loginusers.vdf': '"users"{"76561197960265729"{"MostRecent" "1"}}',
    '/h/.local/share/Steam/steamapps/appmanifest_10.acf': '"AppState"{"appid" "10" "name" "Ten"}',
    '/h/.local/share/Steam/steamapps/appmanifest_20.acf': '"AppState"{"appid" "20" "name" "Twenty"}',
    '/h/.config/heroic/store/config.json': '{"games":{"favourites":[{"appName":"g1","title":"G"}]}}',
    '/h/.config/heroic/gog_store/installed.json': '{"installed":[{"appName":"g1","install_path":"/x/G One"},{"appName":"g2","install_path":"/x/G Two"}]}',
  };
  const names = () => Object.keys(files);
  const read = async p => files[p] ?? null;
  const ctx = { platform: 'linux', home: '/h', config: {}, join: (...p) => p.join('/'), lines: () => [],
    fs: { read, readJSON: async p => JSON.parse(files[p] ?? 'null'), exists: async p => names().some(f => f.startsWith(p + '/')), realpath: async p => p,
      list: async d => names().filter(f => f.startsWith(d + '/')).map(f => f.slice(d.length + 1).split('/')[0]) } };
  const scan = id => { let p; new Function('lwnchr', 'LW', require('node:fs').readFileSync(`src/plugins/${id}/main.js`, 'utf8'))({ register: x => { p = x; } }, L); return p.scan(ctx); };
  const favs = async id => (await scan(id)).map(g => [g.name, !!g.favorite]);
  const user = '/h/.local/share/Steam/userdata/1';
  files[`${user}/7/remote/sharedconfig.vdf`] = '"UserRoamingConfigStore"{"Software"{"Valve"{"Steam"{"apps"{"20"{"tags"{"0" "favorite"}}}}}}}';
  assert.deepEqual(await favs('steam'), [['Ten', false], ['Twenty', true]]);
  files[`${user}/config/cloudstorage/cloud-storage-namespace-1.json`] = JSON.stringify([['user-collections.favorite', { value: '{"id":"favorite","added":[10],"removed":[]}' }]]);
  assert.deepEqual(await favs('steam'), [['Ten', true], ['Twenty', false]]);
  assert.deepEqual(await favs('gog'), [['G One', true], ['G Two', false]]);
  files['/h/.config/heroic/store/config.json'] = '{"games":{"favourites":{}}}';
  assert.deepEqual(await favs('gog'), [['G One', false], ['G Two', false]]);
});

// Runs a built-in plugin's code with a stand-in ctx.
const plugin = id => { let p; new Function('lwnchr', 'LW', require('node:fs').readFileSync(`src/plugins/${id}/main.js`, 'utf8'))({ register: x => { p = x; } }, L); return p; };

test('the GOG plugin gives the Steam id Heroic saved, never the cover on GOG servers', async () => {
  const files = {
    '/h/.config/heroic/store_cache/gog_library.json': { games: [{ app_name: '1', title: 'One', art_cover: 'https://images.gog.com/1.jpg' }, { app_name: '2', title: 'Two', art_cover: 'https://images.gog.com/2.jpg' }] },
    '/h/.config/heroic/store_cache/gog_api_info.json': { gog_1: { game: { releases: [{ platform_id: 'gog', external_id: '1' }, { platform_id: 'steam', external_id: '400' }] } } },
  };
  const got = await plugin('gog').owned({ platform: 'linux', home: '/h', config: {}, join: (...p) => p.join('/'), lines: () => [], fs: { readJSON: async p => files[p] ?? null } });
  assert.deepEqual(got.map(g => [g.name, g.steamAppId, g.image, g.launch]), [['One', '400', undefined, 'heroic://launch/gog/1'], ['Two', undefined, undefined, 'heroic://launch/gog/2']]);
});

test('the Xbox plugin finds games among the packages, and asks older lwnchr versions the old way', async () => {
  const files = {
    'W\\Gdk\\MicrosoftGame.config': '<Game><ShellVisuals StoreLogo="a.png" DefaultDisplayName="Forza &amp; Co" /></Game>', 'W\\Gdk\\AppxManifest.xml': '<Package><Applications><Application Id="Game" /></Applications></Package>',
    'W\\Res\\MicrosoftGame.config': '<Game><ShellVisuals DefaultDisplayName="ms-resource:Name"/></Game>', 'W\\Res\\AppxManifest.xml': "<DisplayName>ms-resource:Name</DisplayName><Application Executable='a.exe' Id='App'>",
    'W\\Uwp\\xboxservices.config': '{}', 'W\\Uwp\\AppxManifest.xml': '<DisplayName>Old Game</DisplayName><Application Id="App">',
    'W\\Bare\\xboxservices.config': '{}', 'W\\Bare\\AppxManifest.xml': '<DisplayName>ms-resource:x</DisplayName><Application Id="App">',
    'W\\Broken\\MicrosoftGame.config': '', 'W\\Calc\\AppxManifest.xml': '<Application Id="App">',
  };
  const packages = ['Gdk', 'Res', 'Uwp', 'Bare', 'Broken', 'Calc'].map(n => ({ name: `Pkg.${n}`, pfn: `${n}_1`, dir: `W\\${n}` }));
  const ctx = query => ({ windows: { query }, join: (...p) => p.join('\\'), fs: { exists: async p => p in files, read: async p => files[p] ?? null } });
  const scan = async query => (await plugin('xbox').scan(ctx(query))).map(g => [g.name, g.path]);
  assert.deepEqual(await scan(async kind => kind === 'packages' && JSON.stringify({ packages, start: { 'Res_1!App': 'Résumé' } })), [['Forza & Co', 'shell:AppsFolder\\Gdk_1!Game'],
    ['Résumé', 'shell:AppsFolder\\Res_1!App'], ['Old Game', 'shell:AppsFolder\\Uwp_1!App'], ['Pkg.Bare', 'shell:AppsFolder\\Bare_1!App']]);
  assert.deepEqual(await scan(async kind => { if (kind !== 'xbox') throw new Error('Unknown Windows query'); return '{"name":"Halo","pfn":"H_1","app":"Game"}'; }), [['Halo', 'shell:AppsFolder\\H_1!Game']]);
  assert.deepEqual(await scan(async () => ''), []);
});

test('DLC comes only when lwnchr asks for it, marked as such', async () => {
  const lib = { games: [{ app_name: '1', title: 'One' }, { app_name: '2', title: 'One: More', install: { is_dlc: true } }, { app_name: 'gog-redist', title: 'Redist', install: { is_dlc: true } }] };
  const gog = dlc => plugin('gog').owned({ dlc, platform: 'linux', home: '/h', config: {}, join: (...p) => p.join('/'), lines: () => [], fs: { readJSON: async p => p.includes('/.config/') && p.endsWith('gog_library.json') ? lib : null } });
  const store_items = [{ appid: 1, name: 'One', type: 0, success: 1 }, { appid: 2, name: 'One: More', type: 4, success: 1 }, { appid: 3, name: 'Demo', type: 1, success: 1 }];
  const steam = dlc => plugin('steam-store').items({ dlc, steamAppIds: ['1', '2', '3'], fetchJSON: async () => ({ response: { store_items } }) });
  for (const get of [gog, steam]) {
    assert.deepEqual((await get(undefined)).map(g => g.name), ['One']);
    assert.deepEqual((await get(true)).map(g => [g.name, !!L.cleanStoreItem(g, 'steam').dlc]), [['One', false], ['One: More', true]]);
  }
});

test('the Steam wishlist is read for the account on this computer, or the one entered, in ranked order', async () => {
  const asked = [], vdf = '"users" { "76561190000000001" { "MostRecent" "0" } "76561190000000002" { "MostRecent" "1" } }';
  const items = [{ appid: 1, priority: 0, date_added: 5 }, { appid: 2, priority: 2, date_added: 1 }, { appid: 3, priority: 1, date_added: 1 }, { appid: 4, priority: 0, date_added: 9 }];
  const get = (steamId, file = vdf, response = { items }) => plugin('steam-wishlist').wishlist({ platform: 'linux', home: '/h', config: { steamId }, join: (...p) => p.join('/'),
    fs: { read: async p => p === '/h/.steam/steam/config/loginusers.vdf' ? file : null }, fetchJSON: async u => { asked.push(u.split('steamid=')[1]); return { response }; } });
  assert.deepEqual((await get('')).map(g => g.steamAppId), ['3', '2', '4', '1']);
  assert.deepEqual(await get('https://steamcommunity.com/profiles/76561190000000003/', vdf, {}), []); // private or empty
  assert.deepEqual(asked, ['76561190000000002', '76561190000000003']);
  assert.deepEqual(await get('', null), []); // no Steam here: nothing is asked
  await assert.rejects(get('my-name'), /not a SteamID64/);
  assert.equal(asked.length, 2);
});

test('a wishlist joins the games added here with the ones a service lists', () => {
  const g = (id, x) => ({ ...L.cleanStoreItem({ id, name: `Game ${id}`, url: `https://store/${id}`, price: { cents: 500, currency: 'EUR' }, ...x }, 'steam') });
  const epic = g('e', { service: 'epic', url: 'https://deals.example/redirect?id=a', tempUrl: true });
  const mine = L.toggleWish(L.toggleWish([], g(1)), epic);
  assert.deepEqual(mine.map(x => [x.key, 'price' in x, x.url]), [['epic:e', false, 'https://store.epicgames.com/browse?q=Game%20e'], ['steam:1', false, 'https://store/1']]);
  // A copy of the CheapShark plugin from before tempUrl.
  assert.equal(L.toggleWish([], g('c', { service: 'epic', url: 'https://www.cheapshark.com/redirect?dealID=a' }))[0].url, 'https://store.epicgames.com/browse?q=Game%20c');
  const loaded = [{ ...g(1), listed: true }, { ...g(2), listed: true }, g(3)];
  assert.deepEqual(L.wishItems(mine, loaded).map(x => [x.key, x.price?.cents]), [['epic:e', undefined], ['steam:1', 500], ['steam:2', 500]]);
  assert.deepEqual(L.toggleWish(mine, epic).map(x => x.key), ['steam:1']);
});

test('Wikipedia only describes a game with an article of its own name', async () => {
  const titles = ['Control downloadable content', 'Hades', 'Hades (video game)', 'Pokémon Red'];
  const fetchJSON = async u => u.includes('list=search') ? { query: { search: titles.map(title => ({ title })) } } : { extract: decodeURIComponent(u.split('/').pop()) };
  const about = async name => (await plugin('wikipedia').details({ game: { name }, fetchJSON }))?.description;
  assert.deepEqual([await about('Alan Wake 2 Deluxe Upgrade'), await about('HADES™'), await about('Pokemon Red')], [undefined, 'Hades_(video_game)', 'Pokémon_Red']);
});

test('CheapShark lists Epic games with its own links and US dollar prices', async () => {
  const asked = [], deal = { gameID: '7', title: 'Portal', steamAppID: '400', thumb: 'https://x/s.jpg', dealID: 'a%3D', salePrice: '5.00', normalPrice: '10.00' };
  const ctx = { query: 'a&b', fetchJSON: async u => { asked.push(u); return [deal, { ...deal, gameID: '8', steamAppID: null }]; } };
  const [a, b] = (await plugin('cheapshark').search(ctx)).map(g => L.cleanStoreItem(g, 'cheapshark'));
  assert.match(asked[0], /storeID=25&.*title=a%26b$/);
  assert.deepEqual([a.key, a.url, a.tempUrl, a.image, a.steamAppId, b.image], ['epic:cs-7', 'https://www.cheapshark.com/redirect?dealID=a%3D', true, '', '400', 'https://x/s.jpg']);
  assert.deepEqual([a.price.cents, a.price.discount, a.price.currency], [500, 50, 'USD']);
  assert.deepEqual(await plugin('cheapshark').trending({ ...ctx, kind: 'popular' }), []);
});

test('pickUpdate follows the channel and only offers newer versions', () => {
  const url = tag => `https://github.com/ChoiceZero/lwnchr/releases/tag/${tag}`;
  const rel = (tag_name, name, prerelease, more) => ({ tag_name, name, prerelease, draft: false, html_url: url(tag_name), ...more });
  const list = [
    rel('nightly', 'lwnchr 1.2.1-nightly.202612210300', true), rel('v1.3.0', 'draft', false, { draft: true }),
    rel('v1.1.0', 'lwnchr v1.1.0', false), rel('v1.2.0', 'lwnchr v1.2.0', false), rel('v9.0.0', 'x', false, { html_url: 'https://example.com/' }),
  ];
  assert.deepEqual(L.pickUpdate(list, 'stable', '1.0.0'), { version: '1.2.0', url: url('v1.2.0') });
  assert.deepEqual(L.pickUpdate(list, 'nightly', '1.2.0'), { version: '1.2.1-nightly.202612210300', url: url('nightly') });
  assert.equal(L.pickUpdate(list, 'nightly', '1.2.1-nightly.202612210300'), null);
  assert.equal(L.pickUpdate(list, 'stable', '1.2.0'), null);
  assert.equal(L.pickUpdate({ message: 'rate limited' }, 'stable', '1.0.0'), null);
});

test('cleanDb keeps text, https links and the tables lwnchr draws', () => {
  const list = L.cleanDb('charts', { charts: [{ id: 'a', title: 'A' }, { id: 'no title' }], chart: 'a', columns: ['Now', {}], items: [{ id: 7, name: 'Game', image: 'http://x/y.png', cells: [5, null, 'z'] }, { name: 'no id' }, null] });
  assert.deepEqual(list.charts, [{ id: 'a', title: 'A' }]);
  assert.deepEqual(list.columns, ['Now', '']);
  assert.deepEqual(list.items, [{ id: '7', name: 'Game', image: '', adult: false, cells: ['5', '', 'z'] }]);
  const info = L.cleanDb('info', { id: 1, name: 'Game', links: [{ label: 'Store', url: 'https://a.example/' }, { label: 'Bad', url: 'javascript:alert(1)' }], pages: [{ id: 'p', title: 'P', blocks: [
    { type: 'table', columns: ['K', 'V'], rows: [['a', 1], ['', ''], 'junk'] }, { type: 'table', rows: [] }, { type: 'links', items: [{ label: 'x', url: 'file:///etc/passwd' }, { label: 'y', url: 'https://b.example/' }] }, { type: 'links', items: [] }] }] });
  assert.deepEqual(info.links, [{ label: 'Store', url: 'https://a.example/' }]);
  assert.deepEqual(info.pages[0].blocks.map(b => b.rows || b.items), [[['a', '1']], [{ label: 'y', text: '', url: 'https://b.example/' }]]);
  assert.equal(L.cleanDb('summary', { id: '1', blocks: [] }), null);
  for (const hook of ['charts', 'search', 'summary', 'info']) assert.equal(L.cleanDb(hook, null), null);
  assert.equal(L.cleanDb('info', { id: 1 }), null);
  // The app's own window loads the images, so only from the plugin's hosts.
  const pic = url => L.cleanDb('info', { id: 1, name: 'Game', image: url }, ['cdn.example']).image;
  assert.deepEqual(['https://cdn.example/a.jpg', 'https://evil.example/a.jpg', 'https://cdn.example@evil.example/a.jpg', 'https://cdn.example.evil.example/', 'https://CDN.EXAMPLE:443/a.jpg'].map(pic), ['https://cdn.example/a.jpg', '', '', '', 'https://CDN.EXAMPLE:443/a.jpg']);
  assert.equal(L.cleanDb('info', { id: 1, name: 'Game', image: 'https://cdn.example/a.jpg' }, ['CDN.Example']).image, 'https://cdn.example/a.jpg');
  const bars = L.cleanDb('summary', { blocks: [{ type: 'bars', items: [5, '7', 'Infinity', -1, NaN, { toString: 0 }].map(value => ({ label: 'x', value })) }] });
  assert.deepEqual(bars.blocks[0].items.map(i => i.value), [5, 7, 0, 0, 0, 0]);
});

test('cleanStats keeps only the shapes lwnchr draws, as text and numbers', () => {
  const r = L.cleanStats({ pages: [
    { id: 'a', title: 'A', blocks: [{ type: 'bars', title: 1, items: [{ label: 'x', value: '3' }, { label: 'y', value: -2, html: '<b>' }, null] }, { type: 'iframe', items: [{}] }, { type: 'text' }, { type: 'tiles', items: [{ label: 'T', value: 5 }] }] },
    { id: 'no title' }, 'junk',
  ], wrapped: [{ year: 2025, slides: [{ title: 'S', value: 'V' }] }, { year: 2026, title: 'W', slides: [{ title: 'S' }] }, { year: 'x', slides: [{}] }, { year: 2024, slides: [] }] });
  assert.deepEqual(r.pages.map(p => p.blocks.map(b => b.type)), [['bars', 'tiles']]);
  assert.deepEqual(r.pages[0].blocks[0].items.map(i => i.value), [3, 0]);
  assert.equal(r.pages[0].blocks[1].items[0].value, '5');
  assert.deepEqual(r.wrapped.map(w => [w.year, w.title]), [[2026, 'W'], [2025, '2025']]);
  assert.deepEqual(L.cleanStats(null), { pages: [], wrapped: [] });
});

test('steam-data leaves out a page whose data is malformed and keeps the rest', async () => {
  let p;
  new Function('lwnchr', 'LW', require('node:fs').readFileSync('src/plugins/steam-data/main.js', 'utf8'))({ register: x => { p = x; } }, L);
  const fetchJSON = async url => url.includes('GetItems') ? { response: { store_items: [{ success: 1, appid: 10, name: 'Ten' }] } }
    : url.includes('steamcmd') ? { data: { 10: { depots: { 11: null }, config: { installdir: 'Ten' } } } } : {};
  const r = L.cleanDb('info', await p.info({ lang: 'en', region: 'us', id: '10', config: { steamcmd: true }, fetchJSON }));
  const blocks = id => r.pages.find(x => x.id === id).blocks.length;
  assert.equal(r.name, 'Ten');
  assert.equal(blocks('depots'), 0);
  assert.equal(blocks('config'), 1);
});

test('cleanEmulator keeps the known fields as single lines and needs an id and a name', () => {
  assert.deepEqual(L.cleanEmulator({ id: 'x', name: 'X\nemu', path: 7, extra: 1 }), { id: 'x', name: 'X emu', path: '', args: '"{rom}"', needsSetup: false });
  assert.equal(L.cleanEmulator({ id: 'x' }), null);
  assert.equal(L.cleanEmulator(null), null);
});

// The built-in emulators plugin on a made-up computer: paths is every file and folder that exists.
async function emulatorsOn(platform, home, paths) {
  let plugin;
  new Function('lwnchr', require('node:fs').readFileSync('src/plugins/emulators/main.js', 'utf8'))({ register: p => { plugin = p; } });
  const sep = platform === 'windows' ? '\\' : '/', under = p => p + sep;
  const list = await plugin.emulators({ platform, home, join: (...p) => p.join(sep), fs: {
    exists: async p => paths.some(x => x === p || x.startsWith(under(p))),
    list: async p => [...new Set(paths.filter(x => x.startsWith(under(p))).map(x => x.slice(under(p).length).split(sep)[0]))],
  } });
  assert.ok(list.every(L.cleanEmulator));
  assert.equal(new Set(list.map(e => e.id)).size, list.length);
  return id => list.find(e => e.id === id);
}

test('the emulators plugin finds programs, Flatpaks, AppImages and RetroArch cores', async () => {
  const linux = await emulatorsOn('linux', '/home/u', ['/usr/bin/dolphin-emu', '/var/lib/flatpak/app/net.pcsx2.PCSX2', '/home/u/Applications/rpcs3-v0.1.AppImage',
    '/home/u/.local/share/flatpak/app/org.libretro.RetroArch', '/home/u/.var/app/org.libretro.RetroArch/config/retroarch/cores/snes9x_libretro.so']);
  assert.equal(linux('dolphin').path, '/usr/bin/dolphin-emu');
  assert.deepEqual([linux('pcsx2').path, linux('pcsx2').args], ['flatpak', 'run --filesystem=host:ro net.pcsx2.PCSX2 -batch -- "{rom}"']);
  assert.equal(linux('rpcs3').path, '/home/u/Applications/rpcs3-v0.1.AppImage');
  assert.equal(linux('retroarch').needsSetup, true);
  assert.equal(linux('retroarch-snes9x').args, 'run org.libretro.RetroArch -L "/home/u/.var/app/org.libretro.RetroArch/config/retroarch/cores/snes9x_libretro.so" "{rom}"');
  assert.equal(linux('cemu').path, undefined);
  const win = await emulatorsOn('windows', 'C:\\Users\\u', ['C:\\RetroArch-Win64\\retroarch.exe', 'C:\\RetroArch-Win64\\cores\\mgba_libretro.dll', 'C:\\Program Files\\PCSX2\\pcsx2-qt.exe']);
  assert.equal(win('pcsx2').path, 'C:\\Program Files\\PCSX2\\pcsx2-qt.exe');
  assert.equal(win('retroarch-mgba').args, '-L "C:\\RetroArch-Win64\\cores\\mgba_libretro.dll" "{rom}"');
  const mac = await emulatorsOn('macos', '/Users/u', ['/Applications/PPSSPPSDL.app/Contents/MacOS/PPSSPPSDL']);
  assert.equal(mac('ppsspp').path, '/Applications/PPSSPPSDL.app/Contents/MacOS/PPSSPPSDL');
});

test('placeMenu keeps a menu inside the window, above its control when there is more room', () => {
  assert.deepEqual(L.placeMenu(100, 130, 200, 800), { top: 134, height: 200 });
  assert.deepEqual(L.placeMenu(700, 730, 200, 800), { top: 496, height: 200 });
  assert.deepEqual(L.placeMenu(300, 330, 900, 600), { top: 8, height: 288 });
});

test('typeahead finds an option by its start, without accents, and cycles on one letter', () => {
  const l = ['Spain', 'Sweden', 'Türkiye', 'Switzerland'];
  assert.equal(L.typeahead(l, 0, 's'), 1);
  assert.equal(L.typeahead(l, 1, 'ss'), 3);
  assert.equal(L.typeahead(l, 3, 's'), 0);
  assert.equal(L.typeahead(l, 1, 'swi'), 3);
  assert.equal(L.typeahead(l, 0, 'tur'), 2);
  assert.equal(L.typeahead(l, 0, 'x'), -1);
});

test('tagChoices lists the last tags used, then what matches, and offers a new tag', () => {
  const all = ['Audio', 'Dev', 'Music', 'Video', 'Work'];
  assert.deepEqual(L.tagChoices(all, ['Dev'], ['Work', 'Gone', 'Dev', 'Audio'], ' '), { mine: ['Dev'], recent: ['Work', 'Audio', 'Music'], found: [], create: '' });
  assert.deepEqual(L.tagChoices(all, ['Dev'], [], 'IO'), { mine: [], recent: [], found: ['Audio'], create: 'IO' });
  assert.equal(L.tagChoices(all, [], [], 'music').create, '');
  assert.deepEqual(L.tagChoices([], [], undefined, ''), { mine: [], recent: [], found: [], create: '' });
});

test('fmtSpan: the two largest units', () => {
  assert.equal(L.fmtSpan(3 * 864e5 + 4 * 36e5), '3d 4h');
  assert.equal(L.fmtSpan(864e5), '1d');
  assert.equal(L.fmtSpan(4 * 36e5 + 12 * 6e4), '4h 12m');
});

test('offerState: before, during and after', () => {
  const o = { start: 100, end: 200 };
  assert.deepEqual([50, 100, 199, 200].map(t => L.offerState(o, t)), ['soon', 'now', 'now', 'over']);
  assert.equal(L.offerState({}, 50), 'now'); // no dates: it is on
  assert.equal(L.offerState({ page: true, end: 1 }, 50), 'page');
});

test('cleanOffers: keeps known fields, https links and one entry per id', () => {
  const r = L.cleanOffers('offers', {
    note: 'n', credit: [{ label: 'A', url: 'https://a.example' }, { label: 'B', url: 'javascript:alert(1)' }],
    items: [
      { id: 1, title: 'Game', url: 'https://a.example/1', image: 'http://a.example/x.png', start: 5, end: 'soon', mystery: 'yes', price: { cents: 0, base: 999, discount: 100, currency: 'EUR' }, extra: 1 },
      { id: 1, title: 'Again', url: 'https://a.example/1' }, { id: 2, title: 'No link', url: 'file:///etc/passwd' }, null, { id: 3, url: 'https://a.example/3' },
    ],
  });
  assert.equal(r.credit.length, 1);
  assert.equal(r.items.length, 1);
  assert.deepEqual([r.items[0].image, r.items[0].start, r.items[0].end, r.items[0].mystery, r.items[0].price.base, 'extra' in r.items[0]], ['', 5, undefined, false, 999, false]);
  const c = L.cleanOffers('compare', { deals: [{ store: 'S', url: 'https://s.example', price: { cents: 5 } }, { store: 'T', url: 'https://t.example' }], lowest: { price: { cents: 1 }, t: 9 } });
  assert.equal(c.deals.length, 1);
  assert.deepEqual([c.lowest.price.cents, c.lowest.t], [1, 9]);
  assert.equal(L.cleanOffers('compare', {}).lowest, null);
  assert.equal(L.cleanOffers('offers', null), null);
});

test('pluginIssues: a range option needs a minimum below its maximum', () => {
  const m = { type: 'apps', permissions: [], settings: [{ key: 'tileSize', type: 'range', min: 90, max: 280 }] }, bad = x => L.pluginIssues(x, 'lwnchr.register({})').filter(i => i.key === 'badSetting').length;
  assert.equal(bad(m), 0);
  assert.equal(bad({ ...m, settings: [{ key: 'tileSize', type: 'range' }] }), 1);
});

test('launcherLink: only game pages on Epic and Steam, and Epic only where its app runs', () => {
  const epic = 'https://store.epicgames.com/p/some-game-1a2b3c';
  assert.deepEqual(L.launcherLink(epic, 'windows'), { name: 'Epic Games', uri: 'com.epicgames.launcher://store/p/some-game-1a2b3c' });
  assert.equal(L.launcherLink('https://store.epicgames.com/es-ES/p/known/home', 'macos').uri, 'com.epicgames.launcher://store/p/known');
  assert.equal(L.launcherLink(epic, 'linux'), null);
  assert.deepEqual(L.launcherLink('https://store.steampowered.com/app/730/CS2/', 'linux'), { name: 'Steam', uri: 'steam://store/730' });
  for (const u of ['https://store.epicgames.com/free-games', 'https://store.epicgames.com/p/a%22b', 'https://evil.example/https://store.steampowered.com/app/730', 'https://luna.amazon.com/claims', undefined]) assert.equal(L.launcherLink(u, 'windows'), null);
});

test('keyOf: names a key press the same way on every keyboard', () => {
  const on = (key, mods = {}, altGr = false) => L.keyOf({ key, ...mods, getModifierState: k => k === 'AltGraph' && altGr });
  assert.deepEqual([on('n'), on('N'), on('N', { shiftKey: true }), on('k', { ctrlKey: true, altKey: true }), on('F5', { shiftKey: true }), on(' ')], ['N', 'N', 'Shift N', 'Ctrl Alt K', 'Shift F5', 'Space']);
  assert.equal(on('/', { shiftKey: true }), '/'); // Shift+7 on a Spanish keyboard
  assert.equal(on('@', { ctrlKey: true, altKey: true }, true), '@'); // AltGr is Ctrl+Alt on Windows
  assert.deepEqual([on('Shift', { shiftKey: true }), on('Dead'), on(undefined)], ['', '', '']);
});

test('keys: the user\'s choice, else the default, and one action for each key', () => {
  assert.equal(L.keyFor(undefined, 'new'), 'N');
  assert.equal(L.keyFor({ new: 7 }, 'new'), 'N'); // a hand-edited library.json
  const keys = { new: 'Ctrl N', fullscreen: 'G' };
  const rows = L.bindKeys(keys), act = (where, key) => L.keyAction(rows, where, key), taken = (id, key) => L.keyTaken(rows, id, key);
  assert.deepEqual([act('app', 'Ctrl N'), act('app', 'N'), act('app', 'F'), act('big', 'F'), act('big', 'G'), act('app', '')], ['new', undefined, 'fav', 'bigFav', 'fullscreen', undefined]);
  assert.deepEqual([taken('new', 'D'), taken('new', 'Enter'), taken('new', 'N'), taken('new', 'Ctrl N')], ['details', 'fixed', '', '']);
  // Big screen has keys of its own, except fullscreen's.
  assert.deepEqual([taken('new', 'P'), taken('bigPlay', 'G'), taken('fullscreen', 'P')], ['', 'fullscreen', 'bigPlay']);
  assert.deepEqual(['F11', 'Shift F5', 'Ctrl G', 'G', 'Shift G', 'Home'].map(L.keyTypes), [false, false, false, true, true, true]);
  for (const [id, key] of L.KEYS) assert.equal(L.keyTaken(L.bindKeys(), id, key), '', id);
});

test('bindKeys: plugins get only keys that are free, and the user can change or drop them', () => {
  const at = (keys, more) => Object.fromEntries(L.bindKeys(keys, more).slice(L.KEYS.length).map(r => [r.id, r.key]));
  const more = [{ id: 'a:one', first: 'W' }, { id: 'a:two', first: 'n' }, { id: 'a:three' }, { id: 'b:one', first: 'w' }, { id: 'b:two', first: 'Enter' }];
  assert.deepEqual(at(undefined, more), { 'a:one': 'W', 'a:two': '', 'a:three': '', 'b:one': '', 'b:two': '' });
  // A key the user gave to one plugin's action goes before another's own.
  assert.deepEqual(at({ 'b:one': 'W', 'a:three': 'Ctrl J', new: 'K' }, more), { 'a:one': '', 'a:two': 'N', 'a:three': 'Ctrl J', 'b:one': 'W', 'b:two': '' });
  assert.deepEqual(at({ 'a:one': '' }, more), { 'a:one': '', 'a:two': '', 'a:three': '', 'b:one': 'W', 'b:two': '' });
  assert.deepEqual(at({ 'a:one': 'D' }, more.slice(0, 1)), { 'a:one': '' }); // lwnchr's own key wins over a saved one
  assert.deepEqual(['Ctrl+Shift+k', 'shift ctrl K', 'cmd+j', 'F5', 'Space', 'Ctrl', 'Hyper+K', 'constructor+K', 'ctrl+foo', '', null].map(L.parseKey), ['Ctrl Shift K', 'Ctrl Shift K', 'Meta J', 'F5', 'Space', '', '', '', '', '', '']);
});

test('keys of plugins: what their hook returns, and what their check finds', () => {
  assert.deepEqual(L.cleanKey({ text: 'Done', url: 'javascript:alert(1)', tab: 1, more: 2 }), { text: 'Done', url: '', tab: false });
  assert.equal(L.cleanKey('Done'), null);
  const found = (m, hooks) => L.pluginIssues({ permissions: [], ...m }, 'lwnchr.register({})', { hooks }).filter(i => i.key !== 'missingField').map(i => i.key);
  assert.deepEqual(found({ type: 'keys', keys: [{ id: 'a', label: 'A', key: 'W' }] }, ['key']), []);
  assert.deepEqual(found({ type: 'library', keys: [{ id: 'a', label: 'A', key: 'N' }, { id: 'b', label: 'B', key: 'Ctrl+F' }] }, ['scan']), ['keyTaken', 'keyTaken', 'missingHook']);
  assert.deepEqual(found({ type: 'library' }, ['scan', 'key']), ['noKeys']);
});

test('placeCard: beside the part it is about, and inside the window', () => {
  const at = (left, top, width, height) => Object.values(L.placeCard({ left, top, width, height, right: left + width, bottom: top + height }, 360, 200, 1320, 800));
  assert.deepEqual(at(0, 0, 40, 40), [8, 54]); // a toolbar button: below
  assert.deepEqual(at(0, 40, 196, 760), [210, 320]); // the sidebar: to its right
  assert.deepEqual(at(900, 40, 420, 760), [526, 320]); // the details panel: to its left
  assert.deepEqual(at(0, 760, 1320, 40), [480, 546]); // a toolbar at the bottom: above
  assert.deepEqual(at(0, 0, 1320, 800), [480, 300]); // no room beside it: over it
});

test('game-giveaways: Epic\'s next mystery game, GamerPower\'s titles, and one entry per game', async () => {
  let p;
  new Function('lwnchr', 'LW', require('node:fs').readFileSync('src/plugins/game-giveaways/main.js', 'utf8'))({ register: x => { p = x; } }, L);
  const promo = (s, e) => [{ promotionalOffers: [{ startDate: s, endDate: e, discountSetting: { discountPercentage: 0 } }] }];
  const ctx = {
    lang: 'en', region: 'es', config: { epic: true, gamerpower: true, itch: false },
    fetchJSON: async () => ({ data: { Catalog: { searchStore: { elements: [
      { id: 'a', title: 'Known', productSlug: 'known', promotions: { promotionalOffers: promo('2026-12-22T16:00:00Z', '2026-12-23T16:00:00Z'), upcomingPromotionalOffers: [] } },
      { id: 'b', title: 'Mystery Game 8', productSlug: '[]', promotions: { promotionalOffers: [], upcomingPromotionalOffers: promo('2026-12-23T16:00:00Z', '2026-12-24T16:00:00Z') } },
      { id: 'c', title: 'Only on sale', promotions: { promotionalOffers: [{ promotionalOffers: [{ startDate: '2026-12-22T16:00:00Z', endDate: '2026-12-23T16:00:00Z', discountSetting: { discountPercentage: 50 } }] }] } },
    ] } } } }),
    fetch: async () => ({ status: 200, text: JSON.stringify([
      { id: 1, title: 'Known (Epic Games) Giveaway', type: 'Game', platforms: 'PC, Epic Games Store', worth: '$1', published_date: '2026-12-22 11:05:02', end_date: '2026-12-23 23:59:00', gamerpower_url: 'https://g.example/1' },
      { id: 2, title: 'Other (Stove) Steam Key Giveaway', type: 'Game', platforms: 'PC', worth: '$2.99', published_date: '2026-12-22 11:05:02', end_date: 'N/A', gamerpower_url: 'https://g.example/2' },
      { id: 3, title: 'Loot Giveaway', type: 'DLC', platforms: 'PC', worth: 'N/A', published_date: 'x', end_date: 'N/A', gamerpower_url: 'https://g.example/3' },
    ]) }),
  };
  const { items } = L.cleanOffers('offers', await p.offers(ctx));
  assert.deepEqual(items.map(o => [o.title, o.shop, o.mystery, o.approx]), [['Known', 'Epic Games Store', false, false], ['Mystery Game 8', 'Epic Games Store', true, false], ['Other', 'Stove', false, true]]);
  assert.equal(items[1].url, 'https://store.epicgames.com/free-games'); // its own address would be a guess
  assert.equal(L.offerState(items[1], Date.parse('2026-12-23T15:00:00Z')), 'soon');
  assert.deepEqual([items[2].price.base, items[2].end], [299, undefined]);
  // Luna is a link: nothing is requested for it.
  const deny = async () => { throw new Error('requested'); };
  const luna = L.cleanOffers('offers', await p.offers({ ...ctx, config: { luna: true }, fetch: deny, fetchJSON: deny }));
  assert.deepEqual(luna.items.map(o => [o.shop, o.url, L.offerState(o)]), [['Amazon Luna', 'https://luna.amazon.com/claims', 'page']]);
});
