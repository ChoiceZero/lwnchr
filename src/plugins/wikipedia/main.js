// Wikipedia metadata plugin for lwnchr: a description and an image for any game or app.
/* global lwnchr */

const W = 'https://en.wikipedia.org/w/api.php?format=json&';

const fold = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Higher is a likelier article for the game: its exact name, a "(video game)" title, a snippet about games or software.
const rank = (hit, name) => (fold(hit.title.replace(/\s*\([^)]*\)$/, '')) === fold(name)) * 4
  + /\((\d{4} )?(video game|game|software|application)\)$/i.test(hit.title) * 2 + /video game|software|game/i.test(hit.snippet || '');

lwnchr.register({
  // shortcut: a plain-name search can still hit a non-game article; a provider with game ids (IGDB, SteamGridDB) is the upgrade.
  async details(ctx) {
    const s = await ctx.fetchJSON(`${W}action=query&list=search&srlimit=5&srsearch=${encodeURIComponent(ctx.game.name)}`);
    const hits = (s.query?.search || []).map((h, i) => ({ ...h, r: rank(h, ctx.game.name) * 10 - i })).sort((a, b) => b.r - a.r);
    // The best three, skipping disambiguation pages.
    let title, sum;
    for (const h of hits.slice(0, 3)) {
      const x = await ctx.fetchJSON(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(h.title.replace(/ /g, '_'))}`);
      if (x?.type !== 'disambiguation') { title = h.title; sum = x; break; }
    }
    if (!title) return null;
    const slug = encodeURIComponent(title.replace(/ /g, '_'));
    // The summary API leaves out non-free images, such as covers, which Wikipedia may show and lwnchr may not.
    const img = sum.originalimage?.source || '';
    return { description: sum.extract || '', image: img, hero: img, meta: { source: 'Wikipedia', url: `https://en.wikipedia.org/wiki/${slug}` } };
  },
});
