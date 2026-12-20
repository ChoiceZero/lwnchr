# Contributing to lwnchr

Thanks for helping. This guide covers everything you need to send a good pull request.

## Development setup

```sh
npm install
npm start   # launches the app with your real library
npm test    # node --test, runs lib.test.js
```

To develop without touching your real library, start the app with a separate data folder:

```sh
npx electron . --user-data-dir=/tmp/lwnchr-dev
```

## Project layout

| File | What it holds |
| --- | --- |
| `main.js` | Electron main process: window, saving the library, launching, network fetches |
| `libraries.js` | Scans for installed Steam, Epic, GOG, Xbox and Heroic games, plus Wine/Proton detection and launching (main process) |
| `preload.js` | The small `window.api` bridge the page can call |
| `index.html`, `style.css` | Page shell and styles |
| `app.js` | Library list, side panel, charts, editor, settings, translated UI strings |
| `pages.js` | About, Help, Legal and Setup pages, plus their text |
| `logos.js` | Platform logo paths vendored from Simple Icons (CC0) |
| `lib.js` | Pure helpers shared by the main process, the page and the tests |
| `lib.test.js` | Tests for `lib.js` |

There is no framework and no build step. The page runs sandboxed: it has no Node access and reaches the system only through `preload.js`.

## Guidelines

- Keep it small. Prefer platform features to new dependencies.
- Pure logic goes in `lib.js` with a test in `lib.test.js`.
- Escape every value you put into HTML with `esc()`. Fetched text is untrusted.
- Only `https://` links may be opened externally. `main.js` enforces this.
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
