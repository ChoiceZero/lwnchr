# Contributing to lwnchr

Thanks for helping. This guide covers everything you need to send a good pull request.

## Development setup

You need Node.js 22+, a stable Rust toolchain and the [Tauri prerequisites](https://tauri.app/start/prerequisites/) for your system.

```sh
npm install
npm run dev   # launches the app with your real library
npm test      # node --test, runs lib.test.js
```

On Linux you can develop without touching your real library by pointing the data folder somewhere else:

```sh
XDG_DATA_HOME=/tmp/lwnchr-dev npm run dev
```

## Project layout

| File | What it holds |
| --- | --- |
| `src-tauri/src/lib.rs` | Rust side: saving the library, file and registry reads, launching programs and tracking when they exit |
| `src-tauri/tauri.conf.json` | Window, security policy and installer settings |
| `src-tauri/capabilities/default.json` | What the page may call, including the only hosts it may fetch from |
| `src/api.js` | The `window.api` bridge: the HTTP client, file and registry reads for plugins, user plugin and theme files, Wine/Proton detection |
| `src/extensions.js` | Plugins, themes and languages: loading, the plugin sandbox and its permission checks, achievements sync, galleries, and the Plugins, Languages, Gallery and Data sections of Settings, including export and import |
| `src/plugin-host.html`, `src/plugin-host.js` | The sandboxed frame each plugin hook runs in |
| `src/plugins/` | Built-in library plugins (Steam, Epic, GOG, Heroic, Lutris, itch.io, Battle.net, Xbox), metadata plugins (Steam Store, Epic Games Store, GOG catalog, CheapShark, SteamGridDB, IGDB, RAWG, Wikipedia) and achievements plugins (Steam Web API, Epic Games, PlayStation Network, RetroAchievements, RPCS3, OpenXBL), listed in `index.json`. Keep them in sync with [lwnchr-plugins](https://github.com/ChoiceZero/lwnchr-plugins): with a checkout next to this one, `npm run sync-gallery` copies the plugins, themes and languages over and rebuilds its `gallery.json`. `npm run smoke` runs every library plugin against this computer. |
| `src/themes/` | Built-in themes (Dark, Light, Studio), listed in `index.json` |
| `src/langs/` | Built-in language packs (French, German, Portuguese, Italian), listed in `index.json`. English and Spanish live in the string tables of `app.js`, `pages.js` and `extensions.js`. |
| `src/index.html`, `src/style.css` | Page shell and styles |
| `src/app.js` | Library list, side panel, charts, editor, settings, translated UI strings |
| `src/pages.js` | About, Help, Legal, Setup, Changelog and Report a bug pages, plus their text |
| `src/CHANGELOG.md` | Release notes, also shown on the in-app Changelog page |
| `src/logos.js` | Platform logo paths vendored from Simple Icons (CC0) |
| `src/lib.js` | Pure helpers shared by the page and the tests |
| `lib.test.js` | Tests for `lib.js` |

There is no framework and no JavaScript build step: `src/` is served as is. The page reaches the system only through the Rust commands in `lib.rs` and the Tauri plugins allowed in `capabilities/default.json`.

## Guidelines

- Keep it small. Prefer platform features to new dependencies.
- Pure logic goes in `lib.js` with a test in `lib.test.js`.
- Escape every value you put into HTML with `esc()`. Fetched text is untrusted.
- Only `https://` links may be opened externally. `open_link` in `lib.rs` enforces this.
- Add user-facing changes to `src/CHANGELOG.md`.
- Match the existing look: dark surfaces, 1px borders, the accent color for emphasis only.

## Adding a language

1. In lwnchr, open **Settings → Languages** and press **Duplicate** on English. The editor opens a pack with every string.
2. Set `id` to the language code, for example `nl` or `pt-BR`, and translate the values. Keep placeholders such as `{0}` and `{rom}`.
3. To ship it built in, save the pack as `src/langs/<id>.json` and add the id to `src/langs/index.json`. Add it to [lwnchr-plugins](https://github.com/ChoiceZero/lwnchr-plugins) under `languages/` too.
4. When you add a string to `STR`, `PAGE` or `XS`, add its English and Spanish text. Packs that miss it show English.

## Pull requests

1. Branch from `main`.
2. Make sure `npm test` passes. For UI changes, include a screenshot.
3. Open the PR. CI runs the tests on Windows and Linux.

## Releases

Maintainers publish a release by pushing a tag. `vX.Y.Z` becomes a release. A tag with a suffix, such as `vX.Y.Z-beta.N`, becomes a prerelease. The [README](README.md#releasing) has the details.

## License

By contributing, you agree that your contributions are licensed under the [GPL-3.0-or-later](LICENSE).
