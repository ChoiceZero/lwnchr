<img src="assets/icon.svg" width="64" height="64" alt="">

# lwnchr

A game and app launcher with a quiet, Linear-style dark UI.

```sh
npm install
npm start      # run the launcher
npm test       # helper tests
```

- **Shortcuts** run any executable, file, or URI (`steam://rungameid/730`, `com.epicgames.launcher://apps/Fortnite?action=launch`). A 3-second countdown runs first; press Esc to cancel it.
- **Artwork and descriptions are fetched** when you add a shortcut, or when you click **Fetch**. Lookup order: Steam Store (exact name match, or the app id in a `steam://` path), then Wikipedia (infobox image).
- **Side panel tabs:** About (description, developer, genres), Stats (playtime, launches, live Steam player count, a 14-day playtime chart), and Price (current price, lowest ever, recorded price history, prices by store from CheapShark).
- **Settings:** accent color (picker, HEX, or RGB) and language (English or Spanish).
- **Keys:** ↑/↓ select, Enter launch, N new shortcut, Esc cancel or close the panel.

The library is saved to `library.json` in Electron's `userData` folder. Playtime is tracked only for executables the launcher starts itself; URI launches only add to the launch count.
