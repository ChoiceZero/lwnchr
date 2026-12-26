// Xbox plugin for lwnchr (Windows only).
// Finds GDK games (MicrosoftGame.config) and older UWP games with Xbox services (xboxservices.config) among the installed packages.
// shortcut: a UWP game without Xbox services has nothing that marks it as a game, so it isn't found; add it by hand.
/* global lwnchr, LW */

// A name as text, or '' for a reference to the package's resources, which only Windows can look up.
const name = v => { const s = LW.decodeEntities(v).trim(); return /^ms-resource:/i.test(s) ? '' : s; };
const attr = (xml, tag, key) => new RegExp(`<${tag}\\s[^>]*?\\b${key}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(xml || '')?.slice(1).find(v => v != null);
const entry = (title, pfn, app) => ({ name: title, path: `shell:AppsFolder\\${pfn}!${app}`, platform: 'xbox' });

lwnchr.register({
  async scan(ctx) {
    let found;
    // shortcut: lwnchr up to 1.1.1 has no "packages" and looks for the games itself; drop "xbox" once those are gone.
    try { found = JSON.parse(await ctx.windows.query('packages').catch(() => ctx.windows.query('xbox')) || '[]'); } catch { return []; }
    if (!found?.packages) return [].concat(found).filter(g => g?.pfn && g.app).map(g => entry(g.name, g.pfn, g.app));
    const games = await Promise.all([].concat(found.packages).map(async p => {
      const config = ctx.join(p.dir, 'MicrosoftGame.config'), gdk = await ctx.fs.exists(config);
      if (!gdk && !await ctx.fs.exists(ctx.join(p.dir, 'xboxservices.config'))) return null;
      const manifest = await ctx.fs.read(ctx.join(p.dir, 'AppxManifest.xml')), app = attr(manifest, 'Application', 'Id');
      if (!app) return null;
      // The Start menu has the names that a manifest keeps in the package's resources.
      const title = (gdk && name(attr(await ctx.fs.read(config), 'ShellVisuals', 'DefaultDisplayName'))) || found.start?.[`${p.pfn}!${app}`]
        || name(/<DisplayName>([^<]*)</.exec(manifest)?.[1]) || p.name;
      return entry(title, p.pfn, app);
    }));
    return games.filter(Boolean);
  },
});
