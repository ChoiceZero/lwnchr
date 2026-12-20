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
| `src/api.js` | The `window.api` bridge: network fetches, file and registry reads for plugins, user plugin and theme files, Wine/Proton detection |
| `src/extensions.js` | Plugins and themes: loading, the plugin sandbox and its permission checks, galleries, and the Plugins and themes page |
| `src/plugin-host.html`, `src/plugin-host.js` | The sandboxed frame each plugin hook runs in |
| `src/plugins/` | Built-in library plugins (Steam, Epic, GOG, Xbox), listed in `index.json`. Keep them in sync with [lwnchr-plugins](https://github.com/ChoiceZero/lwnchr-plugins). |
| `src/themes/` | Built-in themes (Dark, Light, Studio), listed in `index.json` |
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

1. Copy the `en` block in `STR` (in `app.js`) and in `PAGE` (in `pages.js`).
2. Give the copy the new language code, for example `fr`, and translate the values.
3. The language then shows up in **Settings → Language** and in the setup page automatically.

## Pull requests

1. Branch from `main`.
2. Make sure `npm test` passes. For UI changes, include a screenshot.
3. Open the PR. CI runs the tests on Windows and Linux.

## Releases

Maintainers publish a release by pushing a tag. `vX.Y.Z` becomes a release. A tag with a suffix, such as `vX.Y.Z-beta.N`, becomes a prerelease. The [README](README.md#releasing) has the details.

## License

By contributing, you agree that your contributions are licensed under the [GPL-3.0-or-later](LICENSE).
