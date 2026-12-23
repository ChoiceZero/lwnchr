// Gear and other giveaways plugin for lwnchr: the official giveaway pages of hardware brands, and free in-game loot.
// The terms of ASUS, Razer, Alienware Arena, Corsair and others forbid programs from reading their sites, and MSI, Acer and
// Lenovo's community refuse them. So PAGES and DRAWS are written by hand from the official pages, and nothing is requested
// from a brand. To add a draw, read its page, add it to DRAWS with its dates and raise the plugin's version.
/* global lwnchr */

const TEXT = {
  en: {
    per: 'Each draw has its own countries, age and rules.', legion: 'Legion Gaming Community draws, each for one region.', alien: 'Depends on the draw: from 13 or 16 years, in some countries only.', adult: '18 or older. Each draw has its own countries.',
    corsair: '18 or older, with a list of excluded countries.', steelseries: 'Needs the SteelSeries GG app and an account.', msi: 'Members of the MSI Reward Program. Age and country limits: see its page.',
    lenovoJan: 'United Kingdom and the European Union. No purchase necessary.', lenovoJanD: 'One Legion Go Gen 2 handheld. The winner is drawn around 12 February 2027.', msiD: 'Prizes from MSI\'s Christmas campaign. The draw is on 15 January 2027.',
    acer: 'Predator and Acer draws and offers, announced in the Acer community.', prizes: 'Prize draw', account: 'Needs an account: {0}.', check: 'Country and age limits: see its page.', note: 'The list of brands comes with this plugin. Draws announced after this version are on the official pages.',
  },
  es: {
    per: 'Cada sorteo tiene sus países, edad y normas.', legion: 'Sorteos de la Legion Gaming Community, cada uno para una región.', alien: 'Depende del sorteo: desde 13 o 16 años y solo en algunos países.', adult: 'Mayores de 18 años. Cada sorteo tiene sus países.',
    corsair: 'Mayores de 18 años, con una lista de países excluidos.', steelseries: 'Necesita la app SteelSeries GG y una cuenta.', msi: 'Miembros del MSI Reward Program. Límites de edad y país: mira su página.',
    lenovoJan: 'Reino Unido y Unión Europea. Sin compra obligatoria.', lenovoJanD: 'Una consola portátil Legion Go Gen 2. El ganador se sortea hacia el 12 de febrero de 2027.', msiD: 'Premios de la campaña de Navidad de MSI. El sorteo es el 15 de enero de 2027.',
    acer: 'Sorteos y ofertas de Predator y Acer, que se anuncian en la comunidad de Acer.', prizes: 'Sorteo', account: 'Necesita una cuenta: {0}.', check: 'Límites de país y edad: mira su página.', note: 'La lista de marcas viene con este plugin. Los sorteos anunciados después de esta versión están en las páginas oficiales.',
  },
};
// Draws with known dates, from their official pages. lwnchr hides them once they end.
const DRAWS = [
  { id: 'msi-christmas-2026', shop: 'MSI', title: 'MSI Christmas 2026', url: 'https://us.msi.com/Landing/2026-merry-christmas', start: Date.UTC(2026, 11, 7, 12), end: Date.UTC(2027, 0, 8, 12), approx: true, who: 'msi', text: 'msiD' },
  { id: 'lenovo-2027-01', shop: 'Lenovo Legion', title: 'Legion Go Gen 2 giveaway (EU and UK)', url: 'https://gaming.lenovo.com/giveaways/post/eu-uk-january-2027-giveaway---legion-go-gen-2-2pd6k9bfPpbnYVL', start: Date.UTC(2027, 0, 5, 15), end: Date.UTC(2027, 1, 5, 23, 59), who: 'lenovoJan', text: 'lenovoJanD' },
];
const PAGES = [
  ['asus', 'ASUS ROG', 'ROG giveaways', 'https://rog.asus.com/articles/giveaways/', 'per'],
  ['acer', 'Acer Predator', 'Acer community', 'https://community.acer.com/en/', 'per', 'acer'],
  ['razer', 'Razer', 'Razer community giveaways', 'https://www.razer.com/community/giveaways', 'adult'],
  ['msi', 'MSI', 'MSI Reward Program', 'https://rewards.msi.com/', 'msi'],
  ['lenovo', 'Lenovo Legion', 'Legion Gaming Community giveaways', 'https://gaming.lenovo.com/giveaways', 'legion'],
  ['alienware', 'Alienware Arena', 'Alienware Arena sweepstakes', 'https://www.alienwarearena.com/ucf/Sweepstakes', 'alien'],
  ['corsair', 'Corsair', 'Corsair sweepstakes and their rules', 'https://www.corsair.com/us/en/s/sweepstakesterms', 'corsair'],
  ['steelseries', 'SteelSeries', 'SteelSeries game giveaways', 'https://steelseries.com/games-giveaway', 'steelseries'],
];

const ACCOUNTS = { Steam: 'Steam', 'Epic Games Store': 'Epic Games', GOG: 'GOG', Ubisoft: 'Ubisoft', 'Battle.net': 'Battle.net', 'Playstation 5': 'PlayStation', 'Playstation 4': 'PlayStation', 'Xbox Series X|S': 'Xbox', 'Xbox One': 'Xbox', 'Nintendo Switch': 'Nintendo' };
// Its times have no zone. Read as local ones, the day shown is the day it lists.
const when = s => Date.parse(String(s).replace(' ', 'T')) || undefined;
// GamerPower's API is free to use with a link back: gamerpower.com/api-read
async function loot(ctx, w) {
  const r = await ctx.fetch('https://www.gamerpower.com/api/giveaways?type=loot');
  if (r.status === 201) return []; // no giveaways now
  if (r.status !== 200) throw new Error(`GamerPower: HTTP ${r.status}`);
  return JSON.parse(r.text).map(g => {
    const accounts = [...new Set(String(g.platforms).split(', ').map(p => ACCOUNTS[p]).filter(Boolean))], base = Math.round(+String(g.worth).replace(/[^\d.]/g, '') * 100);
    return {
      id: `gp:${g.id}`, title: g.title.replace(/\s*(?:\([^)]*\))?\s*(?:(?:Steam|DLC|Key|Code) )*Giveaway$/i, ''), shop: accounts.length === 1 ? accounts[0] : 'GamerPower', kind: g.type, image: g.image, url: g.gamerpower_url, description: g.description, platforms: g.platforms,
      start: when(g.published_date), end: when(g.end_date), approx: true, price: { cents: 0, base: base || undefined, discount: base ? 100 : undefined, currency: 'USD' },
      eligibility: `${accounts.length ? `${w.account.replace('{0}', accounts.join(', '))} ` : ''}${w.check}`,
    };
  }).sort((a, b) => (a.end || Infinity) - (b.end || Infinity) || b.start - a.start);
}

lwnchr.register({
  async offers(ctx) {
    const w = TEXT[ctx.lang] || TEXT.en;
    // The brands' pages show even while GamerPower doesn't answer.
    const items = ctx.config.loot ? await loot(ctx, w).catch(() => null) : [];
    return {
      items: [...DRAWS.map(d => ({ ...d, kind: w.prizes, eligibility: w[d.who], description: w[d.text] })), ...(items || []),
        ...PAGES.map(([id, shop, title, url, who, text]) => ({ id, shop, title, url, page: true, eligibility: w[who], description: w[text] }))],
      credit: items?.length ? [{ label: 'GamerPower.com', url: 'https://www.gamerpower.com' }] : [], note: w.note,
    };
  },
});
