# Changelog

All notable changes to lwnchr. Versions follow [Semantic Versioning](https://semver.org).

## Unreleased

### Added
- **Not installed** tab: an app-store view of games you own but haven't installed (Steam, plus Epic and GOG through Heroic). It has a trending banner, search, a store filter and a details panel.
- **Explore** tab: trending and most-played games from Steam, GOG and Epic, owned or not. Search reaches the whole Steam and GOG stores.
- Proton profiles: save a Proton or Wine build with switches, a wrapper, game arguments, a shared prefix and variables, then pick it as the default or for one shortcut.
- macOS builds (universal .dmg). Steam, Epic and Heroic libraries are found on macOS, and playtime is tracked for .app bundles.
- Themes: JSON files that set colors, fonts, corners and the layout (sidebar, details panel and toolbar placement, list density). Dark, Light and Studio are included. Press Ctrl+Shift+D to go back to Dark.
- Plugins: Steam, Epic, GOG and Xbox scanning are now sandboxed library plugins. The new **Plugins and themes** page lets you turn them on or off, configure, edit and write plugins and themes, and install them from galleries such as [lwnchr-plugins](https://github.com/ChoiceZero/lwnchr-plugins).
- **Achievements and trophies** tab: synced from Steam (the cache on this computer, or the Steam Web API with your key), RetroAchievements, RPCS3 trophies or the Xbox network through OpenXBL. Each source is an achievements plugin. You can also tick achievements or add your own; those carry a **Manually set** label and a warning, and a sync keeps them until the platform agrees.
- Language packs: French, German, Portuguese and Italian are included, and the new **Languages** tab installs, edits and creates packs. Missing strings fall back to English.
- Metadata providers: artwork, details, the Explore charts and search, Steam store data for Not installed, player counts and prices now come from plugins (Steam Store, Epic Games Store, GOG catalog, CheapShark, Wikipedia). Turn any of them off to stop lwnchr contacting that service.
- **Not installed** and **Explore** warn when no metadata provider is on, and **Not installed** also warns when no game service is on.
- Setup now has steps for game services and metadata providers.
- A per-game **Language** that lwnchr passes to the programs it starts (including Wine, Proton and emulators) and uses for achievement names.
- Plugin compatibility checks: each plugin card lists errors and warnings from its manifest and code, and problems seen while it ran (refused requests, failures, slow runs, unusable results). They run when the Plugins page opens, after an install and after a save; **Check** runs them again.
- Checks between plugins: plugins can list the plugins they need (`requires`, with an optional minimum version) and the ones they can't run beside (`conflicts`), and cards warn when two library plugins scan the same platform or two metadata providers share a hook and priority.
- A full-window **Settings** page replaces the settings panel and the Plugins, themes and languages panel. Its sections are General, Appearance, Compatibility (Linux), Emulators, Plugins, Languages, Gallery and Data.
- **Settings → Data** exports your library, settings, plugin settings and installed add-ons to one file, and imports such a file by merging it or replacing your data. API keys stay out of exports unless you include them.
- Plugins whose `requires` aren't met, or that conflict with a plugin that is on, no longer run. Turning on a conflicting plugin offers to turn the other one off.
- Plugins lwnchr can't run show as **Unsupported** with the reason. Older `plugin.json` shapes are converted, with a warning. The gallery doesn't offer plugins made for a newer lwnchr or another system, and lists what a plugin requires.
- **Hide** a game from its details panel: it moves to a **Hidden** section in the sidebar. Store recommendations can be hidden too, from their details panel, and show again under the **Hidden** chip.
- An **Adult content** toggle on Not installed and Explore. It is off by default, which hides games Steam marks as adult-only or with frequent nudity or sexual content.
- A disclaimer about third-party plugins on the Plugins and Gallery sections and the Legal page.
- New library plugins: Heroic (Amazon Prime Gaming and sideloaded apps), Lutris, itch.io and Battle.net.
- New metadata providers: SteamGridDB, IGDB and RAWG, each with your own free API key. Details from several providers are combined, so one can give the artwork and another the description.
- The **Stats** tab shows the playtime Steam or Heroic recorded, next to lwnchr's own.
- A **Store region** setting: Steam, GOG and Epic prices and charts follow it, in its currency.
- A maximize button in the toolbar.
- Galleries can live on any HTTPS web folder, not only GitHub.
- Plugins can send POST requests and resolve links (`fs.realpath`).
- `npm run sync-gallery` copies the built-in plugins, themes and languages to a checkout of the default gallery.
- Achievements from GOG (through Heroic), Epic Games and the PlayStation Network.
- Lutris games show their real titles and Lutris's playtime; itch.io games start the program the itch app picks and show its playtime.
- The Xbox plugin also finds older UWP games with Xbox services.
- Plugins can read any response and handle sign-in redirects (`ctx.fetch`), and keep values such as access tokens for the session (`ctx.cache`).
- `npm run smoke` runs every library plugin against the real system; CI runs it on Linux, Windows and macOS.

### Fixed
- Plugins with file access can no longer read lwnchr's data folder, where the library and every plugin's saved keys are, or the folder the Electron builds used. A failed import tries to put the library and files back as they were; if the disk is full, that can fail too. Plugins whose code an import replaces stay off until their files are written. A plugin you installed yourself keeps its own settings when an import brings settings for a different plugin of the same id (such as the built-in one). A plugin update that asks for new access (files, registry, network) installs turned off until you turn it on.
- Saving a game in the editor no longer drops playtime recorded while the editor was open, and a failed save keeps the editor open with the error.
- When the plugin that last synced a game's achievements fails, the saved list stays instead of being replaced by another plugin's. An older price snapshot no longer replaces a newer one, and a plugin blocked by a conflict cycle says which plugin it conflicts with.
- Epic achievements no longer mark everything locked when a private profile returns no records; itch.io on Linux no longer picks a LICENSE or README file as the game; PlayStation trophy requests encode the service name.
- Closing the window writes a pending save first. Web requests stop after 30 seconds, including the download.
- The default compatibility tool only applies to Windows programs. Sessions that run past midnight count toward both days.
- Exports leave out the saved settings of plugins that are no longer installed, and settings a plugin doesn't declare, unless keys are included. Reset to built-in, and an update that stops calling a key secret, drop that key. Reset to built-in saves this first, along with forgetting the copy's gallery, and only then deletes the copy. An import keeps this computer's record of where a plugin came from unless it brings the plugin's files. A plugin update keeps its keys only when it comes from the gallery the plugin was installed from and adds no hosts; otherwise it asks for them again (once for plugins installed before this change).
- Plugins that are off or blocked are no longer test-loaded by checks and lose access as soon as they are turned off. Redirects to another site drop a plugin's headers.
- Unreadable PSN, RPCS3 and Epic player data no longer shows every trophy or achievement as locked. Epic achievements now need an account id (from Heroic or Configure); without one the sync reports that instead of a locked list. PSN reads past 800 trophy titles. IGDB's critic rating is no longer labelled Metacritic.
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
