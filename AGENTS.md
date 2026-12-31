# lwnchr

A quiet launcher for games and apps on Windows, Linux and macOS. Tauri 2: a Rust backend and a plain JavaScript page. No account, no telemetry, GPL-3.0-or-later.

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup, the file-by-file layout and the coding rules. Read it before your first edit: its **Guidelines** apply to every change. This file adds what the code doesn't tell you.

## Commands

- `npm test`: unit tests. Run after every change.
- `npm run smoke`: built-in library plugins against this computer's real launchers. Run after touching `src/plugins/` or the plugin context.
- `node scripts/check.mjs`: syntax, built-in lists, English and Spanish strings, website links. Run after touching `src/` strings, a built-in's `index.json`, or `site/`.
- `npm run smoke:live -- <plugin id>`: a metadata or database plugin against its real service. Run after touching one.
- `cargo check --locked --manifest-path src-tauri/Cargo.toml`: run after touching Rust. CI repeats it on Windows and macOS, where the `cfg(windows)` and `cfg(target_os = "macos")` code is checked, and lints the Linux code with clippy. `cargo test --lib` with the same path tests how the library file is read and written; CI runs it on Linux.
- `XDG_DATA_HOME=<scratch folder> XDG_CONFIG_HOME=<scratch folder> npm run dev`: run the app. On Linux, close any running lwnchr first, or it takes the launch with its own library. Other systems ignore both variables. Always set both: without the first the app reads and writes the user's real library, and without the second it copies the library an Electron build left in `~/.config/lwnchr`.
- `scripts/app-smoke.sh <binary> <screenshot.png>`: starts a build from `npx tauri build --debug --no-bundle` unseen on an empty library, and fails when the window is blank. CI runs it, with `cargo clippy -- -D warnings`.

## How the page fits together

- The files in `src/` are classic scripts that share one global scope, loaded in the order `index.html` lists them. `app.js` comes last and starts the app. A new file needs a `<script>` tag there, `'use strict'`, and a `/* global */` comment naming what it takes from the others.
- `S` in `app.js` is all state. `S.games` and `S.settings` are saved to `library.json` in the app data folder. Change `S`, call `save()`, then the matching `render*()` function.
- `render*()` functions build HTML strings. Clicks are delegated: elements carry `data-act`, and one handler switches on it.
- `scripts/licenses.mjs` writes `src/licenses.txt` (not in git) before each build, for **About → Licenses**. It fails the build when a new library has no license text it can find.
- `lib.js` exports the `LW` object and stays free of the DOM, `S` and `api`, so Node can test it.
- `extensions.test.js` runs `extensions.js`, `themes.js` and `backup.js` in a `vm` context with stand-ins for the globals. When one of them starts using another file's global, add a stand-in there.
- `nav.js` draws the sidebar or the bar of tabs, never both. `LW.themeStyle` lays out the window from the theme and the user's choice (`settings.nav`), and `LW.navTabs` lists the tabs. A big screen theme (`src/bigthemes/`, `settings.bigTheme`) replaces the app theme's `bigScreen` and CSS while big screen is open: `Big.style` applies it. Themes style the page by its class names, so rename one that `site/docs/themes.html` lists only with that page.
- UI strings go through `t()` (`STR`), `pt()` (`PAGE`) and `xt()` (`XS`), each in English and Spanish.

## Plugins

- Hooks run in a sandboxed iframe with no IPC and no network. Every file, registry and network request is posted to `extensions.js`, which checks it against the manifest's `permissions` and `hosts`. That check is the security boundary, because `capabilities/default.json` allows any https host. Keep new plugin powers behind it.
- What a store or launcher needs belongs in its plugin, so that a gallery update can fix it without a new lwnchr. When a parser in `lib.js` that only plugins use (`parseVdf`, `sqliteRows`, `parseTropusr`…) needs a fix, put the fixed copy in the plugin. Keep the one in `lib.js`: other plugins and older copies call it as `LW`.
- `steam-data` shows what SteamDB lists but reads it from Steam, the SteamCMD API and SteamSpy. SteamDB forbids automated requests, so only link to it.
- Before an `offers` plugin reads a new service, check its terms and `robots.txt`. The terms of PlayStation, Microsoft, Nintendo and Amazon (Luna), and of most hardware brands, forbid automated requests, so only link to them. CheapShark requires its own redirect links and requests made when the user acts, not on a timer.
- Don't bring back a PlayStation Network plugin: Sony's terms (10.7) forbid scripts with an account, and it signed in as Sony's own app. Don't request anything from GOG's store either: its agreement (11.1 e) forbids making or distributing programs that collect information about its services. `gog-catalog` is kept in a private repository until GOG permits it.
- Don't query Epic's store for its catalog: Epic staff say it isn't supported, and its `robots.txt` blocks search pages. `cheapshark` lists Epic's games instead, from an API that allows it.
- Use only free images from Wikipedia, and made-up games in published screenshots. The landing page is the one exception: it shows real covers, and `site/README.md` says how to remove one.
- `brand-giveaways` only links to the brands' official pages and says so in its note. Don't add their prize draws by hand: they go out of date between releases.
- `LW.TYPE_HOOKS` lists the plugin types and their hooks. What a hook returns is untrusted: pass it through a `clean*` function in `lib.js` before it reaches `S` or the page.
- A plugin with the `library` permission must state a `dataPolicy`, and runs only after the user accepts it. A changed policy asks again.
- A new manifest field, permission or type touches `manifestError` in `extensions.js`, `LW.pluginIssues`, `site/docs/plugin-manifest.html`, `site/docs/plugin-api.html` and the validator in the gallery's `scripts/build-gallery.js`.

## The gallery repository

[lwnchr-plugins](https://github.com/ChoiceZero/lwnchr-plugins) is the official gallery and its website, usually checked out at `../lwnchr-plugins`.

- This repository is the source for the built-in plugins, themes and languages. Edit them here, raise the `version` of each one you change, then run `npm run sync-gallery`.
- `advanced-stats` lives only in the gallery, so that gathering statistics stays opt-in.
- A push to its `main` reaches every user's Gallery page at once. Push only when asked.
- It takes no third-party plugins, for legal and safety reasons.

## Checking the interface

- Linux uses WebKitGTK, not Chromium. It draws native controls its own way, so check form controls in the real app.
- To run it unseen, start `Xvfb` and set `DISPLAY` to it, `GDK_BACKEND=x11`, `WEBKIT_DISABLE_DMABUF_RENDERER=1` and `WEBKIT_DISABLE_COMPOSITING_MODE=1`, with `WAYLAND_DISPLAY` unset. `GDK_SCALE=2` gives sharp screenshots.
- Launching a shortcut there opens the real game or store client. Use a shortcut to `/usr/bin/true` to test launching.
- The scratch folders hide only lwnchr's own data. **Apps**, **Not installed** and **Scan libraries** still show what the user really has, so keep them out of published screenshots.
- The images in `site/assets/*.webp` appear in the README and on the website. Replace them when the interface they show changes.

## Releases

Pushing a `v*` tag publishes a release, and a nightly is built from `main` each night. Push tags only when asked. The workflow sets the version from the tag, so leave the version numbers in `package.json` and `src-tauri/` alone.
