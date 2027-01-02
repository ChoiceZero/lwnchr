# Changelog

All notable changes to lwnchr. Versions follow [Semantic Versioning](https://semver.org).

## Unreleased

### Added
- **Walkthrough**: lwnchr lights up each part of its window in turn and says what it does, from the sidebar to big screen. Start it at the end of setup, or any time from **Help** or **Settings → General**. The same places link to the documentation online.
- **Settings → Keyboard**: change the keys of the library and of big screen, combinations such as Ctrl+Shift+K included. Help, tooltips and hints show your keys.
- Plugins can add actions with a key: `keys` in `plugin.json` gives each one a label, and the `key` hook runs it. They show in **Settings → Keyboard** under the plugin's name, and never take a key already in use. A plugin that only adds keys has the new type `keys`.
- **Big screen themes**: big screen has themes of its own, separate from the app's, in **Settings → Themes → Big screen**. Twenty-two layouts are included. Eleven are in the style of consoles: **Horizon** (PlayStation 5), **Ribbon** (PlayStation 4), **Crossbar** (PlayStation 3 and PSP), **Bubbles** (PlayStation Vita), **Channels** (Wii), **Duo** (Nintendo DS and 3DS), **Blades**, **Lobby** and **Pivot** (the three dashboards of the Xbox 360), **Mosaic** (Xbox One) and **Panorama** (Xbox Series X and S). In others, each game is a disc (**Discs**), a stripe that expands (**Stripes**), a case on a shelf (**Shelf**) or a cartridge (**Cartridges**). The rest are **Carousel**, **Pocket**, **Slant**, **Marquee**, **Cutout**, **Catalog** and **Terminal**. Duplicate one to make yours. Galleries can list them too, in a tab of their own.
- **Game giveaways** links to Amazon Luna's page, where Prime members claim their games. Amazon doesn't let programs read its site, so lwnchr doesn't list the games. The plugin's settings turn the link off.
- **Open in Epic Games** in the details of an offer on the Epic Games Store, on Windows and macOS. Offers that link to a Steam page get **Open in Steam**.
- Plugins can bring what a new store needs without a new lwnchr: its logo (`icon`) and search page (`storeUrl`) in `plugin.json`, and the link that installs a game in its launcher (`launch`, from the `owned` hook).
- Metadata plugins can show prices and player counts for games that aren't on Steam. The `live` and `prices` hooks get the games of the plugin's `platform`.
- Metadata plugins can mark a link that stops working (`tempUrl`), so the wishlist doesn't keep it.

### Changed
- The tour in setup covers ten subjects instead of six, in more detail.
- A plugin made for a newer lwnchr still runs when it lists a metadata hook or a tab position this version doesn't know. Before, lwnchr refused the whole plugin.
- The **Xbox** plugin now decides which installed packages are games, so an update of the plugin alone can fix it. It asks for file access for that. Other plugins can list the packages too, with `ctx.windows.query('packages')`.
- The sidebar and Settings draw faster with many plugins.
- lwnchr reads files without holding up the window, so it stays responsive while plugins look for games. Binary files, such as Steam's achievement data, load much faster.
- Sorting a big library by name is faster.
- **Not installed**, **Explore** and **Wishlist** draw and search much faster with a big library.
- Plugins on Windows can only open network folders on your local network, or on a server you typed in their settings. They can't read another computer's registry.

### Fixed
- Big screen no longer stops halfway to a game when the library is redrawn while it scrolls.
- The store filter in **Not installed**, **Explore** and **Wishlist** left out Amazon and every store a plugin adds.
- A plugin that reads a slow network folder or a named pipe no longer freezes the window.
- A library file so damaged that it isn't text no longer leaves the window empty: lwnchr keeps it as `library.json.bak`, as it does with other corrupt files. If the library can't be read or set aside, the window says why.
- A power cut while lwnchr saves can no longer leave an empty library, plugin or export.
- Pictures in hidden folders, such as RPCS3's trophy icons in `~/.config`, show on Linux and macOS.
- Games with names in Japanese, Chinese, Cyrillic and other alphabets no longer count as the same game. **Not installed** hid them all once one was in the library, and they could get another game's details or achievements.
- Searching **Explore** shows everything the stores find, so `gta` lists Grand Theft Auto.
- Enter on a link or on **View as table** in the details panel no longer starts the game too.
- A **Fetch** that fails keeps the game's artwork. Saving after it dropped the wide picture.
- **Epic Games Store** lists only free games, not discounted ones, and its links work. **Game giveaways** shows yen and won prices right, and **Lutris** lists a second install of a game.
- Merging a backup adds the games without a path. They were left out when the library already had one without a path.
- A second new language pack no longer gets an id that broke every price and number once it was chosen. Ids like that are refused.
- When a plugin, theme or language pack can't be removed, lwnchr says why.

### Security
- A theme's `css` could still load a picture from the network with unusual CSS. `image-set()`, `image()` and `src()` no longer work there; `url()` with a `data:` URL does.
- Plugins can't reach lwnchr's data folder through another path to it.
- Plugins can't send data over WebRTC, which got around the list of hosts on their card.
- A gallery link with `..` in it is refused, since its files would come from another place than the link shows.

## 1.1.1

### Added
- **Wishlist** tab in the sidebar. It shows the games on your Steam wishlist, from the new **Steam wishlist** plugin, and the ones you add yourself with **Add to wishlist** in the details of a game in **Explore**. Steam lists a wishlist only when the game details of your profile are public.
- Metadata plugins can list a service's wishlist with the new `wishlist` hook.

## 1.1.0

### Added
- **DLC** tab in **Not installed**, with the DLC you own on Steam and the ones Heroic lists.
- A banner like the one for a new lwnchr says when your plugins have updates. **Update** is the first button on those plugins' cards, which come first in Settings → Plugins. The check follows Settings → General → Updates.
- **Add to library** in the details of a game in **Explore** or **Not installed**: it opens a new shortcut with the name, artwork and description filled in. The shortcut editor has a **Store** field, for a game you own on GOG or anywhere else.
- A store you own games in shows in the sidebar even when none of them is installed, such as GOG through Heroic. It opens that store's part of your library, like the others.
- **Install with Heroic** in the details of an Epic, GOG or Amazon game in **Not installed**. **Add to library** also fills in the link that starts the game in Heroic.
- **Legal** section in About, with the full GNU GPL and the license of every open-source library in lwnchr.
- **Bar of tabs instead of the sidebar**, in Settings → Themes: one bar with Library, Apps, Not installed, Explore, Database and what your plugins add, for a simpler window. Platforms and app categories become filters on their pages.
- Themes can change the whole window: place every part of it (`layout.areas`), put the toolbar on any edge, choose, order and add tabs (`layout.tabs`), redraw icons (`icons`) and set any CSS variable (`vars`). The look lwnchr comes with is only its official theme. The new **Console** theme shows it: tall covers, a bar of tabs, details on the left and the toolbar down the left edge.
- Plugins can add tabs: the new `pages` type fills one with its own pages, and `tab` in `plugin.json` gives an `offers` or `database` plugin a tab of its own.
- **Offers**, in the sidebar: a store-like grid of what shops and brands give away or sell for less, with a countdown, how long each offer lasts and who can take part. It comes from three new plugins. **Game giveaways** covers Epic, Steam, GOG, itch.io and more, with Epic's next mystery games. **Gear and other giveaways** links to the official pages of ASUS ROG, Acer, Razer, MSI, Lenovo Legion and others, where their current draws are, and lists free DLC. **Game deals** compares PC prices between shops and links to the PlayStation, Xbox and Nintendo stores, which don't let programs read their prices.
- Plugins can be of the new `offers` type and have `range` settings, shown as a slider.
- Every plugin card has a **Settings** button that opens the plugin's own section. The Apps and Offers pages have one too, which goes to their plugin.
- The size of the tiles in the grid of apps can be changed, in the settings of **Installed apps**.
- **Database** tab, also in the sidebar, from the new **Steam data** plugin. Tabs above it show trending, most-played, top-selling, new, upcoming and discounted games, and you can search by name or app id. Each app has a page with its players, prices by region, DLC, depots, branches, achievements, updates and launch options. The main facts show with each game's description too. The data comes from Steam, the SteamCMD API and SteamSpy, not from SteamDB, which doesn't allow it.
- Plugins can be of the new `database` type, and stats and database plugins can show tables and links.
- **Update check**: a banner at the bottom of the sidebar says when a newer lwnchr is out and links to its download page. Choose stable releases, nightly builds or no checks in Settings → General.
- **Nightly builds** of the newest code, published each night it changed.
- Adding or editing a shortcut, **Scan libraries**, Help and About open in panels that float over the blurred app, like setup. The scan shows its progress, then a grid of the games each service has, where you select the ones to add. The editor can remove the shortcut.
- Emulators are now a plugin, of the new `emulators` type. The built-in one supports 17 emulators, finds the installed ones (Flatpaks, AppImages in `~/Applications` and RetroArch cores included) and fills in their path. Plugins from any repository can add more. **Run with** offers installed emulators directly.
- **Settings → Gallery** lists your plugin repositories with what each one offers, and adds several links at once.
- The details panel can be closed, with its **×**, the toolbar button or D. It stays closed until you open it again.
- **Official plugins** in the sidebar opens the plugins of the default gallery. It replaces **Add program**: use **+**, drop files on the window, or **Add a program manually** in **Scan libraries**.
- The sidebar opens every section, so the bar with Library, Apps, Not installed, Explore and Database no longer shows beside it. **Explore** and **Not installed** come first in the sidebar.
- **All**, **Favorites**, **Collections** and **Hidden** tabs above the list, for all games or the library open in the sidebar. They replace the collections and the Hidden section in the sidebar, the All and Favorites buttons and grouping by collection. Inside one library, games no longer repeat its name.
- **Add to collection** in a game's details puts it in your collections or a new one.
- Covers in the grid show a clearer overlay under the pointer: a dark shade with a larger play button, the playtime, when you last played, and the edit and favorite buttons, all on one line below the game's title.
- Drop-down menus are drawn by lwnchr, so they follow the theme on every system: rounded, with a check on the current choice and headings for groups. Arrow keys, Home, End and typing a name work in them.
- Linux downloads now include an .rpm and a portable .tar.gz.
- **Statistics** tab and a yearly **Wrapped** every 1 December, from the new **Advanced statistics** plugin. It isn't built in: add it from the gallery. It shows playtime by day, game, genre and platform, habits, streaks and new games in your store libraries, and keeps everything on this computer.
- **Data usage policy**: a plugin that reads your library must say what it collects, why, where it is kept, who gets it, for how long and how to delete it. lwnchr installs it only after you accept that, asks again when the policy or the access changes, and can delete what the plugin recorded.
- Plugins can be of the new `stats` type and ask for `library` access (`ctx.library()`).
- **Big screen**: your library in large type for a TV or handheld, from the toolbar or with B. It has shelves of recent games, favorites and collections, a tab for each platform and for apps, and a page for each game. Use a controller, the arrow keys or the mouse.
- **Favorites**: star a game in the list, its details or with F. The Favorites tab above the list works for all games and each platform.
- The Steam, Heroic, Epic, GOG and Lutris plugins star the games you made favorites there (for Epic and GOG, in Heroic). Your own choice in lwnchr wins. Library plugins report them with `favorite` in `scan`.
- **Wallpapers**: show the theme's, your own image or none, and set how dark and blurred it is and how opaque the panels are, in Settings → Themes.
- Themes can bring a wallpaper (`wallpaper`) and style big screen (`bigScreen`). The new **Aurora** theme uses both.
- **Apps** tab, also in the sidebar: the programs installed on this computer (the application menu on Linux, Start menu shortcuts on Windows, .app bundles on macOS). Filter and group them by category, group them by tag, search them, see them as a list or a grid, and start them. The tag button of an app opens a menu that finds a tag or adds a new one, and starts with the ones you used last. The list comes from the new **Installed apps** plugin, a new `apps` plugin type.
- App icons follow your icon theme on Linux, on any desktop (GNOME, KDE, Xfce, Cinnamon, MATE, LXQt or GTK settings), or the theme you name in the plugin's settings. On Windows they are the programs' own icons. An icon pack folder, set in the plugin's settings, replaces icons by app or program name.
- **Not installed** tab: an app-store view of games you own but haven't installed (Steam, plus Epic and GOG through Heroic). It has a trending banner, search, a store filter and a details panel.
- **Explore** tab: trending and most-played games from Steam and Epic, owned or not. Search reaches the whole Steam store and the Epic games CheapShark lists. Epic's best discounts show too, with prices in US dollars.
- Proton profiles: save a Proton or Wine build with switches, a wrapper, game arguments, a shared prefix and variables, then pick it as the default or for one shortcut.
- macOS builds (universal .dmg). Steam, Epic and Heroic libraries are found on macOS, and playtime is tracked for .app bundles.
- Themes: JSON files that set colors, fonts, corners and the layout (sidebar, details panel and toolbar placement, list density). Dark, Light and Studio are included, and nine themes that recolor every panel to one palette: Midnight, Moss, Ember, Plum, Lagoon, Cherry, Pitch, Paper and Lilac. Press Ctrl+Shift+D to go back to Dark.
- Plugins: Steam, Epic, GOG and Xbox scanning are now sandboxed library plugins. The new **Plugins and themes** page lets you turn them on or off, configure, edit and write plugins and themes, and install them from galleries such as [lwnchr-plugins](https://github.com/ChoiceZero/lwnchr-plugins).
- **Achievements and trophies** tab: synced from Steam (the cache on this computer, or the Steam Web API with your key), RetroAchievements, RPCS3 trophies or the Xbox network through OpenXBL. Each source is an achievements plugin. You can also tick achievements or add your own; those carry a **Manually set** label and a warning, and a sync keeps them until the platform agrees.
- Language packs: French, German, Portuguese and Italian are included, and the new **Languages** tab installs, edits and creates packs. Missing strings fall back to English.
- Metadata providers: artwork, details, the Explore charts and search, Steam store data for Not installed, player counts and prices now come from plugins (Steam Store, Epic Games Store, CheapShark, Wikipedia). Turn any of them off to stop lwnchr contacting that service.
- **Not installed** and **Explore** warn when no metadata provider is on, and **Not installed** also warns when no game service is on.
- Setup is a large panel floating over the blurred app, with a list of its steps. It has new steps for game services, metadata providers and a short tour, and lets you pick a theme.
- A per-game **Language** that lwnchr passes to the programs it starts (including Wine, Proton and emulators) and uses for achievement names.
- Plugin compatibility checks: each plugin card lists errors and warnings from its manifest and code, and problems seen while it ran (refused requests, failures, slow runs, unusable results). They run when the Plugins page opens, after an install and after a save; **Check** runs them again.
- Checks between plugins: plugins can list the plugins they need (`requires`, with an optional minimum version) and the ones they can't run beside (`conflicts`), and cards warn when two library plugins scan the same platform or two metadata providers share a hook and priority.
- A full-window **Settings** page replaces the settings panel and the Plugins, themes and languages panel. Its sections are General, Themes, Compatibility (Linux), Emulators, Plugins, Languages, Gallery and Data. Each setting is its name, a divider and its content below. Each plugin, theme, language, emulator and Proton profile is a tile.
- **Settings → Data** exports your library, settings, plugin settings and installed add-ons to one file, and imports such a file by merging it or replacing your data. API keys stay out of exports unless you include them.
- Plugins whose `requires` aren't met, or that conflict with a plugin that is on, no longer run. Turning on a conflicting plugin offers to turn the other one off.
- Plugins lwnchr can't run show as **Unsupported** with the reason. Older `plugin.json` shapes are converted, with a warning. The gallery doesn't offer plugins made for a newer lwnchr or another system, and lists what a plugin requires.
- **Hide** a game from its details panel: it moves to the **Hidden** tab above the list. Store recommendations can be hidden too, from their details panel, and show again under the **Hidden** chip.
- An **Adult content** toggle on Not installed and Explore. It is off by default, which hides games Steam marks as adult-only or with frequent nudity or sexual content.
- Themes have their own section in Settings, with a preview of each one, and the Gallery lists plugins, themes and languages on separate tabs.
- `lwnchr://install` links, used by the new [gallery site](https://choicezero.github.io/lwnchr-plugins/), add a plugin, theme or language pack. lwnchr always asks first, showing where it comes from and the access it wants, and warns about anything that isn't from its own gallery.
- Starting lwnchr while it is running brings its window to the front instead of opening a second one.
- A disclaimer about third-party plugins on the Plugins and Gallery sections and the Legal page.
- New library plugins: Heroic (Amazon Prime Gaming and sideloaded apps), Lutris, itch.io and Battle.net.
- New metadata providers: SteamGridDB, IGDB and RAWG, each with your own free API key. Details from several providers are combined, so one can give the artwork and another the description.
- The **Stats** tab shows the playtime Steam or Heroic recorded, next to lwnchr's own.
- A **Store region** setting: Steam and Epic prices and charts follow it, in its currency.
- A maximize button in the toolbar.
- Galleries can live on any HTTPS web folder, not only GitHub.
- Plugins can send POST requests and resolve links (`fs.realpath`).
- `npm run sync-gallery` copies the built-in plugins, themes and languages to a checkout of the default gallery.
- Achievements from GOG (through Heroic) and Epic Games.
- Lutris games show their real titles and Lutris's playtime; itch.io games start the program the itch app picks and show its playtime.
- The Xbox plugin also finds older UWP games with Xbox services.
- Plugins can read any response and handle sign-in redirects (`ctx.fetch`), and keep values such as access tokens for the session (`ctx.cache`).
- `npm run smoke` runs every library plugin against the real system; CI runs it on Linux, Windows and macOS.

### Removed
- The **GOG catalog** plugin, from the nightlies: GOG's user agreement doesn't allow programs that collect information about its services. GOG games from GOG Galaxy or Heroic still work.
- The **PlayStation Network** plugin: Sony's terms don't allow it. lwnchr deletes the sign-in token it kept. PS3 trophies from RPCS3 still work.

### Fixed
- **Not installed** no longer loads covers from GOG's servers for GOG games in Heroic. It shows the game's Steam cover, or its name.
- Wikipedia pictures are only the freely licensed ones, and a game without an article of its own no longer gets the description of another.
- Price history grows by itself: lwnchr records the price of every Steam game once a day while it is open. It used to record a price only when you opened that game's Price tab. The tab also links to SteamDB for older prices.
- Icons sat a pixel to the right of the center of their buttons.
- The AppImage draws with the graphics card on computers with the NVIDIA driver. It drew on the processor, which made big screen's animations stutter, most of all with the Aurora theme.
- Big screen draws the shade over a game's artwork faster on computers without graphics acceleration.
- A long sidebar scrolls instead of squeezing its entries together.
- Drop-down menus on Linux follow the theme instead of showing a gray system button.
- Plugins with file access can no longer read lwnchr's data folder, where the library and every plugin's saved keys are, or the folder the Electron builds used. A failed import tries to put the library and files back as they were; if the disk is full, that can fail too. Plugins whose code an import replaces stay off until their files are written. A plugin you installed yourself keeps its own settings when an import brings settings for a different plugin of the same id (such as the built-in one). A plugin update that asks for new access (files, registry, network) installs turned off until you turn it on.
- Saving a game in the editor no longer drops playtime recorded while the editor was open, and a failed save keeps the editor open with the error.
- When the plugin that last synced a game's achievements fails, the saved list stays instead of being replaced by another plugin's. An older price snapshot no longer replaces a newer one, and a plugin blocked by a conflict cycle says which plugin it conflicts with.
- Epic achievements no longer mark everything locked when a private profile returns no records; itch.io on Linux no longer picks a LICENSE or README file as the game.
- Closing the window writes a pending save first. Web requests stop after 30 seconds, including the download.
- The default compatibility tool only applies to Windows programs. Sessions that run past midnight count toward both days.
- Exports leave out the saved settings of plugins that are no longer installed, and settings a plugin doesn't declare, unless keys are included. Reset to built-in, and an update that stops calling a key secret, drop that key. Reset to built-in saves this first, along with forgetting the copy's gallery, and only then deletes the copy. An import keeps this computer's record of where a plugin came from unless it brings the plugin's files. A plugin update keeps its keys only when it comes from the gallery the plugin was installed from and adds no hosts; otherwise it asks for them again (once for plugins installed before this change).
- Plugins that are off or blocked are no longer test-loaded by checks and lose access as soon as they are turned off. Redirects to another site drop a plugin's headers.
- Unreadable RPCS3 and Epic player data no longer shows every trophy or achievement as locked. Epic achievements now need an account id (from Heroic or Configure); without one the sync reports that instead of a locked list. IGDB's critic rating is no longer labelled Metacritic.
- Main tabs work with the arrow keys, and row buttons show when they have keyboard focus.
- Locked hidden Epic achievements no longer show their names and descriptions, and GOG achievements with no rarity no longer show 0%.
- A plugin's oversized web response is stopped at 16 MiB while it downloads, instead of after.
- The Steam plugin no longer parses every app manifest twice to list owned games.
- Disabled-by-error plugins could still run during a library scan.
- Changing plugins while a store list or library scan was loading no longer lets the old results replace the new ones.
- Cancelling a new shortcut while its artwork loads no longer saves it.
- Steam achievements no longer show another account's unlocks, and Steam apps with no playtime no longer count as owned.
- Free Steam games show their price in the store region's currency.
- A second corrupt library file no longer replaces the first backup.
- Theme CSS can no longer load images from the network through escapes, `@import` or `image-set()`.
- The Changelog page no longer shows an error page as the changelog, and strips the title on Windows line endings.
- The theme color strips no longer change the accent color buttons into squares.
- Epic DLC from Heroic no longer shows as installed games, and GOG games in a folder path ending with a slash keep their names.
- Wine and Proton games now start in their own folder, not lwnchr's.
- Games and links opened from the AppImage no longer inherit its bundled library paths.
- A library file with missing settings no longer breaks the Settings page.
- Long bug reports no longer make the GitHub link too long.
- The Xbox library scan no longer freezes the window while it runs.
- Long sidebar labels in other languages no longer overlap.
- A plugin's top-level names can no longer clash with lwnchr's own and stop it from loading.
- Wikipedia refused lwnchr's requests (its API needs a descriptive User-Agent), so it gave no descriptions.
- Wikipedia now prefers the game's article over people, places and disambiguation pages with the same name.
- Escape in the plugin code editor no longer closes it and drops unsaved changes.
- Removing a shortcut that was already gone no longer removes another one.
- The Libraries page explains when no library plugin is on, instead of staying empty.
- Steam games are no longer scanned twice when `~/.steam/steam` links to `~/.local/share/Steam`.
- Achievements sync and other plugin runs skip plugins that lack the hook, instead of starting each one.
- Prices without a date no longer show "Invalid Date".
- Search also matches descriptions, developers, publishers, genres and collections.
- Character references outside Unicode in store text no longer break a description.
- The play buttons and emulator argument fields are labelled in the interface language.
- Dark logos stay readable on dark rows.
- A plugin's requests could follow a redirect to a host it never declared; lwnchr now follows redirects itself and checks every hop.
- Plugins no longer share a cookie jar, so one can't reuse cookies another plugin's sites set.
- Store deals and the lowest price show their own currency (CheapShark only has US dollars), with a note when it isn't your region's.
- The price history charts one currency at a time, so a region change no longer mixes currencies.
- IGDB asks Twitch for a token once per session instead of on every lookup.

## 1.0.0

### Added
- A library for games and apps, with a detail panel that has Overview, Stats and Prices tabs.
- Artwork, descriptions and release info fetched from the Steam Store, with Wikipedia as a fallback.
- Live player counts from the Steam Web API, and price history from CheapShark.
- Imports from Steam, Epic Games (including Heroic), GOG and Xbox / Microsoft Store.
- Emulator profiles with presets for common emulators.
- Proton, GE-Proton and Wine pickers on Linux, using `umu-run` when it is installed.
- Search, sorting, platform filters and a grid view.
- Collections built from tags.
- Add any program with a file picker or by dropping files on the window.
- Store buttons that open a game's page on Steam, Epic, GOG or Xbox.
- Setup, Help, About, Legal, Changelog and Report a bug pages, in English and Spanish.

### Changed
- lwnchr is now built on Tauri instead of Electron. The download is much smaller, it uses less memory and it starts faster.
- Your library moves to the new data folder automatically on first launch.
