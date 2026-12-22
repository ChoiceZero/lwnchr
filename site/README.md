# lwnchr website

The marketing site and documentation for lwnchr, served by GitHub Pages at <https://choicezero.github.io/lwnchr/>.

It is plain HTML and CSS with one small script (`assets/site.js`, which folds the docs menu on narrow screens). There is no build step and nothing to install. Every link is relative, so the site works from any folder.

## Preview locally

From the repository root:

```sh
python3 -m http.server -d site
```

Then open <http://localhost:8000/>.

## Layout

| Path | What it holds |
| --- | --- |
| `index.html` | The landing page |
| `docs/*.html` | The documentation. Each page carries the same sidebar. |
| `assets/site.css` | All styles. The colors come from the app's `src/style.css`. |
| `assets/site.js` | Folds the docs sidebar on narrow screens |
| `assets/icon.svg` | A copy of `src/assets/icon.svg` |
| `assets/*.webp` | Screenshots. The repository's README shows them too. |

To add a docs page, copy an existing one, then add a link to it in the sidebar of every page under `docs/`, and fix the "Previous" and "Next" links of its neighbors.

Plugin, theme and language reference pages condense the [lwnchr-plugins README](https://github.com/ChoiceZero/lwnchr-plugins#readme). Update them when that README changes.

## Deploying

`.github/workflows/pages.yml` publishes `site/` on every push to `main` that changes it, and on demand from the Actions tab.

In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**. The workflow fails until you do.
