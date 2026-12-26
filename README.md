<div align="center">

<img src="src/assets/icon.svg" width="72" height="72" alt="lwnchr icon">

# lwnchr

**A quiet, Linear-style launcher for your games and apps.**

[Website and documentation](https://choicezero.github.io/lwnchr/)

[![CI](https://github.com/ChoiceZero/lwnchr/actions/workflows/ci.yml/badge.svg)](https://github.com/ChoiceZero/lwnchr/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/ChoiceZero/lwnchr?include_prereleases&sort=semver)](https://github.com/ChoiceZero/lwnchr/releases)
[![License: GPL v3+](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)](LICENSE)
[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-ffdd00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/choicezero)

<img src="site/assets/screenshot.webp" width="820" alt="The lwnchr window: platforms in the sidebar, tabs for favorites, collections and hidden games, a list of games with artwork, and a panel with playtime stats for the selected game.">

<table>
<tr>
<td width="33%"><img src="site/assets/big-screen.webp" alt="Big screen in lwnchr: the selected game fills the background, with rows of large tiles for recently played games, favorites and a collection."></td>
<td width="33%"><img src="site/assets/aurora.webp" alt="The lwnchr library as a grid of artwork, with the Aurora theme coloring the panels over a green and violet wallpaper."></td>
<td width="33%"><img src="site/assets/statistics.webp" alt="The Statistics tab: longest and average session, and charts of playtime by month, day of the week and hour of the day."></td>
</tr>
<tr>
<td align="center">Big screen</td>
<td align="center">Grid view, Aurora theme</td>
<td align="center">Advanced statistics plugin</td>
</tr>
</table>

</div>

## Features

- **One list for everything:** Steam and Epic games, standalone programs, scripts, files and links.
- **Artwork found for you.** Add a shortcut and lwnchr fetches header art, a hero image and a description from its metadata providers: the Steam Store first, then Wikipedia.
- **A detail panel with tabs:**
  - **About:** description, developer, publisher, release date, genres.
  - **Stats:** playtime, launch count, last played, live Steam player count, Metacritic score, and a 14-day playtime chart.
  - **Price:** current price, lowest price ever, price history and prices by store, for Steam titles.
  - **Achievements / Trophies:** synced from Steam, RetroAchievements, RPCS3 or the Xbox network, or set by hand with a **Manually set** label.
- **Platform libraries:** scan for installed games from Steam, Epic, GOG, Heroic (including Amazon and sideloaded apps), Lutris, itch.io, Battle.net (Windows) and Xbox (Windows), and import them in one go. A sidebar filters your list by platform. Each platform is a plugin, so you can add more.
- **Not installed:** an app-store view of the games you own but haven't installed. It covers Steam on this computer, plus Epic and GOG through Heroic. It has search, a store filter, a grid and a separate tab for DLC. Click a game to open its store page, or the **ⓘ** button for details in the side panel. **Install with Heroic** there asks Heroic to install an Epic, GOG or Amazon game.
- **Explore:** the same store view for trending and most-played games, whether you own them or not. It uses Steam's weekly top sellers and most-played charts, and Epic's free games and best discounts. Search reaches the whole Steam store and the Epic games [CheapShark](https://www.cheapshark.com/) lists, and games you own are marked. **Add to library** in a game's details opens a new shortcut with its artwork filled in. Choose the store you own it in, such as GOG, and the program that starts it.
- **Wishlist:** the games on your Steam wishlist, read from Steam when your profile's game details are public, and any game you add with **Add to wishlist** in Explore. lwnchr can't read a wishlist on GOG or Epic.
- **Emulators:** launch ROMs with RetroArch and its cores, Dolphin, PCSX2, DuckStation, RPCS3, Ryujinx, Cemu and more. lwnchr finds the installed ones, and plugins can add others.
- **Proton and Wine on Linux:** run Windows programs with Wine, Steam's Proton, or GE-Proton. Set a default, or choose per shortcut. lwnchr uses `umu-run` when it's installed.
- **Search, filter and sort:** search with <kbd>/</kbd>, filter by platform in the sidebar, and sort by name, recently played or most played.
- **Add anything by hand:** press <kbd>N</kbd> and pick a program, or drop files on the window.
- **Hide what you don't want to see:** hidden games move to the **Hidden** tab, and recommendations you hide go under a **Hidden** chip. Adult games stay out of recommendations unless you turn on **Adult content**.
- **List or grid, grouped your way:** switch views and group by platform.
- **Collections:** press **Add to collection** in a game's details, and see your games by collection in the **Collections** tab.
- **Favorites:** star games and open the **Favorites** tab for all games or one platform. Favorites you set in Steam, Heroic and Lutris are starred for you.
- **Offers:** games given away or on sale in many shops, and the giveaways of hardware brands, as a grid with when each one starts and ends, how long it lasts and what you need to take part. Upcoming mystery games show too. Compare a game's price between PC shops, and jump to it in the PlayStation, Xbox and Nintendo stores.
- **Database:** Steam's trending, most-played, top-selling, new and discounted games, and a page for any Steam app: players, prices by region, DLC, depots, branches, achievements and updates. The main facts also show with each game's description.
- **Big screen:** your library in large type for a TV or handheld, with a controller, the arrow keys or the mouse. It has its own themes, separate from the app's, and twenty-two layouts are included: some in the style of a PlayStation, Xbox or Nintendo console, others with games as discs, cartridges, cases on a shelf or stripes that expand.
- **Store pages one click away:** open any game on Steam, Epic, GOG or the Microsoft Store.
- **Launch countdown:** a 3-second countdown runs before each launch. Press <kbd>Esc</kbd> to cancel it.
- **Themes:** JSON files set colors, fonts, corners, wallpapers, big screen, icons, the tabs and the whole layout, and their CSS can restyle everything else: the look lwnchr comes with is only its official theme. Fourteen themes are included: Dark, Light, Studio, seven dark palettes (Midnight, Moss, Ember, Plum, Lagoon, Cherry and Pitch), two light ones (Paper and Lilac), Aurora, which has a wallpaper, and Console, which rearranges the whole window.
- **Plugins:** library scanners, metadata providers (artwork, store charts, prices) and achievement sources are sandboxed JavaScript plugins. See, configure, edit, turn on and off, or write your own in **Settings**, and install more from plugin galleries.
- **Languages:** English, Spanish, French, German, Portuguese and Italian, plus language packs you install or write. Each game can also run in its own language.
- **Make it yours:** set any accent color, and change the keys.
- **Settings in one place:** a full-window Settings page with General, Themes, Keyboard, Compatibility (Linux), Emulators, Plugins, Languages, Gallery and Data sections.
- **Export and import:** save your library, settings and add-ons to one file, then merge or restore it on any computer.
- **Private by design:** no account, no telemetry, and your library stays on your computer.

## Download

Get the latest build from [**Releases**](https://github.com/ChoiceZero/lwnchr/releases).

| Platform | File | Notes |
| --- | --- | --- |
| Windows | `lwnchr_<version>_x64-setup.exe` | Installer, no admin rights needed |
| Windows | `lwnchr_<version>_x64_portable.exe` | Runs without installing |
| Linux | `lwnchr_<version>_amd64.AppImage` | Run `chmod +x` on it, then run it |
| Linux | `lwnchr_<version>_amd64.deb` | Debian, Ubuntu and derivatives |
| Linux | `lwnchr-<version>-1.x86_64.rpm` | Fedora and derivatives |
| Linux | `lwnchr_<version>_amd64_portable.tar.gz` | Unpack it, then run `lwnchr` |
| macOS | `lwnchr_<version>_universal.dmg` | Apple silicon and Intel, macOS 11 or newer |

lwnchr is built with [Tauri](https://tauri.app), so it uses your system's web view instead of shipping a browser. The download is a few megabytes. On Windows it needs the WebView2 runtime, which Windows 10 and 11 already include. On Linux it needs WebKitGTK 4.1, which most desktops already have.

Builds are not code-signed yet. Windows SmartScreen may warn you the first time: choose **More info → Run anyway**. On macOS, open the app once, then go to **System Settings → Privacy & Security** and choose **Open Anyway**.

Releases whose version has a suffix, such as `v1.1.0-beta.1`, are **prereleases**. They are for testing and may be unstable. The **nightly** prerelease is rebuilt each night from the newest code.

lwnchr checks GitHub for a newer version and your galleries for plugin updates, and shows a banner at the bottom of the sidebar. Choose stable releases, nightly builds or no checks in **Settings → General**. It links to the download page and never installs anything by itself.

## Using lwnchr

On first start, setup walks you through five steps: language, theme and accent color, the game services to scan, the metadata providers to use, a short tour, and your first shortcut. Run it again from **Settings**. The walkthrough then shows each part of the window on the window itself. Start it from the end of setup, **Help** or **Settings → General**.

Press <kbd>N</kbd> or **+** to add a shortcut. Give it a name and a path. If you leave **Image** empty, lwnchr fetches the artwork when you save.

| To launch | Use this path |
| --- | --- |
| A Steam game | `steam://rungameid/<appid>`. The app id is the number in the game's store URL. |
| An Epic game | `com.epicgames.launcher://apps/<id>?action=launch`. Copy it from a desktop shortcut made by the Epic launcher. |
| A program | `/path/to/game` or `C:\Games\game.exe` |
| Anything else | Any file or URL. It opens with your system's default app. |

**Keyboard**

| Key | Action |
| --- | --- |
| <kbd>↑</kbd> <kbd>↓</kbd> | Select a shortcut |
| <kbd>Enter</kbd> | Launch it |
| <kbd>N</kbd> | New shortcut |
| <kbd>/</kbd> or <kbd>Ctrl</kbd>+<kbd>F</kbd> | Search |
| <kbd>F</kbd> | Add the selected game to favorites, or remove it |
| <kbd>D</kbd> | Close or open the details panel |
| <kbd>B</kbd> | Big screen |
| <kbd>F11</kbd> | Fullscreen |
| <kbd>Esc</kbd> | Cancel a launch, close the panel, or leave delete mode |

Change these keys, and the ones of big screen, in **Settings → Keyboard**.

### Platform libraries

Click **Scan libraries** in the sidebar. Each enabled library plugin looks in these places:

| Platform | Where it looks |
| --- | --- |
| Steam | Every Steam library folder (`libraryfolders.vdf`). This includes Flatpak Steam on Linux. |
| Epic | Epic Games Launcher manifests (Windows), and Heroic's Legendary install list. |
| GOG | GOG Galaxy registry entries (Windows), and Heroic's GOG install list. |
| Heroic | Amazon Prime Gaming games and sideloaded apps in Heroic. |
| Lutris | The games installed in Lutris, native or Flatpak, with their titles and playtime (Linux only). |
| itch.io | Games installed with the itch app, with the program it would start and its playtime. |
| Battle.net | Blizzard games, from their uninstall entries (Windows only). |
| Xbox | PC Game Pass and Microsoft Store games: GDK games and older UWP games with Xbox services (Windows only). |

The games it found show in a grid for each platform. Select the ones you want and press **Import**. Artwork is fetched for each one. Use a plugin's **Settings** button to add folders it should also search.

The **Stats** tab shows the playtime lwnchr tracked and, next to it, the playtime Steam, Heroic, Lutris or the itch app recorded for the game.

### Emulators

The built-in **Emulators** plugin lists the emulators lwnchr supports and finds the installed ones, Flatpaks and RetroArch cores included. Another emulators plugin adds its own to the same lists.

1. In **Settings → Emulators**, pick an emulator and click **Add**. Installed ones already have their path, and also show under a shortcut's **Run with**, so you can skip this step for them.
2. Browse to the executable if lwnchr didn't find it, and adjust the arguments. `{rom}` is replaced by the shortcut's path.
3. Create a shortcut whose path is the ROM or disc image, and choose the emulator under **Run with**.

To enter a Flatpak emulator by hand, set the executable to `flatpak` and put `run <app id>` before the arguments. For example: `run org.DolphinEmu.dolphin-emu -b -e "{rom}"`.

### Proton and Wine (Linux)

lwnchr detects these compatibility tools:
- system Wine
- Proton builds installed by Steam
- tools in `compatibilitytools.d`, such as GE-Proton

Choose a default in **Settings → Compatibility**, or override it in a shortcut's **Compatibility** field. Each shortcut gets its own Wine prefix under lwnchr's data folder.

**Proton profiles** (in **Settings**) save a Proton or Wine build together with how to run it:

- switches for common options: FPS overlay, native Wayland, NVIDIA DLSS, OpenGL instead of Vulkan, esync and fsync, large address aware, logging
- a wrapper such as `gamemoderun`, `mangohud` or `gamescope -f --`
- extra game arguments
- a shared prefix, by name or full path, instead of one per game
- any other variables, as `KEY=value` lines

Pick a profile wherever you pick a compatibility tool. **Duplicate** makes a variant of an existing profile. If [`umu-run`](https://github.com/Open-Wine-Components/umu-launcher) is installed, it runs Proton with the Steam runtime. Otherwise lwnchr calls `proton run` directly.

### Achievements and trophies

The **Achievements** tab of a game (**Trophies** for PS3 games in RPCS3) syncs the first time you open it, and again with **Sync**. lwnchr asks each achievements plugin, starting with the one for the game's platform:

- **Steam** reads the achievement cache Steam keeps on this computer. No account needed.
- **Steam Web API** adds rarity and works for games this computer never ran. Configure it with a [Web API key](https://steamcommunity.com/dev/apikey) and your Steam ID; your profile's game details must be public.
- **RetroAchievements** matches emulated games by name with the games on your [RetroAchievements](https://retroachievements.org/) account. Configure it with your username and web API key.
- **RPCS3 trophies** reads the trophies RPCS3 saved, matched by game name. Set the RPCS3 folder if it isn't in the usual place.
- **Xbox network** uses [OpenXBL](https://xbl.io/) with your xbl.io API key.
- **GOG** reads the GOG achievements Heroic loaded when you opened the game in Heroic.
- **Epic Games achievements** reads the Epic Games Store's achievement list and rarity. Your unlocks show when your Epic profile shares achievements publicly; it uses the account Heroic signed in with, or the account id you enter.

The plugins that need an account do nothing until you fill in their **Settings**. You can also tick an achievement yourself or add one with **Add manually**. lwnchr warns you first and labels them **Manually set**, because no platform checked them. **Undo** puts back the synced value.

### Languages

Pick the interface language in **Settings → General**. **Settings → Languages** shows each language with how much of lwnchr it covers. **Duplicate** one to translate it, or install more from a gallery. Missing strings show in English.

A game's **Language** field sets `LANG`, `LC_ALL` and `LANGUAGE` for programs lwnchr starts, including Wine, Proton and emulators, and picks the language of its achievement names. Steam and Epic links ignore it: those apps use their own language setting.

### Themes and plugins

Open **Settings** from the sliders button in the toolbar. It fills the window; <kbd>Esc</kbd> or **Back to library** closes it.

> [!WARNING]
> **Third-party plugins.** Plugins, themes and language packs that don't ship with lwnchr are made by third parties. The lwnchr developers don't review, control or endorse them, and aren't responsible for any damage, data loss, malware, security problem or legal issue that comes from installing or using them. lwnchr does not endorse piracy: don't use lwnchr or its plugins to get, run or share games or software you have no right to use. Install and use third-party plugins at your own risk.

- **Plugins:** turn plugins on or off, open the **Settings** each card has, or open their code with **Edit**. Editing a built-in plugin saves your own copy, and **Reset to built-in** removes it. **New plugin** starts from a template.
- **Themes:** set the accent color and a wallpaper (the theme's, your own image or none), and pick a theme, or **Duplicate** one and edit its JSON. Turn on **Bar of tabs instead of the sidebar** for a simpler window with only the main pages, where platforms and app categories are filters. A theme can choose either one, arrange the window in any order, move the toolbar to any edge, pick, order and add tabs, redraw the icons and restyle everything with CSS. If a theme breaks the window, press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> to go back to Dark. The **Big screen** tab picks the layout of big screen.
- **Languages:** see above.
- **Metadata providers:** Steam Store, Epic Games Store, CheapShark and Wikipedia are plugins too, and SteamGridDB, IGDB and RAWG add artwork and details for any game once you enter a free API key. Pick the store region for prices in **Settings**. They fetch artwork, descriptions, the Explore charts and search, the Steam games in **Not installed**, player counts and prices. Turn one off and lwnchr stops asking that service for anything new (artwork it saved before still loads from its image host). When none is on, **Explore** and **Not installed** show a warning, and **Not installed** also warns when no game service is on.
- **Offers:** three plugins, each with its own tab in **Offers**.
  - **Game giveaways** lists games given away on Epic, Steam, GOG, itch.io and more, and Epic's next ones, mystery games included. Epic publishes no terms for its list of free games; the plugin's settings turn it off. It also links to the games for Prime members on Amazon Luna. Amazon forbids automated requests, so lwnchr requests nothing from it and doesn't list them.
  - **Gear and other giveaways** links to the official giveaway pages of ASUS ROG, Acer, Razer, MSI, Lenovo Legion, Alienware Arena, Corsair and SteelSeries, and lists free DLC and in-game items. Those brands don't allow or answer automated requests, so lwnchr requests nothing from them and doesn't list their prize draws.
  - **Game deals** lists PC discounts and compares a game's price between shops. PlayStation, Microsoft and Nintendo forbid programs from reading their stores, so for consoles it shows links to the game in each store instead of prices.
- **Steam data:** the plugin behind the **Database** tab and the Steam facts next to a game's description. It isn't affiliated with SteamDB, and reads the same kind of data from Steam, the SteamCMD API and SteamSpy. Its **Settings** turn the last two off.
- **Emulators:** the plugin behind **Settings → Emulators** and **Run with**. It looks for emulators in the usual folders and reads nothing else.
- **Installed apps:** the plugin behind the **Apps** tab and its sidebar section. It lists the apps in the Linux application menu, the Windows Start menu or the macOS Applications folders, with categories, and shows icons from your icon theme on any Linux desktop or the programs' own icons on Windows. Its settings change the size of the tiles in the grid, and name another icon theme or an icon pack folder.
- **Advanced statistics:** a plugin you can add from the gallery; it doesn't ship with lwnchr, because recording what you play should be your choice. It adds a **Statistics** tab (playtime by day, game, genre and platform, habits, streaks, new games in your store libraries) and a **Wrapped** of your year every 1 December. Before it installs, lwnchr shows its data usage policy and asks you to accept it. Everything stays on your computer, and **Delete its data** on its card erases it.
- **Gallery:** browse and install plugins, themes and languages from galleries. The [default gallery](https://github.com/ChoiceZero/lwnchr-plugins) is listed out of the box. Paste a GitHub repository link, or an https link to a web folder with a `gallery.json`, to add another one. Plugins, themes, big screen themes and languages each have their own tab.
- **Install links:** the [gallery site](https://choicezero.github.io/lwnchr-plugins/) lists the default gallery's plugins and themes, and its **Add to lwnchr** buttons open lwnchr with an `lwnchr://install` link. lwnchr shows what the link installs, from where and with which access, and installs nothing until you confirm. Links to any other gallery work too, with a warning that it is third-party. The Windows installer, the .deb, the AppImage (once it has run) and the macOS app register `lwnchr://` links; the portable Windows .exe doesn't.
- **Data:** **Export** saves your library (shortcuts, collections, playtime, achievements, price history), settings, plugin settings and the plugins, themes and languages you installed to one `.json` file. API keys and other secret plugin settings stay out unless you tick **Include API keys and passwords**. **Import** shows what a file holds, then **Merge** (adds what isn't here yet) or **Replace** (swaps in the file's library and settings, after saving the current one as `library-before-import.json`).
- **Compatibility checks:** each plugin card lists errors and warnings, from its manifest and code (missing permissions, sandbox-blocked browser APIs, hooks that never run) and from its runs (refused requests, failures, slow or unusable results). **Check** runs them again; installs and editor saves run them too. Plugins are also checked against each other: a plugin's `requires` must be installed, on and new enough, plugins it `conflicts` with must be off, and the card warns when two library plugins scan the same platform or two metadata providers share a hook and priority. A plugin whose requirements aren't met, or that conflicts with a plugin that is on, doesn't run until that's fixed, and turning on a conflicting plugin offers to turn the other one off. Plugins lwnchr can't run (an unknown type, a broken `plugin.json`, a newer `minAppVersion` or another system) show as **Unsupported** with the reason; older `plugin.json` shapes it can still read are converted, with a warning to update the plugin.

Every plugin and theme states its version, author, description, license and repository. Plugins run in a sandboxed frame that can't reach lwnchr's window, storage or the network. They can only make the requests their card lists: read files, read the Windows registry, or fetch JSON from named hosts. The theme and plugin formats and the plugin API are documented in the [default gallery's README](https://github.com/ChoiceZero/lwnchr-plugins#readme). Your plugins, themes and languages are saved next to `library.json`, in `plugins/`, `themes/` and `langs/`.

The in-app **Help** page (the **?** button) covers troubleshooting.

**Good to know**

- Playtime is tracked only for programs lwnchr starts itself, including emulators and Proton or Wine games. Steam, Epic, Heroic and Xbox links count as launches but get no playtime.
- Price history starts empty. lwnchr records the price of your Steam games once a day while it is open, because Steam publishes no past prices and SteamDB lets no program read its own. The **Price** tab links to SteamDB for older prices.
- Your library is saved in `library.json`:
  - Linux: `~/.local/share/io.github.choicezero.lwnchr/`
  - Windows: `%APPDATA%\io.github.choicezero.lwnchr\`

  Versions before the move to Tauri used `~/.config/lwnchr/` or `%APPDATA%\lwnchr\`. lwnchr copies that library to the new folder the first time it starts and leaves the old file in place.
- Found a bug? Use **About → Report a bug**. It opens a pre-filled GitHub issue with your versions, and nothing is sent until you submit it. What changed in each version is in [CHANGELOG.md](src/CHANGELOG.md) and on the in-app **Changelog** page.

## Privacy and data sources

lwnchr has no account, analytics or telemetry. The update check asks GitHub which releases exist and your galleries which plugins have updates, unless you turn it off. To fetch artwork and stats, its metadata provider plugins send a shortcut's name or Steam app id to these services. lwnchr asks each one only while its plugin is on; artwork saved earlier keeps loading from where it was found:

- [Steam Store and Steam Web API](https://store.steampowered.com/) (Valve): artwork, descriptions, prices, player counts, and your wishlist. Opening the **Wishlist** tab sends Steam the SteamID that signed in last on this computer, or the one you enter; turn off the **Steam wishlist** plugin to stop it.
- [CheapShark](https://www.cheapshark.com/): prices by store, the lowest recorded price, the PC deals in **Offers**, and the Epic Games Store's games in **Explore**. lwnchr sends what you search for in both. Its prices are in US dollars. Links to its deals go through CheapShark, as it asks.
- [GamerPower](https://www.gamerpower.com/) and [itch.io](https://itch.io/): giveaways and sales, when you open **Offers**. lwnchr sends nothing about you.
- [SteamCMD API](https://www.steamcmd.net/) and [SteamSpy](https://steamspy.com/): depots, branches and owner estimates for the **Database** tab and a Steam game's details. lwnchr sends the Steam app id when a game's details show, which includes the first game in your library when lwnchr starts. Turn either one off in the **Steam data** plugin's settings. Nothing is requested from SteamDB, which doesn't allow it; lwnchr only links to it.
- [Epic Games Store](https://store.epicgames.com/): the week's free games for **Explore**, and the next ones for **Offers**. lwnchr sends your store region.
- [Wikipedia](https://www.wikipedia.org/): descriptions (CC BY-SA 4.0) and freely licensed images. Each image keeps its own license.
- [SteamGridDB](https://www.steamgriddb.com/), [IGDB](https://www.igdb.com/) (through Twitch) and [RAWG](https://rawg.io/): artwork and details, only when you turn on their plugin and enter your key. lwnchr sends your key and the game's name.
- [GitHub](https://github.com/) (`raw.githubusercontent.com`): plugin galleries, for the update check and when you open the **Gallery** tab or install from it.
- [Steam Web API](https://steamcommunity.com/dev), [RetroAchievements](https://retroachievements.org/) and [OpenXBL](https://xbl.io/): achievements, only when you turn on their plugin and enter your key or token. lwnchr sends your key, account name and the game you sync.
- [Epic Games Store](https://store.epicgames.com/): achievements for your Epic games. Opening an Epic game's **Achievements** tab sends the game's store id and your Epic account id (the one Heroic signed in with, or the one you enter); turn off the Epic Games achievements plugin to stop it.

**Not installed** finds what you own from local files only: Steam's library cache and `localconfig.vdf`, and Heroic's Epic and GOG library caches. Showing the Steam games then takes an online lookup of their names and artwork, so the Steam list is empty when that lookup fails. Steam has no offline list of owned games, so the Steam list can include free games you've played and miss games you never opened on this computer. **Explore** searches send your search text to Steam and CheapShark.

## Build from source

Requires Node.js 22 or newer, a stable [Rust](https://rustup.rs) toolchain, and the [Tauri prerequisites](https://tauri.app/start/prerequisites/) for your system. On Debian or Ubuntu that is `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`.

```sh
git clone https://github.com/ChoiceZero/lwnchr.git
cd lwnchr
npm install
npm run dev     # run in development
npm test        # run the tests
npm run build   # package into src-tauri/target/release/bundle/
```

`npm run build` makes an AppImage, a .deb and an .rpm on Linux, an NSIS installer on Windows, and an .app and .dmg on macOS (needs the Xcode command line tools).

## Releasing

Releases are built by [GitHub Actions](.github/workflows/release.yml) on Windows, Linux and macOS. To publish one, push a version tag:

```sh
git tag v1.1.0 && git push origin v1.1.0               # release
git tag v1.2.0-beta.1 && git push origin v1.2.0-beta.1 # prerelease
```

The workflow then does four things in order:

1. Sets the app version from the tag.
2. Runs the tests.
3. Packages the app for Windows (installer and portable .exe), Linux (AppImage, .deb, .rpm and portable .tar.gz) and macOS (universal .dmg).
4. Publishes a GitHub release with generated notes. Tags with a `-` suffix are marked as prereleases.

To test the packages without publishing, run the **Release** workflow by hand from the Actions tab. It uploads every package as a build artifact and skips the release.

Every night, if `main` changed, the same workflow replaces the `nightly` prerelease with a build of `main`, versioned like `1.0.1-nightly.202612210317`. Run it by hand on `main` with **Publish as the nightly release** ticked to do it at once.

## Disclaimer

Plugins, themes and language packs that don't ship with lwnchr are made by third parties. The lwnchr developers don't review, control or endorse them, and aren't responsible for any damage, data loss, malware, security problem or legal issue that comes from installing or using them. lwnchr does not endorse piracy: don't use lwnchr or its plugins to get, run or share games or software you have no right to use. Install and use third-party plugins at your own risk.

lwnchr launches games and programs you already have. It doesn't download, unlock or crack anything.

## AI use

lwnchr is built with AI assistance. Much of its code and documentation was written with Claude (Anthropic) in [Claude Code](https://claude.com/claude-code), under the maintainer's direction. Commits made this way carry a `Co-Authored-By: Claude` line.

## Contributing

Bug reports, translations and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).

## Support

lwnchr is free and always will be. If it's useful to you, you can support its development:

<a href="https://buymeacoffee.com/choicezero"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-ffdd00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

Copyright © 2026 Unax Martinez Llorente ([ChoiceZero](https://github.com/ChoiceZero)).

lwnchr is free software. You can redistribute it and/or modify it under the terms of the [GNU General Public License](LICENSE), version 3 or (at your option) any later version. It comes with **no warranty**. The licenses of the open-source libraries in it are in the app, under **About → Licenses**.

©2026 Valve Corporation. Steam and the Steam logo are trademarks and/or registered trademarks of Valve Corporation in the U.S. and/or other countries. Epic Games and Fortnite are trademarks of Epic Games, Inc. GOG.com is a trademark of CD PROJEKT S.A. Xbox is a trademark of the Microsoft group of companies. PlayStation is a trademark of Sony Interactive Entertainment Inc. Nintendo, Battle.net, itch.io and all other trademarks, game names and artwork belong to their respective owners. lwnchr is not affiliated with or endorsed by any of them. Platform logos come from [Simple Icons](https://simpleicons.org) (CC0 1.0).
