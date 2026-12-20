const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('./lib');

test('detectPlatform', () => {
  assert.equal(L.detectPlatform('steam://rungameid/730'), 'steam');
  assert.equal(L.detectPlatform('com.epicgames.launcher://apps/Fortnite?action=launch'), 'epic');
  assert.equal(L.detectPlatform('https://example.com'), 'link');
  assert.equal(L.detectPlatform('C:\\Games\\mc.exe'), 'local');
  assert.equal(L.detectPlatform('/usr/bin/blender'), 'local');
  assert.equal(L.detectPlatform(''), '');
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
