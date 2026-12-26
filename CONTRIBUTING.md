# Contributing to lwnchr

Thanks for helping. Bug reports, translations, plugins, themes and code are all welcome. By taking part you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug or suggest a feature.** Open an [issue](https://github.com/ChoiceZero/lwnchr/issues). The app's **Report a bug** page fills in your version and system for you. Search first, and give the steps that show the problem.
- **Report a security problem in private.** Don't open an issue. Use the contact details on [@ChoiceZero](https://github.com/ChoiceZero)'s GitHub profile.
- **Share a plugin, theme or language pack.** Those live in galleries. Read [Plugins, themes and languages](#plugins-themes-and-languages) before you open a pull request.
- **Send code or docs.** For anything bigger than a fix, open an issue first, so you don't spend time on something that won't be merged.

## Development setup

You need Node.js 22+, a stable Rust toolchain and the [Tauri prerequisites](https://tauri.app/start/prerequisites/) for your system.

```sh
npm install
npm run dev     # launches the app with your real library
npm test        # unit tests, no app or network needed
npm run smoke   # runs the built-in library plugins against the launchers on this computer
npm run smoke:live     # asks the real services of the plugins that need no key
node scripts/check.mjs # syntax, built-in lists, translations and website links
```

On Linux you can develop without touching your real library by pointing the data and config folders somewhere else:

```sh
XDG_DATA_HOME=/tmp/lwnchr-dev XDG_CONFIG_HOME=/tmp/lwnchr-dev npm run dev
```

Saving a file in `src/` reloads the app. Changes in `src-tauri/` rebuild it.

## Project layout

There is no framework and no JavaScript build step: `src/` is served as is. The page reaches the system only through the Rust commands in `lib.rs` and the Tauri plugins allowed in `capabilities/default.json`.

| Path | What it holds |
| --- | --- |
| `src/index.html`, `src/style.css` | Page shell and styles |
| `src/app.js` | App state, library list, side panel, charts, editor, General settings, update check, and the main UI strings |
| `src/lib.js` | Pure helpers shared by the page and the tests |
| `src/api.js` | The `window.api` bridge: HTTP client, file and registry reads for plugins, user plugin and theme files, Wine and Proton detection |
| `src/extensions.js` | Plugins, themes and languages: loading, permission checks, data usage policies, achievements sync, galleries, and their sections of Settings |
| `src/themes.js` | The theme and wallpaper in use, and the Themes section of Settings |
| `src/backup.js` | Settings → Data: export and import |
| `src/plugin-host.html`, `src/plugin-host.js` | The sandboxed frame each plugin hook runs in |
| `src/bigscreen.js` | Big screen |
| `src/keys.js` | The keys the user can change, and Settings → Keyboard |
| `src/walkthrough.js` | The walkthrough that points at each part of the window |
| `src/dropdown.js` | The menu every `<select>` opens |
| `src/nav.js` | The sidebar, the bar of tabs that can replace it, and the pages `pages` plugins add |
| `src/stats.js` | The Statistics tab and Wrapped, filled by `stats` plugins |
| `src/database.js` | The Database tab and the facts with a game's description, filled by `database` plugins |
| `src/offers.js` | The Offers page (giveaways, deals and price comparison), filled by `offers` plugins |
| `src/pages.js` | About, Help, Legal, Setup, Changelog and Report a bug pages, plus their text |
| `src/logos.js` | Platform logo paths vendored from Simple Icons (CC0) |
| `src/plugins/`, `src/themes/`, `src/bigthemes/`, `src/langs/` | Built-in plugins, themes, big screen themes and language packs, each listed in the folder's `index.json` |
| `src/CHANGELOG.md` | Release notes, also shown on the in-app Changelog page |
| `src-tauri/src/lib.rs` | Rust side: saving the library, file and registry reads, launching programs and tracking when they exit |
| `src-tauri/tauri.conf.json` | Window, security policy and installer settings |
| `src-tauri/capabilities/default.json` | What the page may call |
| `lib.test.js`, `extensions.test.js` | Tests for `lib.js`, and for installing and updating plugins |
| `scripts/` | The checks CI runs, the plugin smoke tests, the gallery sync and the list of library licenses |
| `site/` | The [website and documentation](https://choicezero.github.io/lwnchr/). See [site/README.md](site/README.md). |

## Guidelines

- **Keep it small.** Prefer platform features to new dependencies.
- **Test the logic.** Pure logic goes in `lib.js` with a test in `lib.test.js`.
- **Treat fetched text as untrusted.** Escape every value you put into HTML with `esc()`.
- **Open only `https://` links.** `open_link` in `lib.rs` enforces this.
- **Translate new strings.** A string added to `STR` (`app.js`), `PAGE` (`pages.js`) or `XS` (`extensions.js`) needs its English and Spanish text. Language packs that miss it show English.
- **Keep it private.** lwnchr has no telemetry. A feature that records or sends the user's data belongs in a plugin with a data usage policy. If the app contacts a new service, list it on the [privacy page](site/docs/privacy.html) and in the privacy text in `pages.js`.
- **Match the existing look.** Use the CSS variables in `style.css` so themes keep working. Surfaces are quiet with 1px borders, and the accent color is for emphasis only.
- **Work on every system.** lwnchr runs on Windows, Linux and macOS. Say in the pull request which ones you tried.
- **Update the docs.** Add user-facing changes to **Unreleased** in `src/CHANGELOG.md`, and update the README and `site/docs/` when they describe what you changed.

## Plugins, themes and languages

The [plugin docs](https://choicezero.github.io/lwnchr/docs/plugins.html) and [theme docs](https://choicezero.github.io/lwnchr/docs/themes.html) explain how to write them.

The official gallery, [lwnchr-plugins](https://github.com/ChoiceZero/lwnchr-plugins), doesn't accept third-party plugins, for legal and safety reasons. To share yours, publish your own gallery: a GitHub repository or web folder with a `gallery.json`. People can add it in **Settings → Gallery**. You run it at your own risk.

Fixes to the built-in plugins, themes and languages are welcome here. This repository is their source. With a checkout of lwnchr-plugins next to this one, `npm run sync-gallery` copies them over and rebuilds its `gallery.json`. Raise the `version` of each plugin, theme or language you change, so people who installed it from the gallery get the update.

### Adding a language

1. In lwnchr, open **Settings → Languages** and press **Duplicate** on English. The editor opens a pack with every string.
2. Set `id` to the language code, for example `nl` or `pt-BR`, and translate the values. Keep placeholders such as `{0}` and `{rom}`.
3. Save the pack as `src/langs/<id>.json`, add the id to `src/langs/index.json`, and open a pull request.

## Pull requests

1. Branch from `main`.
2. Keep each pull request to one change, and say what it does and why.
3. Make sure `npm test` and `node scripts/check.mjs` pass. For UI changes, include a screenshot. Don't show your own library or account names in it.
4. Open the pull request. CI runs the tests and the plugin smoke test on Windows, Linux and macOS, lints the Rust code, and starts the built app on Linux. A change to a built-in plugin also runs the metadata and database plugins that need no key against their live services; that check can fail because a service is down. Library and achievement plugins, and plugins with a key, aren't checked live.

## Releases

Maintainers publish a release by pushing a tag. `vX.Y.Z` becomes a release. A tag with a suffix, such as `vX.Y.Z-beta.N`, becomes a prerelease. Each night `main` changed, the `nightly` prerelease is replaced with a build of it. The [README](README.md#releasing) has the details.

## License

By contributing, you agree that your contributions are licensed under the [GPL-3.0-or-later](LICENSE).
