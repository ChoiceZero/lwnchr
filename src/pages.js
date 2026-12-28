'use strict';
/* global S, t, esc, svg, LW, renderPanel, languages, Ext, withKeys, learnBtns */
// Static pages for the side panel: About, Help, Legal and first-run Setup.

const DEV = {
  name: 'Unax Martinez Llorente',
  handle: 'ChoiceZero',
  github: 'https://github.com/ChoiceZero',
  repo: 'https://github.com/ChoiceZero/lwnchr',
  coffee: 'https://buymeacoffee.com/choicezero',
  year: 2026,
};
const DOCS = 'https://choicezero.github.io/lwnchr/docs/getting-started.html';
const ACCENTS = ['#5e6ad2', '#4ea7fc', '#4cb782', '#f2994a', '#e5679a'];

const PAGE = {
  en: {
    about: 'About', help: 'Help', legal: 'Legal', setup: 'Setup',
    tagline: 'A quiet launcher for games and apps.',
    developer: 'Developer', devBy: 'Designed and built by',
    support: 'Support lwnchr', supportText: 'lwnchr is free and open source. If it saves you a few clicks, you can buy me a coffee.',
    coffee: 'Buy me a coffee', links: 'Links', source: 'Source code', releases: 'Releases',
    changelog: 'Changelog', bug: 'Report a bug',
    bugIntro: 'Found something broken? Describe it here and lwnchr opens a pre-filled issue on GitHub, with your app and system versions attached.',
    bugTitle: 'Title', bugWhat: 'What happened, and what did you expect?', bugSteps: 'Steps to reproduce', bugSystem: 'System',
    bugCopy: 'Copy report', bugCopied: 'Copied to the clipboard', bugOpen: 'Open on GitHub',
    bugPrivacy: 'Nothing is sent automatically. You review the issue on GitHub, and you need a GitHub account to submit it.',
    legalText: 'lwnchr is free software under the GPL-3.0-or-later, with no warranty. The GPL and the licenses of the open-source libraries in lwnchr come with the app.', legalMore: 'Trademarks, data sources and privacy', licenses: 'Licenses',
    license: 'Licensed under GPL-3.0-or-later.', runSetup: 'Run setup again',
    welcome: 'Welcome to lwnchr', welcomeText: 'Pick a language, a theme and an accent color. You can change them later in Settings.',
    skip: 'Skip', addFirst: 'Add first shortcut', next: 'Next', back: 'Back', finish: 'Done',
    servicesTitle: 'Game services', servicesText: 'Game services find the games you installed and the ones you own. Turn on the ones you use. They read files on this computer and send nothing.',
    metaTitle: 'Metadata providers', metaText: 'Metadata providers fetch artwork, descriptions, prices and the store charts. Without one, new shortcuts get no artwork and Explore stays empty.',
    metaPrivacy: 'Each provider gets the names of your shortcuts and your store searches. Turn them all off to keep lwnchr offline.',
    tourTitle: 'Find your way', tourText: 'Ten things worth knowing before you start. The walkthrough shows most of them on the window itself: it closes setup, which you can run again from Settings.',
    tourLibrary: 'Library', tourLibraryText: 'Your games and shortcuts. Press <kbd>N</kbd> or drop a file on the window to add one, and <kbd>Enter</kbd> to start the selected one. A 3-second countdown runs first, and <kbd>Esc</kbd> cancels it.',
    tourScan: 'Scan libraries', tourScanText: 'Finds the games installed from Steam, Epic, GOG and the other services you turned on. You choose which ones to import, and it changes nothing in those launchers.',
    tourDetails: 'Details', tourDetailsText: 'Select a game to see its description, playtime, price and achievements at the side. <b>Edit</b> changes its name, artwork, path and how it runs. <kbd>D</kbd> closes and opens the panel.',
    tourTags: 'Favorites and collections', tourTagsText: 'Star a game to make it a favorite, or press <b>Add to collection</b> in its details. The tabs above your games show each group.',
    tourStore: 'Not installed and Explore', tourStoreText: 'Games you own but haven\'t installed, and what is popular in the stores right now. <b>Wishlist</b> and <b>Offers</b> show what you want and what is on sale.',
    tourApps: 'Apps', tourAppsText: 'The programs installed on this computer, by category or by your own tags. Click one to start it.',
    tourBig: 'Big screen', tourBigText: 'Press <kbd>B</kbd> to show your library in large type for a TV or handheld. It works with a controller, the arrow keys or the mouse, and has its own themes.',
    tourPlugins: 'Themes and plugins', tourPluginsText: 'Themes change colors and layout. Plugins add stores and services. Get more of both in <b>Settings → Gallery</b>.',
    tourKeys: 'Keys', tourKeysText: 'Press <kbd>/</kbd> to search, the arrow keys to move and <kbd>Esc</kbd> to go back. <b>Help</b> lists every key, and <b>Settings → Keyboard</b> changes them.',
    tourData: 'Your data', tourDataText: 'Everything stays on this computer, with no account. <b>Settings → Data</b> saves your library, settings and plugins to one file, for a backup or another computer.',
    walk: 'Walkthrough and documentation', walkStart: 'Start the walkthrough', webDocs: 'Read the documentation online',
    walkHello: 'A look around', walkHelloText: 'This shows you the parts of the window, one at a time. Press <b>Next</b> or <kbd>→</kbd> to go on, <kbd>←</kbd> to go back and <kbd>Esc</kbd> to leave.',
    walkNav: 'The way around', walkNavText: 'Every page of lwnchr opens from here: your library, the stores, your apps and what your plugins add. You can also show one platform\'s games only, such as Steam\'s.',
    walkScan: 'Bring in your games', walkScanText: 'Finds the games installed on this computer. Select the ones you want and press <b>Import</b>: lwnchr gets their artwork for you. Scan again after you install something new.',
    walkAdd: 'Add anything else', walkAddText: 'Press <kbd>N</kbd> or this button to add a game, a program, an emulator\'s ROM or a link by hand. Dropping files on the window works too. Leave <b>Image</b> empty and lwnchr looks for the artwork.',
    walkList: 'Your library', walkListText: 'Click a game to see its details, or move with the arrow keys. <kbd>Enter</kbd> or the play button starts it after 3 seconds, and <kbd>Esc</kbd> cancels. The star makes it a favorite, and so does <kbd>F</kbd>.',
    walkFind: 'Find and arrange', walkFindText: 'Press <kbd>/</kbd> to search by name. The menus next to it group and sort your games, by last played or most played for example. The last two buttons switch between a list and a grid.',
    walkTabs: 'Favorites, collections and hidden games', walkTabsText: 'These tabs narrow the library down. Collections are your own groups, such as Co-op: make one with <b>Add to collection</b> in a game\'s details. Games you hide move to <b>Hidden</b>.',
    walkPanel: 'Details', walkPanelText: 'The selected game shows here: its description, your playtime, its price in the stores and its achievements. <b>Edit</b> changes everything about it, such as its artwork, its emulator or its Proton version. <kbd>D</kbd> closes and opens this panel.',
    walkOwned: 'Not installed', walkOwnedText: 'The games you own on Steam, Epic and other stores but haven\'t installed, with their DLC in a tab of its own.',
    walkExplore: 'Explore', walkExploreText: 'What is trending and most played in the stores now. Search it for any game, and press <b>Add to library</b> to keep one you own somewhere else.',
    walkWish: 'Wishlist', walkWishText: 'The games on your Steam wishlist, when your profile\'s game details are public, and the ones you add from <b>Explore</b>.',
    walkOffers: 'Offers', walkOffersText: 'Games given away or on sale in many shops, with how long each offer lasts. You can also compare a game\'s price between shops.',
    walkApps: 'Apps', walkAppsText: 'The programs installed on this computer, by category. Click one to start it, and give it tags to group them your way.',
    walkBig: 'Big screen', walkBigText: 'Your library in large type, for a TV or handheld. Open it with this button or <kbd>B</kbd>, and use a controller, the arrow keys or the mouse.',
    walkSettings: 'Settings', walkSettingsText: 'Themes, plugins, languages, emulators and more. <b>Keyboard</b> changes the keys, <b>Gallery</b> has more themes and plugins, and <b>Data</b> saves everything to one file.',
    walkHelp: 'That is all', walkHelpText: 'Help answers the common questions: which paths work, emulators, Proton and what to do when a game doesn\'t start. You can start this walkthrough again from there.',
    readyTitle: 'All set', readyText: 'Scan your game services to import what you have, or add a game or app by hand. Everything here is also under Settings.',
    helpBody: `
      <h3>Getting started</h3>
      <p>Press <kbd>N</kbd> or <b>+</b> to add a shortcut. Give it a name and a path. Leave <b>Image</b> empty, and lwnchr fetches artwork and a description when you save.</p>
      <h3>Paths that work</h3>
      <dl class="kv">
        <dt>Steam</dt><dd><code>steam://rungameid/730</code>: the number is the app id from the game's store URL.</dd>
        <dt>Epic</dt><dd><code>com.epicgames.launcher://apps/…?action=launch</code>: copy it from a desktop shortcut made by the Epic launcher.</dd>
        <dt>Program</dt><dd><code>/path/to/game</code> or <code>C:\\Games\\game.exe</code></dd>
        <dt>Other</dt><dd>Any other file or link opens with your system's default app.</dd>
      </dl>
      <h3>Keyboard</h3>
      <dl class="kv">
        <dt><kbd>↑</kbd> <kbd>↓</kbd></dt><dd>Select a shortcut</dd>
        <dt><kbd>Enter</kbd></dt><dd>Launch it after a 3-second countdown</dd>
        <dt><kbd>N</kbd></dt><dd>New shortcut</dd>
        <dt><kbd>/</kbd> <kbd>Ctrl</kbd>+<kbd>F</kbd></dt><dd>Search. <kbd>Esc</kbd> clears it, <kbd>Enter</kbd> selects the first match.</dd>
        <dt><kbd>F</kbd></dt><dd>Add the selected game to favorites, or remove it</dd>
        <dt><kbd>D</kbd></dt><dd>Close or open the details panel</dd>
        <dt><kbd>B</kbd></dt><dd>Big screen, for a TV or handheld. Works with a controller, the arrow keys or the mouse.</dd>
        <dt><kbd>F11</kbd></dt><dd>Fullscreen</dd>
        <dt><kbd>Esc</kbd></dt><dd>Cancel a launch, close the panel or leave delete mode</dd>
      </dl>
      <p>Change these keys, and the ones of big screen, in <b>Settings → Keyboard</b>.</p>
      <h3>Programs, views and collections</h3>
      <p>Drop files on the window to add executables yourself, or click <b>Add a program manually</b> in <b>Scan libraries</b>. Switch between list and grid with the buttons above the list. Press <b>Add to collection</b> in a game's details to group games. The tabs above the list show all games, your favorites, your collections and the games you hid, for the library open in the sidebar. To add a game you own in another store, such as GOG, search for it in <b>Explore</b>, open its details and press <b>Add to library</b>. Then choose its <b>Store</b> and the program that starts it.</p>
      <h3>Platform libraries</h3>
      <p>Click <b>Scan libraries</b> in the sidebar to find installed games from Steam, the Epic Games Launcher, GOG Galaxy, the Xbox app (Windows only) and Heroic. Select the ones you want in the grid and press <b>Import</b>. The sidebar then filters your list by platform.</p>
      <h3>Themes and plugins</h3>
      <p>Open <b>Settings</b> from the sliders button, then <b>Plugins</b>. Each platform scan is a plugin you can turn off, configure or edit. So is each metadata provider: Steam Store, Wikipedia, the Epic Games Store and CheapShark fetch artwork, descriptions, prices and the store charts. With all of them off, lwnchr stays offline, and Not installed and Explore say what is missing. Themes change colors and the layout. Install more from the <b>Gallery</b> tab. If a theme breaks the window, press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> to go back to Dark. <b>Settings → Data</b> exports your library, settings and add-ons to one file and imports them again, on this computer or another.</p>
      <h3>Achievements and trophies</h3>
      <p>The <b>Achievements</b> tab of a game syncs them from the first plugin that knows the game: Steam (from this computer, or with a Web API key), RetroAchievements, RPCS3 trophies or the Xbox network. Turn the ones that need an account on and fill in <b>Settings</b> on their cards in <b>Settings → Plugins</b>. You can also tick achievements yourself or add your own. Those are labelled <b>Manually set</b>, because no platform has verified them.</p>
      <h3>Languages</h3>
      <p>Pick the interface language in <b>Settings</b>, and install or write language packs in the <b>Languages</b> tab. A game's own <b>Language</b> field sets the language of programs lwnchr starts (Wine, Proton and emulators included) and of its achievement names.</p>
      <h3>Emulators</h3>
      <p>Add an emulator in <b>Settings → Emulators</b>. The list comes from emulators plugins: the built-in <b>Emulators</b> one, and any you install. An installed emulator comes with its path; for the others, browse to the executable. <code>{rom}</code> is replaced by the shortcut's path. Then set a shortcut's path to the game file and choose the emulator under <b>Run with</b>, which also offers the installed emulators you haven't added. To enter a Flatpak by hand, use <code>flatpak</code> as the executable and put <code>run &lt;app id&gt;</code> before the arguments.</p>
      <h3>Proton and Wine (Linux)</h3>
      <p>lwnchr finds Wine and every Proton build installed by Steam or placed in <code>compatibilitytools.d</code>, such as GE-Proton. Set a default in <b>Settings → Compatibility</b>, or override it per shortcut. Each shortcut gets its own prefix. If <code>umu-run</code> is installed, lwnchr uses it to run Proton.</p>
      <h3>Stats and prices</h3>
      <p>Playtime is measured only for programs lwnchr starts itself. Steam and Epic links add to the launch count only. For Steam titles, player counts and store prices come from Steam and CheapShark. lwnchr records their prices on this computer once a day while it is open, and Price history shows them.</p>
      <h3>Troubleshooting</h3>
      <p><b>Wrong artwork?</b> Edit the shortcut and press <b>Fetch</b>, or paste your own image path or URL. A <code>steam://</code> path always gives an exact match.</p>
      <p><b>Won't start?</b> Check the path. On Linux the file must be executable (<code>chmod +x</code>).</p>
      <p><b>Your library</b> is saved in <code>{lib}</code>.</p>`,
    legalBody: `
      <h3>License</h3>
      <p>Copyright © {year} {dev}.</p>
      <p>lwnchr is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.</p>
      <p>It is distributed in the hope that it will be useful, but <b>without any warranty</b>; without even the implied warranty of merchantability or fitness for a particular purpose. See the {gpl} for details.</p>
      <h3>Third-party plugins</h3>
      <p>Plugins, themes and language packs that don't ship with lwnchr are made by third parties. The lwnchr developers don't review, control or endorse them, and aren't responsible for any damage, data loss, malware, security problem or legal issue that comes from installing or using them. lwnchr does not endorse piracy: don't use lwnchr or its plugins to get, run or share games or software you have no right to use. Install and use third-party plugins at your own risk.</p>
      <h3>Trademarks</h3>
      <p>©{year} Valve Corporation. Steam and the Steam logo are trademarks and/or registered trademarks of Valve Corporation in the U.S. and/or other countries. Epic Games and Fortnite are trademarks of Epic Games, Inc. GOG.com is a trademark of CD PROJEKT S.A. Xbox is a trademark of the Microsoft group of companies. PlayStation is a trademark of Sony Interactive Entertainment Inc. Nintendo, Battle.net, itch.io and all other trademarks, game names, artwork and descriptions belong to their respective owners. lwnchr is not affiliated with or endorsed by any of them.</p>
      <p>Platform logos come from Simple Icons (CC0 1.0) and are shown only to identify each store.</p>
      <h3>Data sources</h3>
      <dl class="kv">
        <dt>Steam</dt><dd>Artwork, descriptions, prices, player counts and your wishlist from the Steam Store and Steam Web API (Valve).</dd>
        <dt>CheapShark</dt><dd>Store prices, lowest recorded price, the PC deals in Offers, and the Epic Games Store's games in Explore.</dd>
        <dt>GamerPower</dt><dd>Giveaways in Offers, from <a href="https://www.gamerpower.com">GamerPower.com</a>.</dd>
        <dt>itch.io</dt><dd>Sales and games at 100% off in Offers, from its public RSS feeds.</dd>
        <dt>SteamCMD API, SteamSpy</dt><dd>Depots, branches and owner estimates for Steam games, from the Steam data plugin. lwnchr isn't affiliated with SteamDB and requests nothing from it.</dd>
        <dt>Epic Games</dt><dd>Its current and next free games, and achievements for your Epic games.</dd>
        <dt>Wikipedia</dt><dd>Descriptions under CC BY-SA 4.0. Only freely licensed images are used, and each keeps its own license; see the article.</dd>
        <dt>SteamGridDB, IGDB, RAWG</dt><dd>Artwork and details, only once you enter your key.</dd>
        <dt>Steam Web API, RetroAchievements, OpenXBL</dt><dd>Achievements, only once you enter your account details.</dd>
      </dl>
      <h3>Privacy</h3>
      <p>lwnchr has no account, analytics or telemetry. Your library stays on this computer. To fetch data, lwnchr sends a shortcut's name, a Steam app id or your store search to the services above. Opening the Achievements tab of an Epic game also sends Epic your Epic account id: the one Heroic signed in with, or the one you enter. Their privacy policies apply. The update check asks GitHub which releases exist and your galleries which plugins have updates; turn it off in Settings. Statistics are only recorded, on this computer, if you add a statistics plugin and accept its data usage policy.</p>
      <h3>Open-source components</h3>
      <p>Built with Tauri (MIT or Apache-2.0) and hundreds of Rust libraries under MIT, Apache-2.0, BSD, MPL-2.0 and other licenses that work with the GPL. <a href="#" data-page="licenses">Read them all</a>, and the full GNU GPL, inside lwnchr.</p>
      <p>Pages are drawn by your system's web view: WebKitGTK on Linux, Microsoft Edge WebView2 on Windows, WKWebView on macOS. The Linux AppImage brings its own copy of WebKitGTK, GTK, GStreamer and other libraries from Ubuntu 22.04, under the LGPL and other licenses. Their notices are in its <code>usr/share/doc</code> folder, and their source code is at <a href="https://packages.ubuntu.com/jammy/">packages.ubuntu.com</a>.</p>`,
  },
  es: {
    about: 'Acerca de', help: 'Ayuda', legal: 'Legal', setup: 'Configuración inicial',
    tagline: 'Un lanzador tranquilo para juegos y apps.',
    developer: 'Desarrollador', devBy: 'Diseñado y creado por',
    support: 'Apoya lwnchr', supportText: 'lwnchr es libre y de código abierto. Si te ahorra unos clics, puedes invitarme a un café.',
    coffee: 'Invítame a un café', links: 'Enlaces', source: 'Código fuente', releases: 'Versiones',
    changelog: 'Novedades', bug: 'Informar de un error',
    bugIntro: '¿Algo no funciona? Descríbelo aquí y lwnchr abre una incidencia rellenada en GitHub, con las versiones de la app y del sistema.',
    bugTitle: 'Título', bugWhat: '¿Qué pasó y qué esperabas?', bugSteps: 'Pasos para reproducirlo', bugSystem: 'Sistema',
    bugCopy: 'Copiar informe', bugCopied: 'Copiado al portapapeles', bugOpen: 'Abrir en GitHub',
    bugPrivacy: 'No se envía nada automáticamente. Revisas la incidencia en GitHub y necesitas una cuenta de GitHub para enviarla.',
    legalText: 'lwnchr es software libre con licencia GPL-3.0-or-later, sin garantía. La GPL y las licencias de las bibliotecas de código abierto que contiene vienen con la app.', legalMore: 'Marcas, fuentes de datos y privacidad', licenses: 'Licencias',
    license: 'Con licencia GPL-3.0-or-later.', runSetup: 'Repetir configuración inicial',
    welcome: 'Bienvenido a lwnchr', welcomeText: 'Elige un idioma, un tema y un color de acento. Puedes cambiarlos más tarde en Ajustes.',
    skip: 'Omitir', addFirst: 'Añadir primer acceso', next: 'Siguiente', back: 'Atrás', finish: 'Listo',
    servicesTitle: 'Servicios de juegos', servicesText: 'Los servicios de juegos encuentran los juegos que tienes instalados y los que posees. Activa los que uses. Leen archivos de este equipo y no envían nada.',
    metaTitle: 'Proveedores de metadatos', metaText: 'Los proveedores de metadatos obtienen imágenes, descripciones, precios y las listas de las tiendas. Sin ninguno, los accesos nuevos no tienen imagen y Explorar queda vacío.',
    metaPrivacy: 'Cada proveedor recibe los nombres de tus accesos y tus búsquedas en tiendas. Desactívalos todos para usar lwnchr sin conexión.',
    tourTitle: 'Oriéntate', tourText: 'Diez cosas que conviene saber antes de empezar. El recorrido enseña casi todas en la propia ventana: cierra la configuración inicial, que puedes repetir desde Ajustes.',
    tourLibrary: 'Biblioteca', tourLibraryText: 'Tus juegos y accesos. Pulsa <kbd>N</kbd> o suelta un archivo en la ventana para añadir uno, y <kbd>Enter</kbd> para iniciar el seleccionado. Antes hay una cuenta atrás de 3 segundos, que <kbd>Esc</kbd> cancela.',
    tourScan: 'Buscar bibliotecas', tourScanText: 'Encuentra los juegos instalados de Steam, Epic, GOG y los demás servicios que activaste. Tú eliges cuáles importar, y no cambia nada en esos lanzadores.',
    tourDetails: 'Detalles', tourDetailsText: 'Selecciona un juego para ver al lado su descripción, tiempo de juego, precio y logros. <b>Editar</b> cambia su nombre, imagen, ruta y cómo se ejecuta. <kbd>D</kbd> cierra y abre el panel.',
    tourTags: 'Favoritos y colecciones', tourTagsText: 'Marca un juego con la estrella para hacerlo favorito, o pulsa <b>Añadir a una colección</b> en sus detalles. Las pestañas sobre tus juegos muestran cada grupo.',
    tourStore: 'No instalados y Explorar', tourStoreText: 'Los juegos que tienes pero no has instalado, y lo más popular en las tiendas ahora mismo. <b>Lista de deseos</b> y <b>Ofertas</b> muestran lo que quieres y lo que está rebajado.',
    tourApps: 'Aplicaciones', tourAppsText: 'Los programas instalados en este equipo, por categoría o por tus propias etiquetas. Haz clic en uno para iniciarlo.',
    tourBig: 'Pantalla grande', tourBigText: 'Pulsa <kbd>B</kbd> para ver tu biblioteca en letra grande, para la tele o una consola portátil. Funciona con mando, flechas o ratón, y tiene sus propios temas.',
    tourPlugins: 'Temas y plugins', tourPluginsText: 'Los temas cambian los colores y la disposición. Los plugins añaden tiendas y servicios. Consigue más en <b>Ajustes → Galería</b>.',
    tourKeys: 'Teclas', tourKeysText: 'Pulsa <kbd>/</kbd> para buscar, las flechas para moverte y <kbd>Esc</kbd> para volver. <b>Ayuda</b> muestra todas las teclas, y <b>Ajustes → Teclado</b> las cambia.',
    tourData: 'Tus datos', tourDataText: 'Todo se queda en este equipo, sin cuentas. <b>Ajustes → Datos</b> guarda tu biblioteca, ajustes y plugins en un archivo, como copia de seguridad o para otro equipo.',
    walk: 'Recorrido y documentación', walkStart: 'Empezar el recorrido', webDocs: 'Leer la documentación en la web',
    walkHello: 'Un vistazo', walkHelloText: 'Esto te enseña las partes de la ventana, una a una. Pulsa <b>Siguiente</b> o <kbd>→</kbd> para seguir, <kbd>←</kbd> para volver y <kbd>Esc</kbd> para salir.',
    walkNav: 'Cómo moverte', walkNavText: 'Desde aquí se abren todas las páginas de lwnchr: tu biblioteca, las tiendas, tus aplicaciones y lo que añaden tus plugins. También puedes ver solo los juegos de una plataforma, como Steam.',
    walkScan: 'Trae tus juegos', walkScanText: 'Encuentra los juegos instalados en este equipo. Selecciona los que quieras y pulsa <b>Importar</b>: lwnchr busca sus imágenes por ti. Vuelve a buscar cuando instales algo nuevo.',
    walkAdd: 'Añade lo demás', walkAddText: 'Pulsa <kbd>N</kbd> o este botón para añadir a mano un juego, un programa, la ROM de un emulador o un enlace. También puedes soltar archivos en la ventana. Deja <b>Imagen</b> vacía y lwnchr la busca.',
    walkList: 'Tu biblioteca', walkListText: 'Haz clic en un juego para ver sus detalles, o muévete con las flechas. <kbd>Enter</kbd> o el botón de jugar lo inicia tras 3 segundos, y <kbd>Esc</kbd> lo cancela. La estrella lo hace favorito, igual que <kbd>F</kbd>.',
    walkFind: 'Busca y ordena', walkFindText: 'Pulsa <kbd>/</kbd> para buscar por nombre. Los menús de al lado agrupan y ordenan tus juegos, por ejemplo por último jugado o más jugado. Los dos últimos botones cambian entre lista y cuadrícula.',
    walkTabs: 'Favoritos, colecciones y juegos ocultos', walkTabsText: 'Estas pestañas acotan la biblioteca. Las colecciones son tus propios grupos, como Cooperativo: crea una con <b>Añadir a una colección</b> en los detalles de un juego. Los juegos que ocultas pasan a <b>Ocultos</b>.',
    walkPanel: 'Detalles', walkPanelText: 'Aquí se ve el juego seleccionado: su descripción, tu tiempo de juego, su precio en las tiendas y sus logros. <b>Editar</b> cambia todo lo suyo, como la imagen, el emulador o la versión de Proton. <kbd>D</kbd> cierra y abre este panel.',
    walkOwned: 'No instalados', walkOwnedText: 'Los juegos que tienes en Steam, Epic y otras tiendas pero no has instalado, con sus DLC en una pestaña propia.',
    walkExplore: 'Explorar', walkExploreText: 'Lo que es tendencia y lo más jugado ahora en las tiendas. Busca cualquier juego y pulsa <b>Añadir a la biblioteca</b> para guardar uno que tengas en otro sitio.',
    walkWish: 'Lista de deseos', walkWishText: 'Los juegos de tu lista de deseos de Steam, si los detalles de juegos de tu perfil son públicos, y los que añades desde <b>Explorar</b>.',
    walkOffers: 'Ofertas', walkOffersText: 'Juegos gratis o rebajados en muchas tiendas, con cuánto dura cada oferta. También puedes comparar el precio de un juego entre tiendas.',
    walkApps: 'Aplicaciones', walkAppsText: 'Los programas instalados en este equipo, por categoría. Haz clic en uno para iniciarlo, y ponle etiquetas para agruparlos a tu manera.',
    walkBig: 'Pantalla grande', walkBigText: 'Tu biblioteca en letra grande, para la tele o una consola portátil. Ábrela con este botón o con <kbd>B</kbd>, y usa un mando, las flechas o el ratón.',
    walkSettings: 'Ajustes', walkSettingsText: 'Temas, plugins, idiomas, emuladores y más. <b>Teclado</b> cambia las teclas, <b>Galería</b> tiene más temas y plugins, y <b>Datos</b> lo guarda todo en un archivo.',
    walkHelp: 'Eso es todo', walkHelpText: 'La ayuda responde a las dudas habituales: qué rutas valen, los emuladores, Proton y qué hacer si un juego no se inicia. Desde ahí puedes repetir este recorrido.',
    readyTitle: 'Todo listo', readyText: 'Escanea tus servicios de juegos para importar lo que tienes, o añade un juego o app a mano. Todo esto también está en Ajustes.',
    helpBody: `
      <h3>Primeros pasos</h3>
      <p>Pulsa <kbd>N</kbd> o <b>+</b> para añadir un acceso. Dale un nombre y una ruta. Deja <b>Imagen</b> vacía y lwnchr obtiene la imagen y la descripción al guardar.</p>
      <h3>Rutas válidas</h3>
      <dl class="kv">
        <dt>Steam</dt><dd><code>steam://rungameid/730</code>: el número es el id de la URL de la tienda.</dd>
        <dt>Epic</dt><dd><code>com.epicgames.launcher://apps/…?action=launch</code>: cópialo de un acceso directo creado por el launcher de Epic.</dd>
        <dt>Programa</dt><dd><code>/ruta/al/juego</code> o <code>C:\\Juegos\\juego.exe</code></dd>
        <dt>Otro</dt><dd>Cualquier otro archivo o enlace se abre con la app predeterminada del sistema.</dd>
      </dl>
      <h3>Teclado</h3>
      <dl class="kv">
        <dt><kbd>↑</kbd> <kbd>↓</kbd></dt><dd>Seleccionar un acceso</dd>
        <dt><kbd>Enter</kbd></dt><dd>Iniciarlo tras una cuenta atrás de 3 segundos</dd>
        <dt><kbd>N</kbd></dt><dd>Nuevo acceso</dd>
        <dt><kbd>/</kbd> <kbd>Ctrl</kbd>+<kbd>F</kbd></dt><dd>Buscar. <kbd>Esc</kbd> lo borra, <kbd>Enter</kbd> selecciona el primer resultado.</dd>
        <dt><kbd>F</kbd></dt><dd>Añadir el juego seleccionado a favoritos, o quitarlo</dd>
        <dt><kbd>D</kbd></dt><dd>Cerrar o abrir el panel de detalles</dd>
        <dt><kbd>B</kbd></dt><dd>Pantalla grande, para la tele o una consola portátil. Funciona con mando, flechas o ratón.</dd>
        <dt><kbd>F11</kbd></dt><dd>Pantalla completa</dd>
        <dt><kbd>Esc</kbd></dt><dd>Cancelar un inicio, cerrar el panel o salir del modo borrar</dd>
      </dl>
      <p>Cambia estas teclas, y las de la pantalla grande, en <b>Ajustes → Teclado</b>.</p>
      <h3>Programas, vistas y colecciones</h3>
      <p>Suelta archivos en la ventana para añadir ejecutables tú mismo, o pulsa <b>Añadir un programa manualmente</b> en <b>Buscar bibliotecas</b>. Cambia entre lista y cuadrícula con los botones sobre la lista. Pulsa <b>Añadir a una colección</b> en los detalles de un juego para agrupar juegos. Las pestañas sobre la lista muestran todos los juegos, tus favoritos, tus colecciones y los que ocultaste, de la biblioteca abierta en la barra lateral. Para añadir un juego que tienes en otra tienda, como GOG, búscalo en <b>Explorar</b>, abre sus detalles y pulsa <b>Añadir a la biblioteca</b>. Después elige su <b>Tienda</b> y el programa que lo inicia.</p>
      <h3>Bibliotecas de plataformas</h3>
      <p>Pulsa <b>Buscar bibliotecas</b> en la barra lateral para encontrar juegos instalados con Steam, Epic Games Launcher, GOG Galaxy, la app de Xbox (solo Windows) y Heroic. Selecciona los que quieras en la cuadrícula y pulsa <b>Importar</b>. La barra lateral filtra tu lista por plataforma.</p>
      <h3>Temas y plugins</h3>
      <p>Abre <b>Ajustes</b> con el botón de controles deslizantes y luego <b>Plugins</b>. Cada búsqueda de plataforma es un plugin que puedes desactivar, configurar o editar. También lo es cada proveedor de metadatos: Steam Store, Wikipedia, la Epic Games Store y CheapShark obtienen imágenes, descripciones, precios y las listas de las tiendas. Con todos desactivados, lwnchr no se conecta, y No instalados y Explorar indican qué falta. Los temas cambian los colores y la disposición. Instala más desde la pestaña <b>Galería</b>. Si un tema rompe la ventana, pulsa <kbd>Ctrl</kbd>+<kbd>Mayús</kbd>+<kbd>D</kbd> para volver al tema Dark. <b>Ajustes → Datos</b> exporta tu biblioteca, tus ajustes y tus complementos a un archivo y los vuelve a importar, en este equipo o en otro.</p>
      <h3>Logros y trofeos</h3>
      <p>La pestaña <b>Logros</b> de un juego los sincroniza desde el primer plugin que lo reconoce: Steam (desde este equipo o con una clave de la Web API), RetroAchievements, trofeos de RPCS3 o la red de Xbox. Activa los que necesitan cuenta y rellena <b>Ajustes</b> en sus tarjetas de <b>Ajustes → Plugins</b>. También puedes marcar logros tú o añadir los tuyos. Esos llevan la etiqueta <b>Puesto a mano</b>, porque ninguna plataforma los ha verificado.</p>
      <h3>Idiomas</h3>
      <p>Elige el idioma de la interfaz en <b>Ajustes</b>, e instala o crea paquetes de idioma en la pestaña <b>Idiomas</b>. El campo <b>Idioma</b> de cada juego define el idioma de los programas que inicia lwnchr (incluidos Wine, Proton y emuladores) y el de sus logros.</p>
      <h3>Emuladores</h3>
      <p>Añade un emulador en <b>Ajustes → Emuladores</b>. La lista viene de los plugins de emuladores: el incluido, <b>Emulators</b>, y los que instales. Un emulador instalado trae ya su ruta; en los demás, busca el ejecutable. <code>{rom}</code> se sustituye por la ruta del acceso. Luego pon como ruta del acceso el archivo del juego y elige el emulador en <b>Ejecutar con</b>, que también ofrece los emuladores instalados que no hayas añadido. Para escribir un Flatpak a mano, usa <code>flatpak</code> como ejecutable y pon <code>run &lt;id de la app&gt;</code> antes de los argumentos.</p>
      <h3>Proton y Wine (Linux)</h3>
      <p>lwnchr encuentra Wine y cada versión de Proton instalada por Steam o colocada en <code>compatibilitytools.d</code>, como GE-Proton. Elige una opción por defecto en <b>Ajustes → Compatibilidad</b> o cámbiala en cada acceso. Cada acceso tiene su propio prefijo. Si <code>umu-run</code> está instalado, lwnchr lo usa para ejecutar Proton.</p>
      <h3>Estadísticas y precios</h3>
      <p>El tiempo jugado solo se mide en programas que lwnchr inicia por sí mismo. Los enlaces de Steam y Epic solo suman inicios. En juegos de Steam, los jugadores y precios vienen de Steam y CheapShark. lwnchr guarda sus precios en este equipo una vez al día mientras está abierto, y el historial de precio los muestra.</p>
      <h3>Solución de problemas</h3>
      <p><b>¿Imagen incorrecta?</b> Edita el acceso y pulsa <b>Obtener</b>, o pega tu propia ruta o URL. Una ruta <code>steam://</code> siempre da una coincidencia exacta.</p>
      <p><b>¿No arranca?</b> Revisa la ruta. En Linux el archivo debe ser ejecutable (<code>chmod +x</code>).</p>
      <p><b>Tu biblioteca</b> se guarda en <code>{lib}</code>.</p>`,
    legalBody: `
      <h3>Licencia</h3>
      <p>Copyright © {year} {dev}.</p>
      <p>lwnchr es software libre: puedes redistribuirlo y/o modificarlo según los términos de la Licencia Pública General GNU publicada por la Free Software Foundation, ya sea la versión 3 de la Licencia o (a tu elección) cualquier versión posterior.</p>
      <p>Se distribuye con la esperanza de que sea útil, pero <b>sin ninguna garantía</b>; ni siquiera la garantía implícita de comerciabilidad o idoneidad para un propósito particular. Consulta la {gpl} para más detalles.</p>
      <h3>Plugins de terceros</h3>
      <p>Los plugins, temas y paquetes de idioma que no vienen con lwnchr los hacen terceros. El equipo de lwnchr no los revisa, controla ni respalda, y no se hace responsable de ningún daño, pérdida de datos, malware, problema de seguridad o problema legal que venga de instalarlos o usarlos. lwnchr no respalda la piratería: no uses lwnchr ni sus plugins para conseguir, ejecutar o compartir juegos o software que no tengas derecho a usar. Instala y usa plugins de terceros bajo tu propia responsabilidad.</p>
      <h3>Marcas</h3>
      <p>©{year} Valve Corporation. Steam y el logotipo de Steam son marcas comerciales y/o marcas registradas de Valve Corporation en EE. UU. y/u otros países. Epic Games y Fortnite son marcas de Epic Games, Inc. GOG.com es una marca de CD PROJEKT S.A. Xbox es una marca del grupo de empresas Microsoft. PlayStation es una marca de Sony Interactive Entertainment Inc. Nintendo, Battle.net, itch.io y todas las demás marcas, nombres, imágenes y descripciones de juegos pertenecen a sus respectivos dueños. lwnchr no está afiliado ni respaldado por ninguno de ellos.</p>
      <p>Los logotipos de plataformas vienen de Simple Icons (CC0 1.0) y solo se muestran para identificar cada tienda.</p>
      <h3>Fuentes de datos</h3>
      <dl class="kv">
        <dt>Steam</dt><dd>Imágenes, descripciones, precios, jugadores y tu lista de deseos de la Steam Store y la Steam Web API (Valve).</dd>
        <dt>CheapShark</dt><dd>Precios por tienda, mínimo histórico, las rebajas de PC de Ofertas y los juegos de la Epic Games Store en Explorar.</dd>
        <dt>GamerPower</dt><dd>Sorteos y regalos de Ofertas, de <a href="https://www.gamerpower.com">GamerPower.com</a>.</dd>
        <dt>itch.io</dt><dd>Rebajas y juegos al 100 % de descuento de Ofertas, de sus canales RSS públicos.</dd>
        <dt>SteamCMD API, SteamSpy</dt><dd>Depots, ramas y estimaciones de propietarios de juegos de Steam, del plugin Steam data. lwnchr no está afiliado a SteamDB ni le pide nada.</dd>
        <dt>Epic Games</dt><dd>Sus juegos gratis, actuales y próximos, y los logros de tus juegos de Epic.</dd>
        <dt>Wikipedia</dt><dd>Descripciones bajo CC BY-SA 4.0. Solo se usan imágenes con licencia libre, y cada una mantiene la suya; consulta el artículo.</dd>
        <dt>SteamGridDB, IGDB, RAWG</dt><dd>Imágenes y detalles, solo cuando introduces tu clave.</dd>
        <dt>Steam Web API, RetroAchievements, OpenXBL</dt><dd>Logros, solo cuando introduces los datos de tu cuenta.</dd>
      </dl>
      <h3>Privacidad</h3>
      <p>lwnchr no tiene cuentas, analíticas ni telemetría. Tu biblioteca se queda en este equipo. Para obtener datos, lwnchr envía el nombre del acceso, el id de Steam o tu búsqueda en la tienda a los servicios anteriores. Al abrir la pestaña Logros de un juego de Epic también se envía a Epic tu id de cuenta de Epic: el de la sesión de Heroic o el que introduzcas. Se aplican sus políticas de privacidad. La comprobación de actualizaciones pregunta a GitHub qué versiones hay y a tus galerías qué plugins tienen actualizaciones; puedes desactivarla en Ajustes. Solo se registran estadísticas, en este equipo, si añades un plugin de estadísticas y aceptas su política de uso de datos.</p>
      <h3>Componentes de código abierto</h3>
      <p>Hecho con Tauri (MIT o Apache-2.0) y cientos de bibliotecas de Rust con licencias MIT, Apache-2.0, BSD, MPL-2.0 y otras compatibles con la GPL. <a href="#" data-page="licenses">Léelas todas</a>, junto con la GNU GPL completa, dentro de lwnchr.</p>
      <p>Las páginas las dibuja la vista web del sistema: WebKitGTK en Linux, Microsoft Edge WebView2 en Windows, WKWebView en macOS. La AppImage de Linux trae su propia copia de WebKitGTK, GTK, GStreamer y otras bibliotecas de Ubuntu 22.04, con licencia LGPL y otras. Sus avisos están en su carpeta <code>usr/share/doc</code>, y su código fuente en <a href="https://packages.ubuntu.com/jammy/">packages.ubuntu.com</a>.</p>`,
  },
};
const pt = k => (PAGE[S.settings.lang] || PAGE.en)[k] ?? PAGE.en[k];
const link = (href, label) => `<a href="${esc(href)}">${esc(label)}</a>`;
const coffeeBtn = () => `<a class="bmc" href="${DEV.coffee}">${svg('coffee')}<span>${esc(pt('coffee'))}</span></a>`;
// The Settings page's layout. A section is a title above its settings; a setting is its name, a divider and its content.
const setPage = (title, body, acts = '') => `<div class="page set-col"><div class="set-top"><h2>${esc(title)}</h2>${acts}</div>${body}</div>`;
// `id` is the control the name labels.
const setting = (title, body, { id, acts = '' } = {}) => `<section class="set"><div class="set-h"><h3>${id ? `<label for="${id}">${esc(title)}</label>` : esc(title)}</h3>${acts}</div><div class="set-c">${body}</div></section>`;
// A named control inside a setting.
const setOpt = (title, field, id) => `<div class="opt">${id ? `<label for="${id}">${esc(title)}</label>` : `<span>${esc(title)}</span>`}${field}</div>`;

function aboutPage() {
  const i = S.info;
  return floatHtml(t('aboutApp'), `<div class="about-head"><img src="assets/icon.svg" alt="" width="48" height="48">
      <div><h2>lwnchr</h2><div class="muted">v${esc(i.version)} · ${esc(i.platform)} ${esc(i.arch)}</div></div></div>
    <p class="desc">${esc(pt('tagline'))}</p>
    <h3>${esc(pt('developer'))}</h3>
    <p>${esc(pt('devBy'))} <b>${esc(DEV.name)}</b> (${link(DEV.github, DEV.handle)}).</p>
    <h3>${esc(pt('support'))}</h3>
    <p>${esc(pt('supportText'))}</p>
    ${coffeeBtn()}
    <h3>${esc(pt('links'))}</h3>
    <ul class="links">
      <li>${svg('github')}${link(DEV.repo, pt('source'))}</li>
      <li>${svg('help')}<a href="#" data-page="bug">${esc(pt('bug'))}</a></li>
      <li>${svg('list')}<a href="#" data-page="changelog">${esc(pt('changelog'))}</a></li>
      <li>${svg('fetch')}${link(DEV.repo + '/releases', pt('releases'))}</li>
    </ul>
    <h3>${esc(pt('legal'))}</h3>
    <p>${esc(pt('legalText'))}</p>
    <ul class="links">
      <li>${svg('legal')}<a href="#" data-page="legal">${esc(pt('legalMore'))}</a></li>
      <li>${svg('list')}<a href="#" data-page="licenses">${esc(pt('licenses'))}</a></li>
    </ul>
    <div class="foot"><span>© ${DEV.year} ${esc(DEV.name)} · ${esc(pt('license'))}</span></div>
    <div class="foot tight"><span>Tauri <b>${esc(i.tauri)}</b></span><span>WebView <b>${esc(i.webview)}</b></span></div>`);
}

function helpPage() {
  return floatHtml(pt('help'), learnBtns() + withKeys(pt('helpBody')).replace('{lib}', esc(S.info.library)));
}

function legalPage() {
  return floatHtml(pt('legal'), pt('legalBody')
    .replaceAll('{year}', DEV.year)
    .replace('{dev}', esc(`${DEV.name} (${DEV.handle})`))
    .replace('{gpl}', link('https://www.gnu.org/licenses/gpl-3.0.html', 'GNU GPL v3')));
}

// First-run setup, in steps: look, game services, metadata providers, a tour, then a first shortcut.
// It floats over the app; see renderOverlay in app.js.
const SETUP_STEPS = ['welcome', 'servicesTitle', 'metaTitle', 'tourTitle', 'readyTitle'];
const TOUR = [['gamepad', 'tourLibrary'], ['refresh', 'tourScan'], ['details', 'tourDetails'], ['tag', 'tourTags'], ['store', 'tourStore'], ['grid', 'tourApps'],
  ['big', 'tourBig'], ['plugins', 'tourPlugins'], ['keyboard', 'tourKeys'], ['folder', 'tourData']];
function setupPage() {
  const step = Math.min(S.setupStep || 0, SETUP_STEPS.length - 1), last = step === SETUP_STEPS.length - 1;
  const warn = key => `<p class="note warn">${svg('warn')}<span>${esc(t(key))}</span></p>`;
  const body = [
    () => `<p class="desc">${esc(pt('welcomeText'))}</p>
      <div class="form setup-form">
        <label for="s-lang">${t('language')}</label>
        <select class="input" id="s-lang">${languages().map(l =>
          `<option value="${esc(l.id)}" ${l.id === S.settings.lang ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select>
      </div>
      <h3>${esc(t('theme'))}</h3>${Ext.themePicks()}
      <div class="form setup-form">
        <label>${t('accent')}</label>
        <div class="field swatches">${ACCENTS.map(c =>
          `<button class="swatch ${c === S.settings.accent ? 'on' : ''}" data-act="swatch" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>
      </div>`,
    () => `<p class="desc">${esc(pt('servicesText'))}</p>${Ext.hasServices() ? '' : warn('noServices')}<div class="setup-list">${Ext.setupList('library')}</div>`,
    () => `<p class="desc">${esc(pt('metaText'))}</p><p class="note">${esc(pt('metaPrivacy'))}</p>${Ext.hasProvider('details') || Ext.hasProvider('trending') ? '' : warn('noMeta')}<div class="setup-list">${Ext.setupList('metadata')}</div>`,
    () => `<p class="desc">${esc(pt('tourText'))}</p>${learnBtns()}
      <div class="tour">${TOUR.map(([icon, k]) => `<div>${svg(icon)}<h3>${esc(pt(k))}</h3><p>${withKeys(pt(`${k}Text`))}</p></div>`).join('')}</div>`,
    () => `<p class="desc">${esc(pt('readyText'))}</p>
      <div class="field setup-start"><button class="btn primary" data-act="libraries">${svg('refresh')}${esc(t('scanLibs'))}</button>
        <button class="btn" data-act="setup-add">${svg('new')}${esc(pt('addFirst'))}</button></div>
      <h3>${esc(pt('walk'))}</h3>${learnBtns()}`,
  ][step]();
  const goTo = i => `data-act="setup-step" data-step="${i}"`;
  return `<div class="island" role="dialog" aria-modal="true" aria-labelledby="ov-title" tabindex="-1">
    <nav class="island-nav" aria-label="${esc(pt('setup'))}"><img src="assets/icon.svg" alt="" width="36" height="36">
      <ol>${SETUP_STEPS.map((k, i) => `<li><button class="${i === step ? 'on' : i < step ? 'done' : ''}" ${goTo(i)} ${i === step ? 'aria-current="step"' : ''}><span>${i + 1}</span>${esc(pt(k))}</button></li>`).join('')}</ol></nav>
    <div class="island-main">
      <h2 id="ov-title">${esc(pt(SETUP_STEPS[step]))}</h2>
      <div class="island-body page">${body}</div>
      <div class="island-acts">
        ${last ? '' : `<button class="btn" data-act="setup-done" style="margin-right:auto">${esc(pt('skip'))}</button>`}
        ${step ? `<button class="btn" ${goTo(step - 1)}>${esc(pt('back'))}</button>` : ''}
        ${last ? `<button class="btn" data-act="setup-done">${esc(pt('finish'))}</button>`
      : `<button class="btn primary" ${goTo(step + 1)}>${esc(pt('next'))}</button>`}
      </div>
    </div>
  </div>`;
}

function bugPage() {
  const i = S.info;
  return floatHtml(pt('bug'), `<p>${esc(pt('bugIntro'))}</p>
    <div class="form">
      <label for="b-title">${esc(pt('bugTitle'))}</label><input class="input" id="b-title" maxlength="120">
      <label class="full" for="b-what">${esc(pt('bugWhat'))}</label><textarea class="input full" id="b-what"></textarea>
      <label class="full" for="b-steps">${esc(pt('bugSteps'))}</label><textarea class="input full" id="b-steps" placeholder="1. …&#10;2. …"></textarea>
      <label>${esc(pt('bugSystem'))}</label><code class="sys">lwnchr ${esc(i.version)} · ${esc(i.platform)} ${esc(i.arch)} · Tauri ${esc(i.tauri)} · WebView ${esc(i.webview)}</code>
    </div>
    <p class="note" style="margin-top:12px">${esc(pt('bugPrivacy'))}</p>`, `<span class="note" id="bug-note" style="margin-right:auto"></span>
      <button class="btn" data-act="bug-copy">${esc(pt('bugCopy'))}</button>
      <button class="btn primary" data-act="bug-open">${svg('github')}${esc(pt('bugOpen'))}</button>`);
}

// The issue body: what the user wrote plus versions, as GitHub-flavored Markdown.
function bugReport() {
  const v = id => document.getElementById(id).value.trim();
  const i = S.info;
  return {
    title: v('b-title'),
    body: `### What happened\n${v('b-what') || '_No description_'}\n\n### Steps to reproduce\n${v('b-steps') || '_Not given_'}\n\n` +
      `### System\n- lwnchr ${i.version}\n- ${i.platform} ${i.arch}\n- Tauri ${i.tauri}, WebView ${i.webview}`,
  };
}

// licenses.txt is written by scripts/licenses.mjs before each build.
let licensesHtml = null;
function licensesPage() {
  if (licensesHtml === null) {
    licensesHtml = '';
    fetch('licenses.txt').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(text => { licensesHtml = `<pre class="licenses">${esc(text)}</pre>`; })
      .catch(() => { licensesHtml = '<p class="note">—</p>'; })
      .then(() => { if (S.mode === 'licenses') renderPanel(); });
  }
  return floatHtml(pt('licenses'), licensesHtml || `<p class="note">${esc(t('loading'))}</p>`);
}

// CHANGELOG.md ships with the app; it is read once and rendered with the escaped Markdown subset.
let changelogHtml = null;
function changelogPage() {
  if (changelogHtml === null) {
    changelogHtml = '';
    fetch('CHANGELOG.md').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(md => { changelogHtml = LW.markdown(md.replace(/^# .*\r?\n/, '')); })
      .catch(() => { changelogHtml = '<p class="note">—</p>'; })
      .then(() => { if (S.mode === 'changelog') renderPanel(); });
  }
  return floatHtml(pt('changelog'), changelogHtml || `<p class="note">${esc(t('loading'))}</p>`, '', 'changelog');
}
