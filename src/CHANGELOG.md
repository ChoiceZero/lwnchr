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

### Fixed
- Wine and Proton games now start in their own folder, not lwnchr's.
- Games and links opened from the AppImage no longer inherit its bundled library paths.
- A library file with missing settings no longer breaks the Settings page.
- Long bug reports no longer make the GitHub link too long.
- The Xbox library scan no longer freezes the window while it runs.
- Long sidebar labels in other languages no longer overlap.
- A plugin's top-level names can no longer clash with lwnchr's own and stop it from loading.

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
