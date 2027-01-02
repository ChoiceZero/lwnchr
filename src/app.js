'use strict';
/* global LW, api */

const STR = {
  en: {
    add: 'New shortcut', del: 'Delete mode', settings: 'Settings', close: 'Close', help: 'Help', aboutApp: 'About lwnchr', plugins: 'Plugins, themes and languages', theme: 'Theme', manage: 'Manage', setGeneral: 'General', setData: 'Data', setKeys: 'Keyboard', backToLib: 'Back to library', hide: 'Hide', unhide: 'Show again', hiddenSec: 'Hidden', showAdult: 'Adult content', adultNote: 'Show games Steam marks as having adult-only or frequent sexual content or nudity',
    launching: 'Launching {0} in {1}', escCancel: 'Esc to cancel', launched: 'Launched {0}', launchFail: "Couldn't launch: {0}",
    about: 'About', stats: 'Stats', price: 'Price', edit: 'Edit', noDesc: 'No description yet.',
    name: 'Name', path: 'Path or URI', browse: 'Browse', artwork: 'Artwork', artPath: 'Image', fetch: 'Fetch',
    fetching: 'Fetching artwork…', fetched: 'Filled from {0}', notFound: 'Nothing found online for this name',
    icon: 'Platform icon', iconPath: 'Icon', description: 'Description', save: 'Save', cancel: 'Cancel', newShortcut: 'New shortcut', addLib: 'Add to library', gameStore: 'Store', storeAuto: 'Automatic, from the path',
    empty: 'No shortcuts yet. Press {0} to add one, or drop a program here.', playtime: 'Playtime', launches: 'Launches', lastPlayed: 'Last played', never: 'Never',
    playersNow: 'Players now', metacritic: 'Metacritic', reviews: 'Steam reviews', last14: 'Playtime · last 14 days',
    developer: 'Developer', publisher: 'Publisher', release: 'Release', genres: 'Genres', source: 'Source',
    current: 'Current price', lowest: 'Lowest ever', history: 'Price history', stores: 'Prices by store', free: 'Free',
    noPrice: 'Store prices and history are available for Steam titles.', onePoint: 'One price recorded so far. lwnchr records it once a day while it is open.', olderPrices: 'Older prices on SteamDB',
    table: 'View as table', date: 'Date', loading: 'Loading…', offline: 'Live data unavailable',
    accent: 'Accent color', apply: 'Apply', language: 'Language',
    untracked: 'URI launches are counted, but playtime is not tracked.', retail: 'retail',
    libraries: 'Libraries', all: 'All games', scanLibs: 'Scan libraries', allPlatforms: 'All platforms', filterPlatform: 'Filter by platform', platformLibs: 'Platform libraries', rescan: 'Scan again',
    scanning: 'Looking for installed games…', noneFound: 'No installed games found.', winOnly: 'Not available on this system.', added: 'Added',
    selectAll: 'Select all', selectNone: 'Select none', scanStep: '{0} of {1} services checked', scanPick: 'Select the games to add to your library.', removeAsk: 'Press again to remove it and its playtime', importN: 'Import {0}', importing: 'Imported {0}. Fetching artwork…', libNote: 'Each enabled library plugin looks for installed games. Manage them in Plugins, themes and languages.',
    emulators: 'Emulators', addEmulator: 'Add', newEmulator: 'Add an emulator', emuName: 'Name', emuPath: 'Emulator executable', argsHint: '{rom} is replaced by the shortcut\'s path. Keep it in quotes.',
    remove: 'Remove', runWith: 'Run with', direct: 'Directly', emuMissing: 'its emulator was removed', emuFound: '{0} (installed)', emuCustom: 'Custom', emuNoPlugin: 'Turn on an emulators plugin in Settings → Plugins to choose from the emulators it supports.',
    compat: 'Compatibility', compatDefault: 'Default for Windows programs', native: 'Native', useDefault: 'Default ({0})',
    compatNote: 'Runs Windows programs with Wine or Proton. Uses umu-run when installed.',
    searchPh: 'Search games', sortBy: 'Sort by', sortDefault: 'Library order', sortName: 'Name', sortRecent: 'Recently played', sortPlayed: 'Most played',
    officialPlugins: 'Official plugins', addExeLong: 'Add a program manually', viewList: 'List', viewGrid: 'Grid', groupBy: 'Group by',
    groupNone: 'No grouping', groupPlatform: 'By platform', collections: 'Collections', tags: 'Collections',
    addColl: 'Add to collection', newColl: 'New collection', collAdd: 'Add', tabAll: 'All',
    collNone: 'No collections here yet. Select a game and choose “Add to collection” in its details.', hiddenNone: 'No hidden games here.',
    tagsPh: 'Comma-separated, e.g. Favorites, Co-op',
    tabApps: 'Apps', searchApps: 'Search apps', groupCategory: 'By category', groupAppTag: 'By tag', appTags: 'Tags', noAppTag: 'No tag', tagFind: 'Find or add a tag', tagNew: 'New tag “{0}”', tagRecent: 'Recently used',
    updates: 'Updates', updStable: 'Stable releases', updNightly: 'Nightly builds', updOff: 'Don\'t check', updAvailable: 'Update available', updVersion: 'lwnchr {0}', updGet: 'lwnchr {0} is available. Open its download page.',
    updNote: 'Nightly builds come out of the newest code each night and can break. lwnchr asks GitHub when it starts and once a day, looks for plugin updates in your galleries, and never installs anything by itself.', updNone: 'You have the newest version.', updFail: 'Couldn\'t ask GitHub for updates.',
    allApps: 'All apps', noAppsPlugin: 'No apps plugin is on, so lwnchr can\'t list the apps on this computer.', appTagsH: 'App tags',
    appsLoading: 'Looking for installed apps…', appsNone: 'No apps match.', appsError: 'Could not list the installed apps: {0}',
    catAudioVideo: 'Audio and video', catDevelopment: 'Development', catEducation: 'Education', catGame: 'Games', catGraphics: 'Graphics',
    catNetwork: 'Internet', catOffice: 'Office', catScience: 'Science', catSettings: 'Settings', catSystem: 'System', catUtility: 'Utilities', catOther: 'Other',
    tabLibrary: 'Library', tabOwned: 'Not installed', tabExplore: 'Explore', trendingSteam: 'Trending on Steam', details: 'Details',
    searchStore: 'Search stores', searchOwned: 'Search your games', svcAll: 'All', sortTrending: 'Trending', sortPopular: 'Most played',
    owned: 'Owned', installed: 'Installed', notOwned: 'Not owned', freeNow: 'Free now', peak: 'peak', status: 'Status',
    storeError: 'Store data unavailable', storeNone: 'No games match.', storeSearching: 'Searching the stores…',
    tabWish: 'Wishlist', searchWish: 'Search your wishlist', wishAdd: 'Add to wishlist', wishRemove: 'Remove from wishlist', onWish: 'On your wishlist',
    wishEmpty: 'Your wishlist is empty. Choose “Add to wishlist” in the details of a game in Explore.',
    wishNote: 'Games on your Steam wishlist show here when the game details of your Steam profile are public. Remove those on Steam. lwnchr can\'t read a wishlist on GOG or Epic. Add any other game from Explore.',
    ownedGames: 'Games', ownedDlc: 'DLC', dlcEmpty: 'No DLC found. lwnchr shows the DLC that Steam and Heroic list on this computer.',
    ownedEmpty: 'No uninstalled games found. lwnchr reads the Steam library on this computer and Heroic\'s Epic and GOG libraries.',
    storeSource: 'Charts and search come from your metadata providers: {0}. Prices for {1}, except CheapShark\'s, in US dollars; change the region in Settings.',
    noMeta: 'No metadata provider is on, so lwnchr can\'t fetch artwork, store charts or prices.',
    noServices: 'No game service is on, so lwnchr can\'t find the games you own.',
    fixHint: 'Turn one on in Plugins, or run setup again.',
    openPlugins: 'Open plugins',
    dealCurrency: 'Store deals and the lowest price are in {0}: their provider has no prices for your region.', playN: 'Play {0}', emuArgs: 'Arguments', maximize: 'Maximize', region: 'Store region', regionNote: 'Prices and store charts follow this region.',
    noLive: 'No metadata provider gives live prices or player counts. Turn one on in Plugins.', platPlaytime: 'On {0}',
    profiles: 'Proton profiles', addProfile: 'New profile', newProfile: 'Proton profile', duplicate: 'Duplicate', profilesGroup: 'Profiles',
    ppName: 'Profile name', ppTool: 'Runs with', ppOptions: 'Options', ppWrapper: 'Wrapper', ppArgs: 'Game arguments', ppPrefix: 'Prefix', ppEnv: 'Variables',
    ppPrefixPh: 'Empty: one per game. A name or full path: shared', noTools: 'No Wine or Proton found. Install one, then restart lwnchr.',
    ppHint: 'Choose a profile as the default above, or for one shortcut in its Compatibility field. Variables are KEY=value, one per line.',
    profileMissing: 'its Proton profile was removed',
    ppHud: 'Show FPS (DXVK HUD)', ppWayland: 'Native Wayland', ppNvapi: 'NVIDIA DLSS (NVAPI)', ppWined3d: 'OpenGL (WineD3D)',
    ppNoEsync: 'Turn off esync', ppNoFsync: 'Turn off fsync', ppLaa: 'Large address aware', ppLog: 'Proton log in your home folder',
    favorites: 'Favorites', favAdd: 'Add to favorites', favDel: 'Remove from favorites', favFrom: 'Favorite on {0}', favNone: 'No favorites here yet. Star a game here or in its own launcher.',
    keysNote: 'Press a key below to change it, then press the new one. Combinations with Ctrl, Alt and Shift work too.', keysApp: 'Library', keysFixed: 'Keys that stay the same', keyPress: 'Press a key, or Esc to cancel', keyChange: '{0}: {1}. Change the key', keyReset: 'Go back to {0}', keysReset: 'Reset all keys', keyNone: 'No key', keyPressOwn: 'Press a key, Backspace for none, or Esc to cancel', keyClash: 'The plugin asks for {0}, which is taken. Choose another key.', keyFixed: 'lwnchr always uses {0} for something else. Try another key.', keyUsed: '{0} is the key of “{1}”. Change that one first, or try another key.',
    keySearch: 'Search', keyFav: 'Add to favorites, or remove', keyDetails: 'Open or close the details panel', keyPrev: 'Previous tab', keyNext: 'Next tab', keyMove: 'Move through the list, the tabs and big screen', keyEnter: 'Launch the selected game, after a 3-second countdown', keyEsc: 'Cancel a launch, or go back', keyFind: 'Search, besides the key above', keyDark: 'Go back to the Dark theme',
    hideDetails: 'Close the details panel (D)', showDetails: 'Open the details panel (D)', bigScreen: 'Big screen', bigExit: 'Exit big screen', bigHome: 'Home', bigRecent: 'Recently played', bigPlay: 'Play', bigBack: 'Back', bigSelect: 'Select', bigTabs: 'Switch tab', bigEmpty: 'Your library is empty. Leave big screen to add games.',
    noMatch: 'No games match “{0}”.', openStore: 'Open in {0} store', platNone: 'No {0} games in your library yet. The ones you own are in {1}.', installWith: 'Install with {0}', saveFail: 'Could not save the library: {0}', minimize: 'Minimize', fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen',
    achievements: 'Achievements', trophies: 'Trophies', achSync: 'Sync', achSyncing: 'Syncing…', achSynced: 'Synced from {0} · {1}', achNotSynced: 'Not synced',
    achNone: 'No achievements yet. Sync them from a platform, or add your own.',
    achNoSource: 'No plugin found achievements for this game. Turn on an achievements plugin in Plugins, themes and languages, or add them by hand.',
    achFailed: 'Some sources failed: {0}', achView: 'View online', achProgress: '{0} of {1} unlocked',
    achAdd: 'Add manually', achName: 'Name', achDesc: 'Description (optional)', achUnlocked: 'Unlocked', achUnlockedAt: 'Unlocked {0}', achLocked: 'Locked',
    achHidden: 'Secret', achRarity: '{0}% of players', achToggle: 'Unlocked: {0}', achUndo: 'Go back to the synced value',
    manuallySet: 'Manually set', achManualTip: 'You set this yourself. No platform has confirmed it.',
    achManualWarn: '{0} manually set. They are not verified by any platform. A sync keeps them until the platform agrees.',
    achSetWarn: '“{0}” is now manually set. It is not verified by any platform.',
    achAddWarn: 'Achievements you add yourself are labelled “Manually set” and are never verified.',
    grades: { platinum: 'Platinum', gold: 'Gold', silver: 'Silver', bronze: 'Bronze' },
    gameLang: 'Language', langDefault: 'Default',
    gameLangNote: 'Sets the language for programs lwnchr starts, including Wine, Proton and emulators, and for achievement names. Steam and Epic links use the language set in those apps.',
    plat: { steam: 'Steam', epic: 'Epic', gog: 'GOG', xbox: 'Xbox', amazon: 'Amazon', heroic: 'Heroic', emulator: 'Emulator', link: 'Link', local: 'Local' },
  },
  es: {
    add: 'Nuevo acceso', del: 'Modo borrar', settings: 'Ajustes', close: 'Cerrar', help: 'Ayuda', aboutApp: 'Acerca de lwnchr', plugins: 'Plugins, temas e idiomas', theme: 'Tema', manage: 'Gestionar', setGeneral: 'General', setData: 'Datos', setKeys: 'Teclado', backToLib: 'Volver a la biblioteca', hide: 'Ocultar', unhide: 'Volver a mostrar', hiddenSec: 'Ocultos', showAdult: 'Contenido adulto', adultNote: 'Mostrar juegos que Steam marca con contenido sexual solo para adultos o desnudos frecuentes',
    launching: 'Iniciando {0} en {1}', escCancel: 'Esc para cancelar', launched: '{0} iniciado', launchFail: 'No se pudo iniciar: {0}',
    about: 'Info', stats: 'Estadísticas', price: 'Precio', edit: 'Editar', noDesc: 'Sin descripción.',
    name: 'Nombre', path: 'Ruta o URI', browse: 'Buscar', artwork: 'Imagen', artPath: 'Imagen', fetch: 'Obtener',
    fetching: 'Obteniendo imagen…', fetched: 'Datos de {0}', notFound: 'No se encontró nada con ese nombre',
    icon: 'Icono plataforma', iconPath: 'Icono', description: 'Descripción', save: 'Guardar', cancel: 'Cancelar', newShortcut: 'Nuevo acceso', addLib: 'Añadir a la biblioteca', gameStore: 'Tienda', storeAuto: 'Automática, según la ruta',
    empty: 'Aún no hay accesos. Pulsa {0} para añadir uno o suelta un programa aquí.', playtime: 'Tiempo jugado', launches: 'Inicios', lastPlayed: 'Última vez', never: 'Nunca',
    playersNow: 'Jugadores ahora', metacritic: 'Metacritic', reviews: 'Reseñas Steam', last14: 'Tiempo jugado · 14 días',
    developer: 'Desarrollador', publisher: 'Editor', release: 'Lanzamiento', genres: 'Géneros', source: 'Fuente',
    current: 'Precio actual', lowest: 'Mínimo histórico', history: 'Historial de precio', stores: 'Precio por tienda', free: 'Gratis',
    noPrice: 'Precios e historial disponibles para juegos de Steam.', onePoint: 'Un precio registrado. lwnchr lo guarda una vez al día mientras está abierto.', olderPrices: 'Precios anteriores en SteamDB',
    table: 'Ver como tabla', date: 'Fecha', loading: 'Cargando…', offline: 'Datos en vivo no disponibles',
    accent: 'Color de acento', apply: 'Aplicar', language: 'Idioma',
    untracked: 'Los inicios por URI se cuentan, pero no el tiempo jugado.', retail: 'PVP',
    libraries: 'Bibliotecas', all: 'Todos los juegos', scanLibs: 'Buscar bibliotecas', allPlatforms: 'Todas las plataformas', filterPlatform: 'Filtrar por plataforma', platformLibs: 'Bibliotecas de plataformas', rescan: 'Buscar de nuevo',
    scanning: 'Buscando juegos instalados…', noneFound: 'No se encontraron juegos instalados.', winOnly: 'No disponible en este sistema.', added: 'Añadido',
    selectAll: 'Seleccionar todo', selectNone: 'No seleccionar ninguno', scanStep: '{0} de {1} servicios revisados', scanPick: 'Selecciona los juegos que quieres añadir a tu biblioteca.', removeAsk: 'Pulsa otra vez para quitarlo junto con su tiempo jugado', importN: 'Importar {0}', importing: '{0} importados. Obteniendo imágenes…', libNote: 'Cada plugin de biblioteca activo busca juegos instalados. Gestiónalos en Plugins, temas e idiomas.',
    emulators: 'Emuladores', addEmulator: 'Añadir', newEmulator: 'Añadir un emulador', emuName: 'Nombre', emuPath: 'Ejecutable del emulador', argsHint: '{rom} se sustituye por la ruta del acceso. Mantenlo entre comillas.',
    remove: 'Quitar', runWith: 'Ejecutar con', direct: 'Directamente', emuMissing: 'su emulador fue eliminado', emuFound: '{0} (instalado)', emuCustom: 'Personalizado', emuNoPlugin: 'Activa un plugin de emuladores en Ajustes → Plugins para elegir entre los emuladores que admite.',
    compat: 'Compatibilidad', compatDefault: 'Por defecto para programas de Windows', native: 'Nativo', useDefault: 'Por defecto ({0})',
    compatNote: 'Ejecuta programas de Windows con Wine o Proton. Usa umu-run si está instalado.',
    searchPh: 'Buscar juegos', sortBy: 'Ordenar por', sortDefault: 'Orden de la biblioteca', sortName: 'Nombre', sortRecent: 'Jugados recientemente', sortPlayed: 'Más jugados',
    officialPlugins: 'Plugins oficiales', addExeLong: 'Añadir un programa manualmente', viewList: 'Lista', viewGrid: 'Cuadrícula', groupBy: 'Agrupar por',
    groupNone: 'Sin agrupar', groupPlatform: 'Por plataforma', collections: 'Colecciones', tags: 'Colecciones',
    addColl: 'Añadir a una colección', newColl: 'Nueva colección', collAdd: 'Añadir', tabAll: 'Todos',
    collNone: 'Aún no hay colecciones aquí. Selecciona un juego y elige «Añadir a una colección» en sus detalles.', hiddenNone: 'No hay juegos ocultos aquí.',
    tagsPh: 'Separadas por comas, p. ej. Favoritos, Cooperativo',
    tabApps: 'Aplicaciones', searchApps: 'Buscar aplicaciones', groupCategory: 'Por categoría', groupAppTag: 'Por etiqueta', appTags: 'Etiquetas', noAppTag: 'Sin etiqueta', tagFind: 'Buscar o añadir etiqueta', tagNew: 'Nueva etiqueta «{0}»', tagRecent: 'Usadas hace poco',
    updates: 'Actualizaciones', updStable: 'Versiones estables', updNightly: 'Versiones nocturnas', updOff: 'No comprobar', updAvailable: 'Actualización disponible', updVersion: 'lwnchr {0}', updGet: 'lwnchr {0} está disponible. Abre su página de descarga.',
    updNote: 'Las versiones nocturnas salen cada noche del código más nuevo y pueden fallar. lwnchr pregunta a GitHub al iniciarse y una vez al día, busca actualizaciones de plugins en tus galerías y nunca instala nada por su cuenta.', updNone: 'Tienes la versión más nueva.', updFail: 'No se pudo preguntar a GitHub por actualizaciones.',
    allApps: 'Todas las aplicaciones', noAppsPlugin: 'No hay ningún plugin de aplicaciones activo, así que lwnchr no puede listar las aplicaciones de este ordenador.', appTagsH: 'Etiquetas de aplicaciones',
    appsLoading: 'Buscando aplicaciones instaladas…', appsNone: 'Ninguna aplicación coincide.', appsError: 'No se pudieron listar las aplicaciones instaladas: {0}',
    catAudioVideo: 'Audio y vídeo', catDevelopment: 'Desarrollo', catEducation: 'Educación', catGame: 'Juegos', catGraphics: 'Gráficos',
    catNetwork: 'Internet', catOffice: 'Oficina', catScience: 'Ciencia', catSettings: 'Configuración', catSystem: 'Sistema', catUtility: 'Utilidades', catOther: 'Otras',
    tabLibrary: 'Biblioteca', tabOwned: 'No instalados', tabExplore: 'Explorar', trendingSteam: 'Tendencia en Steam', details: 'Detalles',
    searchStore: 'Buscar en las tiendas', searchOwned: 'Buscar en tus juegos', svcAll: 'Todas', sortTrending: 'Tendencias', sortPopular: 'Más jugados',
    owned: 'Comprado', installed: 'Instalado', notOwned: 'No comprado', freeNow: 'Gratis ahora', peak: 'pico', status: 'Estado',
    storeError: 'Datos de la tienda no disponibles', storeNone: 'Ningún juego coincide.', storeSearching: 'Buscando en las tiendas…',
    tabWish: 'Lista de deseos', searchWish: 'Buscar en tu lista de deseos', wishAdd: 'Añadir a la lista de deseos', wishRemove: 'Quitar de la lista de deseos', onWish: 'En tu lista de deseos',
    wishEmpty: 'Tu lista de deseos está vacía. Elige «Añadir a la lista de deseos» en los detalles de un juego de Explorar.',
    wishNote: 'Los juegos de tu lista de deseos de Steam aparecen aquí cuando los detalles de juegos de tu perfil de Steam son públicos. Quítalos en Steam. lwnchr no puede leer la lista de deseos de GOG ni de Epic. Añade cualquier otro juego desde Explorar.',
    ownedGames: 'Juegos', ownedDlc: 'DLC', dlcEmpty: 'No se encontraron DLC. lwnchr muestra los que Steam y Heroic tienen en sus listas en este equipo.',
    ownedEmpty: 'No hay juegos sin instalar. lwnchr lee la biblioteca de Steam de este equipo y las bibliotecas de Epic y GOG de Heroic.',
    storeSource: 'Las listas y la búsqueda vienen de tus proveedores de metadatos: {0}. Precios para {1}, salvo los de CheapShark, en dólares estadounidenses; cambia la región en Ajustes.',
    noMeta: 'No hay ningún proveedor de metadatos activo, así que lwnchr no puede obtener imágenes, listas de tiendas ni precios.',
    noServices: 'No hay ningún servicio de juegos activo, así que lwnchr no puede encontrar los juegos que posees.',
    fixHint: 'Activa uno en Plugins o repite la configuración inicial.',
    openPlugins: 'Abrir plugins',
    dealCurrency: 'Las ofertas y el precio más bajo están en {0}: su proveedor no tiene precios para tu región.', playN: 'Jugar a {0}', emuArgs: 'Argumentos', maximize: 'Maximizar', region: 'Región de las tiendas', regionNote: 'Los precios y las listas de las tiendas siguen esta región.',
    noLive: 'Ningún proveedor de metadatos da precios ni jugadores en directo. Activa uno en Plugins.', platPlaytime: 'En {0}',
    profiles: 'Perfiles de Proton', addProfile: 'Nuevo perfil', newProfile: 'Perfil de Proton', duplicate: 'Duplicar', profilesGroup: 'Perfiles',
    ppName: 'Nombre del perfil', ppTool: 'Se ejecuta con', ppOptions: 'Opciones', ppWrapper: 'Envoltorio', ppArgs: 'Argumentos del juego', ppPrefix: 'Prefijo', ppEnv: 'Variables',
    ppPrefixPh: 'Vacío: uno por juego. Un nombre o ruta: compartido', noTools: 'No se encontró Wine ni Proton. Instala uno y reinicia lwnchr.',
    ppHint: 'Elige un perfil como predeterminado arriba, o para un acceso directo en su campo Compatibilidad. Las variables son CLAVE=valor, una por línea.',
    profileMissing: 'se eliminó su perfil de Proton',
    ppHud: 'Mostrar FPS (DXVK HUD)', ppWayland: 'Wayland nativo', ppNvapi: 'NVIDIA DLSS (NVAPI)', ppWined3d: 'OpenGL (WineD3D)',
    ppNoEsync: 'Desactivar esync', ppNoFsync: 'Desactivar fsync', ppLaa: 'Large address aware', ppLog: 'Registro de Proton en tu carpeta',
    favorites: 'Favoritos', favAdd: 'Añadir a favoritos', favDel: 'Quitar de favoritos', favFrom: 'Favorito en {0}', favNone: 'Aún no hay favoritos aquí. Marca un juego con la estrella aquí o en su propio lanzador.',
    keysNote: 'Pulsa una tecla de abajo para cambiarla y luego pulsa la nueva. También valen combinaciones con Ctrl, Alt y Mayús.', keysApp: 'Biblioteca', keysFixed: 'Teclas que no cambian', keyPress: 'Pulsa una tecla, o Esc para cancelar', keyChange: '{0}: {1}. Cambiar la tecla', keyReset: 'Volver a {0}', keysReset: 'Restablecer todas las teclas', keyNone: 'Sin tecla', keyPressOwn: 'Pulsa una tecla, Retroceso para ninguna o Esc para cancelar', keyClash: 'El plugin pide {0}, que está ocupada. Elige otra tecla.', keyFixed: 'lwnchr siempre usa {0} para otra cosa. Prueba otra tecla.', keyUsed: '{0} es la tecla de «{1}». Cambia esa primero o prueba otra.',
    keySearch: 'Buscar', keyFav: 'Añadir a favoritos, o quitar', keyDetails: 'Abrir o cerrar el panel de detalles', keyPrev: 'Pestaña anterior', keyNext: 'Pestaña siguiente', keyMove: 'Moverse por la lista, las pestañas y la pantalla grande', keyEnter: 'Iniciar el juego seleccionado, tras una cuenta atrás de 3 segundos', keyEsc: 'Cancelar un inicio, o volver', keyFind: 'Buscar, además de la tecla de arriba', keyDark: 'Volver al tema Dark',
    hideDetails: 'Cerrar el panel de detalles (D)', showDetails: 'Abrir el panel de detalles (D)', bigScreen: 'Pantalla grande', bigExit: 'Salir de pantalla grande', bigHome: 'Inicio', bigRecent: 'Jugados recientemente', bigPlay: 'Jugar', bigBack: 'Volver', bigSelect: 'Elegir', bigTabs: 'Cambiar de pestaña', bigEmpty: 'Tu biblioteca está vacía. Sal de pantalla grande para añadir juegos.',
    noMatch: 'Ningún juego coincide con «{0}».', openStore: 'Abrir en la tienda de {0}', platNone: 'Aún no hay juegos de {0} en tu biblioteca. Los que tienes están en {1}.', installWith: 'Instalar con {0}', saveFail: 'No se pudo guardar la biblioteca: {0}', minimize: 'Minimizar', fullscreen: 'Pantalla completa', exitFullscreen: 'Salir de pantalla completa',
    achievements: 'Logros', trophies: 'Trofeos', achSync: 'Sincronizar', achSyncing: 'Sincronizando…', achSynced: 'Sincronizado desde {0} · {1}', achNotSynced: 'Sin sincronizar',
    achNone: 'Aún no hay logros. Sincronízalos desde una plataforma o añade los tuyos.',
    achNoSource: 'Ningún plugin encontró logros para este juego. Activa un plugin de logros en Plugins, temas e idiomas, o añádelos a mano.',
    achFailed: 'Algunas fuentes fallaron: {0}', achView: 'Ver en línea', achProgress: '{0} de {1} desbloqueados',
    achAdd: 'Añadir a mano', achName: 'Nombre', achDesc: 'Descripción (opcional)', achUnlocked: 'Desbloqueado', achUnlockedAt: 'Desbloqueado {0}', achLocked: 'Bloqueado',
    achHidden: 'Secreto', achRarity: '{0}% de los jugadores', achToggle: 'Desbloqueado: {0}', achUndo: 'Volver al valor sincronizado',
    manuallySet: 'Puesto a mano', achManualTip: 'Lo has marcado tú. Ninguna plataforma lo ha confirmado.',
    achManualWarn: '{0} puestos a mano. Ninguna plataforma los verifica. Al sincronizar se mantienen hasta que la plataforma coincida.',
    achSetWarn: '«{0}» ahora está puesto a mano. Ninguna plataforma lo verifica.',
    achAddWarn: 'Los logros que añades tú se marcan como «Puesto a mano» y nunca se verifican.',
    grades: { platinum: 'Platino', gold: 'Oro', silver: 'Plata', bronze: 'Bronce' },
    gameLang: 'Idioma', langDefault: 'Predeterminado',
    gameLangNote: 'Define el idioma de los programas que inicia lwnchr, incluidos Wine, Proton y emuladores, y el de los nombres de logros. Los enlaces de Steam y Epic usan el idioma configurado en esas apps.',
    plat: { steam: 'Steam', epic: 'Epic', gog: 'GOG', xbox: 'Xbox', amazon: 'Amazon', heroic: 'Heroic', emulator: 'Emulador', link: 'Enlace', local: 'Local' },
  },
};

const ICON = {
  new: '<path d="M12 5v14M5 12h14"/>',
  deleting: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  fetch: '<path d="M12 4v10M8 10l4 4 4-4M5 20h14"/>',
  undo: '<path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-4"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  hide: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a14 14 0 0 1-3.3 4.4M6.3 6.3C4.2 7.7 2.7 9.8 2 12c1 2.5 5 7 10 7 1.7 0 3.3-.5 4.7-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  star: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  big: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M7 20.5h10M10.5 8v5l4-2.5z"/>',
  details: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14.5 4v16"/>',
  minimize: '<path d="M6 12h12"/>',
  maximize: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  unfullscreen: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  gamepad: '<path d="M7 11h4M9 9v4M15.5 12h.01M18 10h.01"/><path d="M17 6H7a4 4 0 0 0-3.9 3.2l-1 5.3a2.5 2.5 0 0 0 4.3 2.1L8 15h8l1.6 1.6a2.5 2.5 0 0 0 4.3-2.1l-1-5.3A4 4 0 0 0 17 6z"/>',
  store: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M8 14h8"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  legal: '<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>',
  github: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.4 6-6.6a5 5 0 0 0-1.4-3.6 4.7 4.7 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.5 0C6 1.1 4.9 1.4 4.9 1.4a4.7 4.7 0 0 0-.1 3.5A5 5 0 0 0 3.4 8.5c0 5.2 3 6.3 6 6.6a3 3 0 0 0-.9 2.4V21"/>',
  plugins: '<path d="M9 4a2 2 0 0 1 4 0v2h4v4h2a2 2 0 0 1 0 4h-2v5H5v-5h2a2 2 0 0 0 0-4H5V6h4z"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1 0 1.5-.7 1.5-1.5 0-1-.8-1.4-.8-2.3 0-.9.7-1.7 1.7-1.7H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="8" r="1"/>',
  stats: '<path d="M4 20h16M7 16v-5M12 16V5M17 16V9"/>',
  database: '<path d="M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8 20h8M10 17h4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-4-6-4-6-1.5S9 7 12 7c3 0 6 .5 6-1.5S13.5 3 12 7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>',
  warn: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
  heart: '<path d="M12 20l-7.3-7.2a4.7 4.7 0 0 1 6.6-6.6l.7.7.7-.7a4.7 4.7 0 0 1 6.6 6.6z"/>',
  coffee: '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M11 3v2M14 3v2"/>',
};
// A theme may redraw an icon: it gives the path, which is filled or drawn like the one it replaces.
const iconArt = k => S.theme?.icons[k] && ICON[k] ? `<path d="${S.theme.icons[k]}"${ICON[k].includes('fill="currentColor"') ? ' fill="currentColor" stroke="none"' : ''}/>` : ICON[k];
const svg = k => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${iconArt(k)}</svg>`;

const S = { gen: 0, update: { found: null, note: '' }, setSec: 'general', main: 'library', apps: { list: null, q: '', cat: 'all' }, store: { owned: null, trending: null, popular: null, wishlist: null, q: '', svc: 'all', dlc: false, sort: 'trending', search: null, sel: null }, query: '', full: false, games: [], settings: {}, sel: null, mode: 'view', tab: 'about', deleting: false, countdown: null, draft: null, live: {}, playtime: {}, info: {}, ach: { busy: new Set(), tried: new Set(), errors: {}, adding: false }, filter: 'all', lib: 'all', pick: false, under: 'view', scan: null, emus: null, scanArt: {}, picks: new Set(), compat: { tools: [] } };

// Proton profile switches: [variable, value when on, label key].
const PROTON_FLAGS = [
  ['DXVK_HUD', 'fps', 'ppHud'], ['PROTON_ENABLE_WAYLAND', '1', 'ppWayland'], ['PROTON_ENABLE_NVAPI', '1', 'ppNvapi'],
  ['PROTON_USE_WINED3D', '1', 'ppWined3d'], ['PROTON_NO_ESYNC', '1', 'ppNoEsync'], ['PROTON_NO_FSYNC', '1', 'ppNoFsync'],
  ['PROTON_FORCE_LARGE_ADDRESS_AWARE', '1', 'ppLaa'], ['PROTON_LOG', '1', 'ppLog'],
];
// Languages a game can be set to; LW.localeEnv turns one into LANG for the program.
const GAME_LANGS = Object.keys(LW.steamLangs);
const langLabel = code => { try { return new Intl.DisplayNames([S.settings.lang, 'en'], { type: 'language' }).of(code); } catch { return code; } };
const PLATS = ['steam', 'epic', 'gog', 'xbox', 'emulator', 'link', 'local'];
// Platforms a plugin adds are labelled with the plugin's name.
const platLabel = p => (STR[S.settings.lang] || STR.en).plat[p] || Ext.plugins.find(x => x.manifest?.platform === p)?.manifest.name || p;
// The launcher a link opens: heroic://… is Heroic.
const launcherOf = uri => platLabel(uri.split(':')[0].toLowerCase());
const emus = () => S.settings.emulators || [];
// Emulators are a plugin's: without one on, the ones already set up still work and can be edited.
const hasEmus = () => Ext.hasEmulators() || emus().length > 0;
const profiles = () => S.settings.protonProfiles || [];
// A compatibility choice ('native', 'wine', 'proton:<dir>' or 'profile:<id>') as withCompat's input; null if the profile is gone.
function compatFor(sel) {
  if (!sel?.startsWith('profile:')) return { tool: sel };
  const p = profiles().find(x => x.id === sel.slice(8));
  if (!p) return null;
  const flags = Object.fromEntries(PROTON_FLAGS.filter(([k]) => p.flags?.includes(k)).map(([k, v]) => [k, v]));
  return { tool: p.tool, env: { ...flags, ...LW.parseEnv(p.env) }, wrapper: LW.splitArgs(p.wrapper), args: LW.splitArgs(p.args), prefix: (p.prefix || '').trim() };
}
// S.filter is the library the sidebar opened ('all' or a platform id), S.lib the tab above its list.
const LIB_TABS = {
  all: ['tabAll', g => !g.hidden],
  favs: ['favorites', g => !g.hidden && LW.isFavorite(g)],
  tags: ['collections', g => !g.hidden && !!g.tags?.length],
  hidden: ['hiddenSec', g => !!g.hidden],
};
const inPlace = g => S.filter === 'all' || (LW.platformOf(g) || 'local') === S.filter;
const visible = () => LW.sortGames(S.games.filter(g => inPlace(g) && LIB_TABS[S.lib][1](g) && LW.matches(g, S.query)), S.settings.sort);
const allTags = () => [...new Set(S.games.filter(g => !g.hidden).flatMap(g => g.tags || []))].sort((a, b) => a.localeCompare(b));
// Reuse an existing collection's spelling so "co-op" joins "Co-op".
const asTags = text => LW.parseTags(text).map(x => allTags().find(y => y.toLowerCase() === x.toLowerCase()) || x);
// Brand logo where Simple Icons has one, then the one a plugin brings for its platform, a neutral glyph otherwise.
const GLYPH = { xbox: 'store', emulator: 'gamepad', link: 'link', local: 'monitor' };
const platIcon = p => {
  const d = LOGO[p] || (p && Ext.plugins.find(x => x.manifest?.icon && x.manifest.platform === p)?.manifest.icon);
  return d ? `<svg class="i logo" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${esc(d)}"/></svg>` : GLYPH[p] ? svg(GLYPH[p]) : '';
};
const LINUX = () => S.info.platform === 'linux';
const compatLabel = id => !id || id === 'native' ? t('native')
  : id.startsWith('profile:') ? profiles().find(p => p.id === id.slice(8))?.name || t('newProfile')
  : S.compat.tools.find(x => x.id === id)?.label || id.split('/').pop();

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const t = (k, ...a) => (STR[S.settings.lang]?.[k] ?? STR.en[k]).replace(/\{(\d)\}/g, (_, i) => a[i]);
// Local artwork goes through Tauri's asset protocol.
const src = p => !p ? '' : /^(https?|data|asset):/i.test(p) ? p : api.fileSrc(p.replace(/^file:\/\//i, ''));
const game = id => S.games.find(g => g.id === id);
const cur = () => game(S.sel);
// persist() rejects when the write fails; save() is for background saves and shows the error instead.
const persist = () => api.save({ games: S.games, settings: S.settings });
const save = () => persist().catch(e => flash(esc(t('saveFail', e?.message || e)), true));
let saveTimer;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); };
// Closing the window (the title bar button or the system) writes a save that is still waiting first.
// Before the library has loaded, S holds empty defaults, so there is nothing to write.
api.onClose(() => { clearTimeout(saveTimer); return S.ready ? save() : null; });
const money = (cents, currency = 'USD') => cents === 0 ? t('free')
  : new Intl.NumberFormat(S.settings.lang, { style: 'currency', currency }).format(cents / 100);
const num = n => n == null ? '—' : new Intl.NumberFormat(S.settings.lang, { notation: n > 99999 ? 'compact' : 'standard' }).format(n);
const regionName = r => { try { return new Intl.DisplayNames([S.settings.lang || 'en'], { type: 'region' }).of(r.toUpperCase()); } catch { return r.toUpperCase(); } };
const day = ms => !ms ? '' : new Date(ms).toLocaleDateString(S.settings.lang, { month: 'short', day: 'numeric' });
const UNITS = [['year', 525600], ['month', 43200], ['day', 1440], ['hour', 60], ['minute', 1]];
function ago(ms) {
  if (!ms) return t('never');
  const m = (ms - Date.now()) / 6e4;
  const [unit, size] = UNITS.find(([, n]) => Math.abs(m) >= n) || UNITS[4];
  return new Intl.RelativeTimeFormat(S.settings.lang, { numeric: 'auto' }).format(Math.round(m / size), unit);
}

// Wikipedia art is usually a logo: fit it instead of cropping.
const fit = g => g.meta?.source === 'Wikipedia' && g.image === g.hero ? 'fit' : '';

function chip(g) {
  if (g.showIcon && g.icon) return `<span class="chip img"><img src="${esc(src(g.icon))}" alt=""></span>`;
  const p = LW.platformOf(g);
  const label = p === 'emulator' ? emus().find(m => m.id === g.emulator)?.name || platLabel(p) : platLabel(p);
  return p ? `<span class="chip">${platIcon(p)}${esc(label)}</span>` : '';
}

/* ---------- toolbar ---------- */
let statusTimer;
function flash(html, err) {
  clearTimeout(statusTimer);
  const el = $('#status');
  el.innerHTML = html; el.classList.toggle('err', !!err);
  const big = Big.on && $('#big-note');
  if (big) { big.innerHTML = html; big.classList.toggle('err', !!err); }
  statusTimer = setTimeout(() => { el.textContent = ''; el.classList.remove('err'); if (Big.on) $('#big-note').textContent = ''; }, 4000);
}
function renderBar() {
  $('.search kbd').textContent = keyName('search');
  document.querySelectorAll('.bar [data-act]').forEach(b => {
    const a = b.dataset.act;
    b.innerHTML = svg(a === 'fullscreen' && S.full ? 'unfullscreen' : a);
    if (a === 'fullscreen') b.dataset.i18nTitle = S.full ? 'exitFullscreen' : 'fullscreen';
    if (a === 'details') b.hidden = baseMode() === 'settings';
    b.title = b.ariaLabel = a === 'details' ? detailsTitle() : t(b.dataset.i18nTitle);
    b.classList.toggle('on', ['settings', 'help', 'about', 'plugins'].includes(a) ? S.mode === a : a === 'new' && S.mode === 'edit' && !!S.draft?.isNew);
    b.classList.toggle('danger', a === 'deleting' && S.deleting);
  });
  const c = S.countdown;
  if (c) {
    clearTimeout(statusTimer);
    $('#status').classList.remove('err');
    $('#status').innerHTML = t('launching', `<b>${esc(game(c.id)?.name)}</b>`, `<span class="count">${c.n}</span>`) + `<kbd>${t('escCancel')}</kbd>`;
  }
}

/* ---------- list ---------- */
const playedSub = ({ stats: s = {} }) => [s.playMs ? LW.fmtDuration(s.playMs) : '', s.last ? ago(s.last) : ''].filter(Boolean).join(' · ');
// Inside one platform's library its name says nothing new. Emulator names and the user's own icons still do.
const listChip = g => S.filter === 'all' || S.filter === 'emulator' || (g.showIcon && g.icon) ? chip(g) : '';
function rowHtml(g) {
  const sub = playedSub(g);
  const art = g.showImage !== false && g.image ? `<img class="art ${fit(g)}" src="${esc(src(g.image))}" alt="">` : '<div class="art ph"></div>';
  return `<div class="row ${S.sel === g.id ? 'sel' : ''} ${S.countdown?.id === g.id ? 'launching' : ''}" data-id="${esc(g.id)}" role="option" aria-selected="${S.sel === g.id}">
    ${art}
    <button class="play" data-act="play" aria-label="${esc(t('playN', g.name))}">${svg('play')}</button>
    <div class="txt"><div class="name">${esc(g.name || t('newShortcut'))}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>
    ${listChip(g)}${favBtn(g)}${rowBtn()}
  </div>`;
}
const favBtn = g => {
  const on = LW.isFavorite(g), label = on && g.favorite === undefined ? t('favFrom', platLabel(LW.platformOf(g) || 'local')) : t(on ? 'favDel' : 'favAdd');
  return `<button class="icon-btn fav ${on ? 'on' : ''}" data-act="fav" aria-pressed="${on}" title="${esc(label)}" aria-label="${esc(`${t(on ? 'favDel' : 'favAdd')}: ${g.name}`)}">${svg('star')}</button>`;
};
const rowBtn = () => S.deleting
  ? `<button class="icon-btn danger" data-act="remove" title="${esc(t('del'))}" aria-label="${esc(t('del'))}">${svg('deleting')}</button>`
  : `<button class="icon-btn" data-act="edit" title="${esc(t('edit'))}" aria-label="${esc(t('edit'))}">${svg('edit')}</button>`;
function tileHtml(g) {
  const art = g.showImage !== false && g.image ? `<img class="${fit(g)}" src="${esc(src(g.image))}" alt="">` : `<div class="ph">${esc((g.name || '?').slice(0, 1).toUpperCase())}</div>`;
  return `<div class="tile-c ${S.sel === g.id ? 'sel' : ''} ${S.countdown?.id === g.id ? 'launching' : ''}" data-id="${esc(g.id)}" role="option" aria-selected="${S.sel === g.id}">
    <div class="cover">${art}<div class="shade"><button class="play" data-act="play" aria-label="${esc(t('playN', g.name))}">${svg('play')}</button><span>${playedSub(g).split(' · ').map((x, i) => `<i>${i ? '· ' : ''}${esc(x)}</i>`).join('')}</span>${rowBtn()}${favBtn(g)}</div></div>
    <div class="tc-meta"><div class="name">${esc(g.name)}</div>${listChip(g)}</div>
  </div>`;
}
function renderList() {
  renderSide();
  const q = S.query.trim(), v = visible(), grid = S.settings.view === 'grid';
  const canGroup = S.filter === 'all' && S.lib !== 'tags'; // elsewhere there is one platform, or the collections group the list
  const by = S.lib === 'tags' ? 'tag' : canGroup ? S.settings.group : 'none';
  const head = ({ key, games }) => key === null ? '' : `<div class="group-h">${by === 'platform' ? platIcon(key) + esc(platLabel(key)) : svg('tag') + esc(key)}<span class="n">${games.length}</span></div>`;
  const body = v.length ? LW.groupGames(v, by).map(gr =>
    head(gr) + `<div class="items ${grid ? 'grid' : 'rows'}">${gr.games.map(g => grid ? tileHtml(g) : rowHtml(g)).join('')}</div>`).join('') : '';
  $('#list').innerHTML = body ||
    `<div class="empty">${!q && S.filter !== 'all' && !S.games.some(inPlace) ? esc(t('platNone', platLabel(S.filter), t('tabOwned'))) : S.games.length ? esc(q ? t('noMatch', q) : t({ favs: 'favNone', tags: 'collNone', hidden: 'hiddenNone' }[S.lib] || 'noMatch', t('tabAll'))) : t('empty', `<kbd>${esc(keyName('new'))}</kbd>`)}</div>`;
  $('#lib-tabs').innerHTML = Object.entries(LIB_TABS).map(([k, [label, has]]) => {
    const games = S.games.filter(g => inPlace(g) && has(g));
    const n = k === 'tags' ? new Set(games.flatMap(g => g.tags)).size : games.length;
    return `<button class="mtab ${S.lib === k ? 'on' : ''}" role="tab" id="lt-${k}" aria-selected="${S.lib === k}" aria-controls="lib-panel" tabindex="${S.lib === k ? 0 : -1}" data-act="lib-tab" data-lib="${k}">${esc(t(label))}${n && k !== 'all' ? `<span class="n">${n}</span>` : ''}</button>`;
  }).join('');
  $('#lib-panel').setAttribute('aria-labelledby', `lt-${S.lib}`);
  $('#group').hidden = !canGroup;
  $('#group').ariaLabel = t('groupBy');
  $('#group').innerHTML = [['none', 'groupNone'], ['platform', 'groupPlatform']].map(([k, l]) =>
    `<option value="${k}" ${(by || 'none') === k ? 'selected' : ''}>${t(l)}</option>`).join('');
  document.querySelectorAll('[data-act=view]').forEach(b => {
    const on = (b.dataset.view === 'grid') === grid;
    b.innerHTML = svg(b.dataset.view); b.classList.toggle('on', on); b.ariaPressed = on;
    b.title = b.ariaLabel = t(b.dataset.view === 'grid' ? 'viewGrid' : 'viewList');
  });
  $('#q').placeholder = t('searchPh');
  $('#q').ariaLabel = t('searchPh');
  $('#sort').ariaLabel = t('sortBy');
  $('#sort').innerHTML = ['default', 'name', 'recent', 'played'].map(k =>
    `<option value="${k}" ${(S.settings.sort || 'default') === k ? 'selected' : ''}>${t('sort' + k[0].toUpperCase() + k.slice(1))}</option>`).join('');
  Big.render();
}

// Big screen lists the same games, so it is redrawn with the list.
function toggleFav(g) {
  if (!g) return;
  LW.toggleFavorite(g);
  save(); renderList();
  if (S.sel === g.id && S.mode === 'view') renderPanel();
}

/* ---------- charts (hand-rolled SVG, single series, accent color) ---------- */
function lineChart(pts, fmtV) {
  const W = 400, H = 130, P = { l: 2, r: 2, t: 16, b: 20 };
  const now = Date.now();
  const x0 = pts[0].t, x1 = Math.max(now, pts[pts.length - 1].t + 1);
  const yMax = Math.max(...pts.map(p => p.v)) * 1.2 || 1;
  const X = v => P.l + (v - x0) / (x1 - x0) * (W - P.l - P.r);
  const Y = v => H - P.b - v / yMax * (H - P.t - P.b);
  // Prices hold until they change, so draw steps, extended to today.
  let d = `M${X(pts[0].t)},${Y(pts[0].v)}`;
  for (const p of pts.slice(1)) d += `H${X(p.t)}V${Y(p.v)}`;
  d += `H${X(x1)}`;
  const hits = pts.map((p, i) => {
    const a = i ? (X(pts[i - 1].t) + X(p.t)) / 2 : 0;
    const b = i < pts.length - 1 ? (X(p.t) + X(pts[i + 1].t)) / 2 : W;
    return `<rect class="hit" x="${a}" y="0" width="${b - a}" height="${H}" data-tip="${esc(`${day(p.t)} · ${fmtV(p.v)}`)}" data-x="${X(p.t)}" data-y="${Y(p.v)}"/>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('history'))}">
    <line class="grid" x1="0" x2="${W}" y1="${Y(yMax / 1.2)}" y2="${Y(yMax / 1.2)}"/>
    <line class="grid" x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}"/>
    <text x="0" y="${Y(yMax / 1.2) - 4}">${esc(fmtV(yMax / 1.2))}</text>
    <text x="0" y="${H - 4}">${esc(day(x0))}</text><text x="${W}" y="${H - 4}" text-anchor="end">${esc(day(x1))}</text>
    <path class="ln" d="${d}"/>
    <line class="xh" y1="${P.t}" y2="${H - P.b}"/><circle class="xd" r="4"/>
    ${hits}
  </svg>`;
}
// vals: { t (a time) or label, v, text? }.
function barChart(vals, fmtV, title = t('last14')) {
  const at = v => v.label ?? day(v.t);
  const W = 400, H = 110, B = 18, gap = 2, bw = (W - gap * (vals.length - 1)) / vals.length;
  const max = Math.max(...vals.map(v => v.v)) || 1;
  const bars = vals.map((v, i) => {
    const x = i * (bw + gap), h = v.v / max * (H - B - 14), y = H - B - h, r = Math.min(4, h, bw / 2);
    const tip = esc(`${at(v)} · ${v.text || fmtV(v.v)}`);
    const shape = h ? `<path class="bar" d="M${x},${H - B}V${y + r}Q${x},${y} ${x + r},${y}H${x + bw - r}Q${x + bw},${y} ${x + bw},${y + r}V${H - B}Z" data-tip="${tip}"/>` : '';
    return `<rect class="hit" x="${x}" y="0" width="${bw}" height="${H}" data-tip="${tip}"/>${shape}`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
    <line class="grid" x1="0" x2="${W}" y1="${H - B}" y2="${H - B}"/>
    ${bars}
    <text x="0" y="${H - 4}">${esc(at(vals[0]))}</text><text x="${W}" y="${H - 4}" text-anchor="end">${esc(at(vals[vals.length - 1]))}</text>
  </svg>`;
}
const table = (rows, head) => `<details><summary>${t('table')}</summary><table><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></details>`;
const tile = (l, v) => `<div class="tile"><div class="l">${esc(l)}</div><div class="v">${v}</div></div>`;

/* ---------- panel ---------- */
function tabAbout(g) {
  const m = g.meta || {};
  const rows = [['developer', m.developer], ['publisher', m.publisher], ['release', m.release], ['genres', m.genres], ['source', m.source]].filter(r => r[1]);
  const desc = g.showDesc !== false && g.description ? `<p class="desc">${esc(g.description)}</p>` : `<p class="desc muted">${t('noDesc')}</p>`;
  // Wikipedia text is CC BY-SA: keep the source linked.
  const val = (k, v) => k === 'source' && m.url ? `<a href="${esc(m.url)}">${esc(v)}</a>${v === 'Wikipedia' ? ' · CC BY-SA 4.0' : ''}` : esc(v);
  return desc + (rows.length ? `<dl class="kv">${rows.map(([k, v]) => `<dt>${t(k)}</dt><dd>${val(k, v)}</dd>`).join('')}</dl>` : '') + Db.summaryHtml(g);
}
function tabStats(g) {
  const s = g.stats || {}, m = g.meta || {}, live = S.live[g.id];
  const players = canLive(g) ? (live ? num(live.players) : `<small>${t('loading')}</small>`) : null;
  const days = LW.dailyTotals(g.sessions, 14).map(d => ({ t: d.day, v: d.ms }));
  const pt = S.playtime[g.id];
  return `<div class="tiles">
      ${tile(t('playtime'), esc(LW.fmtDuration(s.playMs)))}
      ${pt?.minutes ? tile(`${t('playtime')} · ${t('platPlaytime', pt.source)}`, esc(LW.fmtDuration(pt.minutes * 6e4))) : ''}
      ${tile(t('launches'), esc(num(s.launches || 0)))}
      ${tile(t('lastPlayed'), `<small>${esc(ago(s.last))}</small>`)}
      ${players != null ? tile(t('playersNow'), players) : ''}
      ${m.metacritic != null ? tile(t('metacritic'), esc(m.metacritic)) : ''}
      ${m.reviews != null ? tile(t('reviews'), esc(num(m.reviews))) : ''}
    </div>
    <h3>${t('last14')}</h3>
    ${barChart(days, LW.fmtDuration)}
    ${table(days.filter(d => d.v).map(d => [day(d.t), LW.fmtDuration(d.v)]), [t('date'), t('playtime')])}
    ${LW.isUri(g.path) ? `<p class="note">${t('untracked')}</p>` : ''}`;
}
// What price and player providers are told about a game of the library or a store. Steam games always have a Price tab;
// others do when a provider for their platform is on.
const liveGame = g => ({ name: g.name, path: g.path || '', platform: g.service || LW.platformOf(g), steamAppId: g.steamAppId });
const canLive = g => !!g.steamAppId || Ext.hasLive(liveGame(g));
function tabPrice(g) {
  if (!canLive(g)) return `<p class="desc muted">${t('noPrice')}</p>`;
  const live = S.live[g.id];
  // Only prices in one currency are charted together: the region's, else the latest one's.
  const all = g.prices || [], cur = LW.STORE_REGIONS[S.settings.region] || 'USD', same = c => p => (p.currency || 'USD') === c;
  const prices = all.some(same(cur)) ? all.filter(same(cur)) : all.filter(same(all.at(-1)?.currency || 'USD'));
  const last = prices[prices.length - 1];
  const fmt = v => money(Math.round(v), last?.currency);
  const lowest = live?.lowest ? `${esc(money(live.lowest.cents, live.lowest.currency))} <small>${esc(day(live.lowest.t))}</small>` : live ? '—' : `<small>${t('loading')}</small>`;
  let html = `<div class="tiles">${tile(t('current'), last ? esc(money(last.cents, last.currency)) : live ? '—' : `<small>${t('loading')}</small>`)}${tile(t('lowest'), lowest)}</div>`;
  const paid = prices.some(p => p.cents);
  if (paid && prices.length > 1) {
    html += `<h3>${t('history')}</h3>${lineChart(prices.map(p => ({ t: p.t, v: p.cents })), fmt)}` +
      table(prices.map(p => [day(p.t), money(p.cents, p.currency)]).reverse(), [t('date'), t('price')]);
  } else if (paid) html += `<h3>${t('history')}</h3><p class="note">${t('onePoint')}</p>`;
  // SteamDB lets no program read its prices, so this only links to them.
  if (paid && g.steamAppId) html += `<p class="note"><a href="https://steamdb.info/app/${esc(g.steamAppId)}/">${esc(t('olderPrices'))}</a></p>`;
  const deals = (live?.deals || []).slice().sort((a, b) => a.cents - b.cents).slice(0, 8);
  if (deals.length) {
    const max = Math.max(...deals.map(d => d.cents)) || 1;
    html += `<h3>${t('stores')}</h3><div class="hbars">${deals.map(d =>
      `<div class="hbar" data-tip="${esc(`${d.store}: ${money(d.cents, d.currency)} · ${t('retail')} ${money(d.retail, d.currency)}${d.savings ? ` · −${d.savings}%` : ''}`)}">
        <span class="hl">${esc(d.store)}</span><span class="track"><span class="fill" style="width:${d.cents / max * 100}%"></span></span><span class="hv">${esc(money(d.cents, d.currency))}</span>
      </div>`).join('')}</div>`;
  }
  // Deals from a provider without prices for this region (CheapShark: US dollars only) say so.
  const other = [live?.lowest?.currency, ...deals.map(d => d.currency)].find(c => c && c !== (LW.STORE_REGIONS[S.settings.region] || 'USD'));
  if (other) html += `<p class="note">${esc(t('dealCurrency', other))}</p>`;
  if (live?.error) html += `<p class="note">${t('offline')}</p>`;
  if (!Ext.hasProvider('live')) html += `<p class="note ext-warn">${esc(t('noLive'))}</p>`;
  return html;
}

/* ---------- achievements ---------- */
const achList = g => g.achievements?.list || [];
const achSource = g => { const id = g.achievements?.source; return id && (Ext.plugins.find(p => p.id === id)?.manifest?.name || id); };

async function syncAchievements(g) {
  if (S.ach.busy.has(g.id)) return;
  S.ach.busy.add(g.id); S.ach.tried.add(g.id);
  if (S.sel === g.id) renderPanel();
  const r = await Ext.achievements(g).catch(e => ({ errors: [String(e?.message || e)] }));
  S.ach.busy.delete(g.id);
  S.ach.errors[g.id] = r.list ? (r.errors.length ? r.errors : null) : r.errors.length ? r.errors : ['none'];
  if (r.list) {
    g.achievements = { source: r.source, kind: r.kind, url: r.url, synced: Date.now(), list: LW.mergeAchievements(achList(g), r.list) };
    save();
  }
  if (S.sel === g.id && S.mode === 'view') renderPanel();
}

// A manual change is labelled until it matches what the platform last said again.
function toggleAchievement(g, id, on) {
  const a = achList(g).find(x => x.id === id);
  if (!a) return;
  a.manual = !!a.added || a.synced === undefined || on !== a.synced;
  Object.assign(a, { unlocked: on, unlockedAt: !a.manual ? a.syncedAt : on ? Date.now() : undefined });
  if (a.manual) flash(esc(t('achSetWarn', a.name)), true);
  save(); renderPanel();
}

function achItem(a) {
  const secret = a.hidden && !a.unlocked;
  const when = a.unlocked ? (a.unlockedAt ? t('achUnlockedAt', new Date(a.unlockedAt).toLocaleDateString(S.settings.lang, { dateStyle: 'medium' })) : t('achUnlocked')) : t('achLocked');
  const grade = a.grade ? `<span class="grade ${a.grade}">${esc({ ...STR.en.grades, ...STR[S.settings.lang]?.grades }[a.grade])}</span>` : '';
  return `<div class="ach ${a.unlocked ? 'on' : ''} ${secret ? 'secret' : ''}">
    <span class="ach-icon">${a.icon ? `<img src="${esc(src(a.icon))}" alt="" loading="lazy">` : svg('trophy')}</span>
    <div class="ach-t">
      <div class="ach-n"><span>${esc(a.name)}</span>${grade}${a.manual ? `<span class="tag warn" title="${esc(t('achManualTip'))}">${svg('warn')}${esc(t('manuallySet'))}</span>` : ''}</div>
      ${secret ? `<div class="ach-d muted">${esc(t('achHidden'))}</div>` : ''}
      ${a.description ? `<div class="ach-d ${secret ? 'blur' : ''}">${esc(a.description)}</div>` : ''}
      <div class="ach-m">${esc(when)}${a.percent != null ? ` · ${esc(t('achRarity', a.percent.toFixed(1)))}` : ''}</div>
    </div>
    ${a.manual ? `<button class="icon-btn" data-act="ach-undo" data-ach="${esc(a.id)}" title="${esc(a.added ? t('remove') : t('achUndo'))}" aria-label="${esc(a.added ? t('remove') : t('achUndo'))}">${svg(a.added ? 'deleting' : 'refresh')}</button>` : ''}
    <input type="checkbox" class="switch" data-ach-toggle="${esc(a.id)}" ${a.unlocked ? 'checked' : ''} aria-label="${esc(t('achToggle', a.name))}">
  </div>`;
}

function tabAchievements(g) {
  if (!S.ach.tried.has(g.id)) setTimeout(() => syncAchievements(g));
  const list = achList(g), busy = S.ach.busy.has(g.id), errs = S.ach.errors[g.id];
  const done = list.filter(a => a.unlocked).length, manual = list.filter(a => a.manual).length, pct = list.length ? Math.round(done / list.length * 100) : 0;
  const status = busy ? t('achSyncing') : g.achievements?.synced ? t('achSynced', achSource(g), ago(g.achievements.synced)) : t('achNotSynced');
  const sorted = [...list].sort((a, b) => (b.unlocked - a.unlocked) || ((b.unlockedAt || 0) - (a.unlockedAt || 0)));
  const add = S.ach.adding ? `<div class="ach-add form">
      <label for="ach-name">${t('achName')}</label><input class="input" id="ach-name">
      <label for="ach-desc">${t('achDesc')}</label><input class="input" id="ach-desc">
      <label for="ach-on">${t('achUnlocked')}</label><input type="checkbox" class="switch" id="ach-on" checked>
      <p class="note warn full">${svg('warn')}${esc(t('achAddWarn'))}</p>
      <div class="actions full"><button class="btn" data-act="ach-add-cancel">${t('cancel')}</button><button class="btn primary" data-act="ach-add-save">${t('save')}</button></div>
    </div>` : '';
  return `<div class="ach-head">
      <div class="ach-sum">${list.length ? `<span><b>${done}</b> / ${list.length} <span class="muted">· ${pct}%</span></span>` : ''}<span class="note">${esc(status)}</span></div>
      <div class="ach-acts">${g.achievements?.url ? `<a class="icon-btn" href="${esc(g.achievements.url)}" title="${esc(t('achView'))}" aria-label="${esc(t('achView'))}">${svg('external')}</a>` : ''}
      <button class="btn sm" data-act="ach-sync" ${busy ? 'disabled' : ''}>${svg('refresh')}${t('achSync')}</button>
      <button class="btn sm" data-act="ach-add">${svg('new')}${t('achAdd')}</button></div>
    </div>
    ${list.length ? `<div class="ach-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t('achProgress', done, list.length))}"><span style="width:${pct}%"></span></div>` : ''}
    ${manual ? `<p class="note warn">${svg('warn')}${esc(t('achManualWarn', manual))}</p>` : ''}
    ${errs && !busy ? `<p class="note">${esc(errs[0] === 'none' ? t('achNoSource') : t('achFailed', errs.join(' · ')))}</p>` : ''}
    ${add}
    ${list.length ? `<div class="ach-list">${sorted.map(achItem).join('')}</div>` : busy || add ? '' : `<p class="desc muted">${t('achNone')}</p>`}`;
}

// The text names the key, which the user can change.
const detailsTitle = () => t(S.settings.hidePanel ? 'showDetails' : 'hideDetails').replace('(D)', () => `(${keyName('details')})`);
// The Close button of the details panel. The toolbar button and its key bring the panel back.
const closeDetails = () => `<button class="icon-btn" data-act="details" title="${esc(detailsTitle())}" aria-label="${esc(detailsTitle())}">${svg('close')}</button>`;
function toggleDetails() {
  S.settings.hidePanel = !S.settings.hidePanel;
  save(); renderBar(); renderPanel();
}

// The game's collections, with a button that opens the list to pick from.
function collHtml(g) {
  const mine = g.tags || [], all = [...new Set([...allTags(), ...mine])];
  return `<div class="colls">${mine.map(x => `<span class="chip">${svg('tag')}<span>${esc(x)}</span></span>`).join('')}
      <button class="btn sm" data-act="coll" aria-expanded="${S.pick}">${svg('new')}${esc(t('addColl'))}</button></div>
    ${S.pick ? `<div class="coll-pick" role="group" aria-label="${esc(t('collections'))}">
      ${all.map(x => `<label class="check"><input type="checkbox" data-coll="${esc(x)}" ${mine.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}
      <div class="coll-new"><input class="input" id="coll-new" autocomplete="off" placeholder="${esc(t('newColl'))}" aria-label="${esc(t('newColl'))}">
        <button class="btn sm" data-act="coll-add">${esc(t('collAdd'))}</button></div></div>` : ''}`;
}
// Redraws the list too: the Collections tab shows what changed.
function setTags(g, tags) { g.tags = tags; save(); renderList(); renderPanel(); }

function viewHtml(g) {
  const hero = g.showImage !== false && (g.hero || g.image)
    ? `<img class="${fit(g)}" src="${esc(src(g.hero || g.image))}" data-fallback="${esc(src(g.image))}" alt="">`
    : `<div class="ph">${esc((g.name || '?').slice(0, 1).toUpperCase())}</div>`;
  const body = { about: tabAbout, stats: tabStats, price: tabPrice, achievements: tabAchievements }[S.tab](g);
  const url = Ext.storeUrl(LW.platformOf(g), g.name) || LW.storeUrl(g), store = t('openStore', platLabel(url?.includes('steampowered') ? 'steam' : LW.platformOf(g)));
  return `<div class="hero">${hero}${chip(g)}</div>
    <div class="card">
      <div class="card-head"><h2>${esc(g.name)}</h2>
        ${url ? `<a class="icon-btn" href="${esc(url)}" title="${esc(store)}" aria-label="${esc(store)}">${svg('external')}</a>` : ''}
        ${favBtn(g)}
        <button class="icon-btn" data-act="hide-game" aria-pressed="${!!g.hidden}" title="${esc(t(g.hidden ? 'unhide' : 'hide'))}" aria-label="${esc(t(g.hidden ? 'unhide' : 'hide'))}">${svg('hide')}</button>
        <button class="icon-btn" data-act="edit" title="${esc(t('edit'))}" aria-label="${esc(t('edit'))}">${svg('edit')}</button>${closeDetails()}</div>${collHtml(g)}
      <div class="tabs" role="tablist">${['about', 'stats', 'price', 'achievements'].map(k =>
        `<button class="tab ${S.tab === k ? 'on' : ''}" role="tab" aria-selected="${S.tab === k}" data-act="tab" data-tab="${k}">${t(k === 'achievements' && g.achievements?.kind === 'trophies' ? 'trophies' : k)}</button>`).join('')}</div>
      <div role="tabpanel">${body}</div>
    </div>`;
}

// The emulators plugins support (S.emus), for the two selectors that offer them. They fill in when the plugins answer.
async function loadEmus() {
  if (S.emus || !Ext.hasEmulators()) return;
  const mine = S.emus = [], list = await Ext.emulators();
  if (S.emus !== mine) return; // the plugins changed meanwhile
  S.emus = list;
  const preset = $('#emu-preset'), run = $('#f-emu');
  if (preset) preset.innerHTML = presetOptions();
  if (run) run.innerHTML = runWithOptions(run.value);
}
const emuKey = (p, e) => `${p.id}/${e.id}`;
const pluginEmu = key => { for (const p of S.emus || []) for (const e of p.list) if (emuKey(p, e) === key) return e; };
// One group per plugin with the emulators pick keeps, installed ones first.
const emuGroups = (pick, option) => (S.emus || []).map(p => [p, p.list.filter(pick).sort((a, b) => !a.path - !b.path)]).filter(([, l]) => l.length)
  .map(([p, l]) => `<optgroup label="${esc(p.name)}">${l.map(e => option(emuKey(p, e), e)).join('')}</optgroup>`).join('');
const presetOptions = () => emuGroups(() => true, (k, e) => opt(k, e.path ? t('emuFound', e.name) : e.name)) + opt('', t('emuCustom'));
// "Run with": the user's emulators, then the installed ones a plugin found, which saving the shortcut sets up.
const runWithOptions = sel => opt('', t('direct'), sel || '') + emus().map(m => opt(m.id, m.name, sel)).join('')
  + emuGroups(e => e.path && !e.needsSetup && !emus().some(m => m.name === e.name), (k, e) => opt(`new:${k}`, e.name, sel));
function addEmu(e) {
  const m = { id: crypto.randomUUID(), name: e?.name || t('emuCustom'), path: e?.path || '', args: e?.args || '"{rom}"' };
  S.settings.emulators = [...emus(), m];
  return m.id;
}

function editHtml(d) {
  loadEmus();
  const sw = (n, on) => `<input type="checkbox" class="switch" name="${n}" ${on !== false ? 'checked' : ''}>`;
  return floatHtml(d.isNew ? t('newShortcut') : d.name, `<form class="form" id="form" autocomplete="off">
      <label for="f-name">${t('name')}</label><input class="input" id="f-name" name="name" value="${esc(d.name)}">
      <label for="f-path">${t('path')}</label>
      <div class="field"><input class="input" id="f-path" name="path" value="${esc(d.path)}" placeholder="steam://rungameid/730">
        <button type="button" class="btn" data-act="browse" data-for="path">${svg('folder')}</button></div>
      <label for="f-plat">${esc(t('gameStore'))}</label>
      <select class="input" id="f-plat" name="platform">${opt('', t('storeAuto'), d.platform || '')}${[...new Set([...PLATS.slice(0, 4), ...S.games.map(x => x.platform), d.platform].filter(Boolean))].map(p => opt(p, platLabel(p), d.platform)).join('')}</select>
      <label for="f-tags">${t('tags')}</label>
      <input class="input" id="f-tags" name="tags" value="${esc((d.tags || []).join(', '))}" placeholder="${esc(t('tagsPh'))}" list="tag-list">
      <datalist id="tag-list">${allTags().map(x => `<option value="${esc(x)}">`).join('')}</datalist>
      ${hasEmus() || d.emulator ? `<label for="f-emu">${t('runWith')}</label>
      <select class="input" id="f-emu" name="emulator">${runWithOptions(d.emulator)}</select>` : ''}
      ${LINUX() ? `<label for="f-compat">${t('compat')}</label>
      <select class="input" id="f-compat" name="compat"><option value="">${esc(t('useDefault', compatLabel(S.settings.compatDefault)))}</option>${compatOptions(d.compat)}</select>` : ''}
      <label for="f-lang">${t('gameLang')}</label>
      <div><select class="input" id="f-lang" name="lang"><option value="">${t('langDefault')}</option>${GAME_LANGS.map(c =>
        `<option value="${c}" ${d.lang === c ? 'selected' : ''}>${esc(langLabel(c))}</option>`).join('')}</select>
        <div class="note">${t('gameLangNote')}</div></div>
      <hr>
      <label>${t('artwork')}</label>${sw('showImage', d.showImage)}
      <label for="f-image">${t('artPath')}</label>
      <div class="field"><input class="input" id="f-image" name="image" value="${esc(d.image)}" placeholder="https://… or /path/to/image.jpg">
        <button type="button" class="btn" data-act="browse" data-for="image" data-kind="image">${svg('folder')}</button>
        <button type="button" class="btn" data-act="fetch">${svg('fetch')}${t('fetch')}</button></div>
      <span></span><div>${d.image ? `<img class="preview" id="p-image" src="${esc(src(d.image))}" alt="">` : '<img class="preview" id="p-image" alt="" hidden>'}<div class="note" id="fetch-note"></div></div>
      <hr>
      <label>${t('icon')}</label>${sw('showIcon', d.showIcon)}
      <label for="f-icon">${t('iconPath')}</label>
      <div class="field"><input class="input" id="f-icon" name="icon" value="${esc(d.icon)}">
        <button type="button" class="btn" data-act="browse" data-for="icon" data-kind="image">${svg('folder')}</button>
        <img class="preview sm" id="p-icon" src="${esc(src(d.icon))}" alt="" ${d.icon ? '' : 'hidden'}></div>
      <hr>
      <label>${t('description')}</label>${sw('showDesc', d.showDesc)}
      <textarea class="input full" name="description" aria-label="${esc(t('description'))}">${esc(d.description)}</textarea>
    </form>`, `${d.isNew ? '' : `<button class="btn danger" data-act="edit-remove">${svg('deleting')}<span>${esc(t('remove'))}</span></button>`}
    <button class="btn" data-act="float-close">${t('cancel')}</button><button class="btn primary" data-act="save">${t('save')}</button>`);
}

// The Settings page fills the window. Sections: [id, label, icon]. Plugins, languages, gallery and data come from extensions.js.
const SET_SECS = () => [['general', 'setGeneral', 'settings'], ['themes', 'x:themes', 'palette'], ['keys', 'setKeys', 'keyboard'], ...(LINUX() ? [['compat', 'compat', 'monitor']] : []),
  ...(hasEmus() ? [['emulators', 'emulators', 'gamepad']] : []), ['plugins', 'x:plugins', 'plugins'], ['langs', 'x:langs', 'globe'], ['gallery', 'x:gallery', 'github'], ['data', 'setData', 'folder']];
const secLabel = l => l.startsWith('x:') ? xt(l.slice(2)) : t(l);

function settingsSection(sec) {
  // The color picker needs #rrggbb; a theme may use any CSS color, so fall back to the default accent.
  const live = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const a = S.settings.accent || (/^#[\da-f]{6}$/i.test(live) ? live : '#5e6ad2');
  const rgb = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  switch (sec) {
    case 'general': return setting(t('language'), `<select class="input" id="s-lang">${languages().map(l =>
        `<option value="${esc(l.id)}" ${l.id === S.settings.lang ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select>`, { id: 's-lang' })
      + setting(t('region'), `<select class="input" id="s-region">${Object.keys(LW.STORE_REGIONS).map(r => [r, regionName(r)]).sort((a, b) => a[1].localeCompare(b[1])).map(([r, n]) =>
        `<option value="${r}" ${r === (S.settings.region || 'us') ? 'selected' : ''}>${esc(n)} · ${LW.STORE_REGIONS[r]}</option>`).join('')}</select>
        <p class="note">${t('regionNote')}</p>`, { id: 's-region' })
      + setting(t('updates'), `<select class="input" id="s-updates">${[['stable', 'updStable'], ['nightly', 'updNightly'], ['off', 'updOff']].map(([k, l]) => opt(k, t(l), updateChannel())).join('')}</select>
        <p class="note">${esc(t('updNote'))}</p><div class="note" id="update-note" aria-live="polite">${updateNote()}</div>`, { id: 's-updates' })
      + setting(pt('setup'), `<div class="field"><button class="btn" data-act="page" data-page="setup">${esc(pt('runSetup'))}</button></div>`)
      + setting(pt('walk'), learnBtns());
    case 'keys': return keysHtml();
    case 'themes': return Ext.themeTabs() + (Ext.ui.look === 'bigs' ? Ext.section('bigs') : setting(xt('navTitle'), `<label class="check"><input type="checkbox" class="switch" id="s-nav" ${barNav() ? 'checked' : ''}>${esc(xt('navBar'))}</label>
        <p class="note">${esc(xt('navNote'))}</p>`)
      + setting(t('accent'), `<div class="field wrap"><input type="color" id="s-color" value="${esc(a)}" aria-label="${esc(t('accent'))}">
        <input class="input hex" id="s-hex" value="${esc(a)}" maxlength="7" aria-label="HEX">
        ${rgb.map((v, i) => `<input class="input num" type="number" min="0" max="255" data-rgb="${i}" value="${v}" aria-label="${'RGB'[i]}">`).join('')}
        <button class="btn primary" data-act="apply">${t('apply')}</button></div>
        <p class="note">${esc(xt('themeAccentNote'))}</p>`)
      + setting(xt('wallpaper'), Ext.wallpaperForm(), { id: 'wp-mode' }) + Ext.section('themes'));
    case 'compat': return setting(t('compatDefault'), `<select class="input" id="s-compat">${compatOptions(S.settings.compatDefault || 'native')}</select>
        <p class="note">${t('compatNote')}</p>`, { id: 's-compat' })
      + setting(t('profiles'), `<p class="note">${esc(S.compat.tools.length ? t('ppHint') : t('noTools'))}</p>
        <div class="field"><button class="btn" data-act="pp-add">${svg('new')}${t('addProfile')}</button></div>`)
      + profiles().map(profileHtml).join('');
    case 'emulators': loadEmus(); return setting(t('newEmulator'), `<div class="field"><select class="input" id="emu-preset">${presetOptions()}</select>
          <button class="btn" data-act="emu-add">${svg('new')}${t('addEmulator')}</button></div>
        <p class="note">${esc(t('argsHint'))}</p>${Ext.hasEmulators() ? '' : `<p class="note">${esc(t('emuNoPlugin'))}</p>`}`, { id: 'emu-preset' })
      + emus().map((m, i) => `<section class="set emu" data-i="${i}">
        <div class="set-h"><input class="input" data-emu="name" value="${esc(m.name)}" placeholder="${esc(t('emuName'))}" aria-label="${esc(t('emuName'))}">
          <button class="icon-btn" data-act="emu-remove" title="${esc(t('remove'))}" aria-label="${esc(t('remove'))}">${svg('deleting')}</button></div>
        <div class="set-c">
          ${setOpt(t('emuPath'), `<div class="field"><input class="input" data-emu="path" value="${esc(m.path)}" aria-label="${esc(t('emuPath'))}">
            <button class="btn" data-act="emu-browse" title="${esc(t('browse'))}" aria-label="${esc(t('browse'))}">${svg('folder')}</button></div>`)}
          ${setOpt(t('emuArgs'), `<input class="input mono" data-emu="args" value="${esc(m.args)}" aria-label="${esc(t('emuArgs'))}">`)}
        </div></section>`).join('');
    default: return Ext.section(sec);
  }
}

function renderSettings() {
  const secs = SET_SECS();
  if (!secs.some(([k]) => k === S.setSec)) S.setSec = 'general';
  const [, label] = secs.find(([k]) => k === S.setSec);
  $('#set-nav').innerHTML = `<button class="side-item" data-act="settings-close">${svg('close')}<span>${esc(t('backToLib'))}</span></button>
    <div class="side-h">${esc(t('settings'))}</div>
    ${secs.map(([k, l, icon]) => `<button class="side-item ${S.setSec === k ? 'on' : ''}" data-act="set-sec" data-sec="${k}" ${S.setSec === k ? 'aria-current="page"' : ''}>${svg(icon)}<span>${esc(secLabel(l))}</span></button>`).join('')}`;
  $('#set-body').innerHTML = Ext.ui.edit ? Ext.section() : setPage(secLabel(label), settingsSection(S.setSec), S.setSec === 'themes' ? '' : Ext.newButton(S.setSec));
}

// Modes shown in a floating panel. S.under is the mode it floats over, which closing it returns to.
const FLOATS = { edit: () => editHtml(S.draft), libraries: () => librariesPage(), about: () => aboutPage(), help: () => helpPage(), legal: () => legalPage(), licenses: () => licensesPage(), bug: () => bugPage(), changelog: () => changelogPage() };
const baseMode = () => S.mode in FLOATS ? S.under : S.mode;
function openFloat(mode) {
  S.under = baseMode() === 'setup' ? 'view' : baseMode();
  Object.assign(S, { mode, draft: null });
}
function closeFloat() { Object.assign(S, { mode: S.mode in FLOATS ? S.under : 'view', draft: null }); render(); }
const floatHtml = (title, body, acts = '', cls = '') => `<div class="island ask float ${cls}" role="dialog" aria-modal="true" aria-labelledby="ov-title" tabindex="-1">
    <div class="island-head"><h2 id="ov-title">${esc(title)}</h2><button class="icon-btn" data-act="float-close" title="${esc(t('close'))}" aria-label="${esc(t('close'))}">${svg('close')}</button></div>
    <div class="island-body page">${body}</div>
    ${acts && `<div class="island-acts">${acts}</div>`}
  </div>`;

// Setup, install links, Wrapped and the FLOATS lie over the blurred app, which can't be used until they close.
function renderOverlay() {
  const o = $('#overlay'), key = Ext.ui.link ? 'link' : Stats.wrap ? `wrap${Stats.wrap.at}` : S.mode === 'setup' ? `setup${S.setupStep || 0}`
    : S.mode === 'edit' ? `edit:${S.draft.id}` : S.mode in FLOATS ? S.mode : '';
  // What was typed in the open editor survives a redraw, or an install link that covers it.
  if (S.mode === 'edit' && o.dataset.key === `edit:${S.draft.id}`) readForm();
  const same = o.dataset.key === key, top = same && o.querySelector('.island-body')?.scrollTop;
  const controls = () => [...o.querySelectorAll('a, button, input, select, textarea, summary')];
  const at = same ? controls().indexOf(document.activeElement) : -1;
  o.dataset.key = key;
  o.hidden = !key;
  $('main').toggleAttribute('inert', !!key);
  o.innerHTML = Ext.ui.link ? Ext.linkHtml() : Stats.wrap ? Stats.wrapHtml() : S.mode in FLOATS ? FLOATS[S.mode]() : key ? setupPage() : '';
  if (!key) return;
  Big.stop(); // an install link needs the app's own window
  // Redrawing the same page keeps its scroll position and focus; a new one starts at the top.
  if (top) o.querySelector('.island-body').scrollTop = top;
  if (at >= 0) controls()[at]?.focus(); else if (!same) o.querySelector('.island').focus();
}

function renderPanel() {
  const g = cur(), base = baseMode(), settings = base === 'settings';
  $('main').classList.toggle('settings-on', settings);
  if ($('main').classList.contains('no-panel') !== !!S.settings.hidePanel) { $('main').classList.toggle('no-panel'); applyTheme(); } // the grid has no place for it
  renderOverlay();
  if (S.mode === 'libraries' && !S.scan) scanLibraries(); // opened, or the plugins changed meanwhile
  if (settings) return renderSettings();
  if (S.settings.hidePanel) { $('#panel').innerHTML = ''; return; } // closed: nothing to draw, or to load for it
  const item = base === 'store' && withOwnership([findStoreItem(S.store.sel)].filter(Boolean))[0];
  const typed = $('#coll-new'), typing = typed && typed === document.activeElement; // a late answer redraws the panel under it
  $('#panel').innerHTML = base === 'store' ? storeInfoHtml(item) : base === 'offer' ? Offers.panelHtml() : g ? viewHtml(g) : '';
  const field = typed && $('#coll-new');
  if (field) { field.value = typed.value; if (typing) field.focus(); }
  if (S.mode === 'view' && g && (S.tab === 'stats' || S.tab === 'price') && canLive(g)) loadLive(g);
  if (S.mode === 'view' && g && S.tab === 'stats' && !(g.id in S.playtime)) loadPlaytime(g);
  if (item || (S.mode === 'view' && g && S.tab === 'about')) Db.loadSummary(item || g);
}

// Playtime the game's platform recorded, once per session per game.
async function loadPlaytime(g) {
  S.playtime[g.id] = null;
  S.playtime[g.id] = await Ext.playtime(g).catch(() => null);
  if (S.playtime[g.id] && S.sel === g.id && S.mode === 'view' && S.tab === 'stats') renderPanel();
}
function render() { renderBar(); renderTabs(); renderList(); renderPanel(); }

/* ---------- main sections: the library, Not installed, Explore… (nav.js opens them) ---------- */
const listOf = v => Array.isArray(v) ? v : [];
let bannerI = 0, storeSearchTimer;
const chipBtn = (act, key, val, label, icon = '') => `<button class="chip-btn ${val === key ? 'on' : ''}" data-act="${act}" data-v="${esc(key)}" aria-pressed="${val === key}">${icon}${esc(label)}</button>`;

// Fetch one store list once per session: 'owned', 'trending', 'popular' or 'wishlist'.
async function loadStore(which) {
  if (S.store[which] !== null) return;
  S.store[which] = 'loading';
  const gen = S.gen;
  let r;
  const part = items => {
    if (gen !== S.gen || !items.length) return;
    S.store[which] = items;
    if (S.main !== 'library') renderStore();
  };
  try { r = which === 'owned' ? await Ext.owned() : which === 'wishlist' ? await Ext.wishlist(myWishes().map(g => g.steamAppId).filter(Boolean)) : await Ext.trending(which, part); }
  catch (e) { r = { error: String(e?.message || e) }; }
  if (gen !== S.gen) return; // the plugin setup changed while loading; a newer request owns the cache
  S.store[which] = r;
  if (S.main !== 'library') renderStore();
}

// A store item is "in the library" when a shortcut points at the same game. Returns the check, to run on a whole list.
function inLibrary() {
  const ids = new Set(S.games.map(x => x.steamAppId || LW.steamIdFromPath(x.path))), paths = new Set(S.games.map(x => x.path)), names = new Set(S.games.map(x => LW.norm(x.name)));
  return g => (!!g.steamAppId && ids.has(g.steamAppId)) || (!!g.launch && paths.has(g.launch)) || names.has(LW.norm(g.name));
}

// Mark Explore results the user owns, using the owned list (Steam by app id, Epic and GOG by name).
function withOwnership(list) {
  const owned = listOf(S.store.owned);
  const byKey = new Map(owned.map(g => [g.key, g]));
  const byId = new Map(owned.filter(g => g.service === 'steam').map(g => [g.steamAppId, g]));
  const byName = new Map(owned.map(g => [`${g.service}:${LW.norm(g.name)}`, g])), has = inLibrary();
  return list.map(g => {
    const o = byKey.get(g.key) || (g.service === 'steam' && byId.get(g.steamAppId)) || byName.get(`${g.service}:${LW.norm(g.name)}`);
    const lib = has(g);
    return o || lib ? { ...g, owned: true, installed: !!o?.installed || lib } : g;
  });
}

// The games the user added to their wishlist here. The ones a service lists are in S.store.wishlist, marked as listed.
const myWishes = () => S.settings.wishlist || [];
const wished = g => myWishes().some(w => w.key === g.key);
const listed = g => listOf(S.store.wishlist).some(w => w.listed && w.key === g.key);

// What the grid shows: { items } once loaded, or { state } while loading or after an error.
function storeSource() {
  const st = S.store, q = st.q.trim();
  if (S.main === 'owned') {
    if (!Array.isArray(st.owned)) return { state: st.owned?.error ? 'error' : 'loading' };
    const has = inLibrary();
    return { items: st.owned.filter(g => !g.dlc === !st.dlc && !g.installed && !has(g)), empty: st.dlc ? 'dlcEmpty' : 'ownedEmpty' };
  }
  if (S.main === 'wishlist') {
    const items = withOwnership(LW.wishItems(myWishes(), listOf(st.wishlist)));
    return !items.length && st.wishlist === 'loading' ? { state: 'loading' } : { items, empty: 'wishEmpty' };
  }
  if (q.length > 1 && st.search?.q === q) return { items: withOwnership(st.search.items), pending: st.search.pending, found: true };
  const list = st[st.sort];
  if (!Array.isArray(list)) return { state: list?.error ? 'error' : 'loading' };
  return { items: withOwnership(list) };
}

const findStoreItem = key => [listOf(S.store.owned), listOf(S.store.trending), listOf(S.store.popular), listOf(S.store.search?.items), listOf(S.store.wishlist), myWishes()]
  .flat().find(g => g.key === key);
const priceHtml = g => !g.price ? '' : g.price.discount && g.price.base
  ? `<s>${esc(money(g.price.base, g.price.currency))}</s> <b>${esc(money(g.price.cents, g.price.currency))}</b> <span class="disc">−${g.price.discount}%</span>`
  : esc(money(g.price.cents, g.price.currency));

// A game without a cover shows its name.
const storeArt = (g, img) => g.image ? img : `<span class="offer-ph" aria-hidden="true">${esc(g.name)}</span>`;
function storeCard(g) {
  // Everything in Not installed is owned, so the badge only marks ownership elsewhere.
  const badge = g.installed ? 'installed' : g.owned && S.main !== 'owned' ? 'owned' : g.badge;
  return `<div class="scard" data-act="store-open" data-key="${esc(g.key)}" role="link" tabindex="0" title="${esc(t('openStore', platLabel(g.service)))}">
    <div class="cover">${storeArt(g, `<img src="${esc(g.image)}" alt="" loading="lazy">`)}
      ${badge ? `<span class="badge ${badge}">${esc(t(badge))}</span>` : ''}
      <button class="icon-btn info" data-act="store-info" data-key="${esc(g.key)}" title="${esc(t('details'))}" aria-label="${esc(`${t('details')}: ${g.name}`)}">${svg('about')}</button></div>
    <div class="smeta"><div class="name">${esc(g.name)}</div>
      <div class="sub">${platIcon(g.service)}<span>${esc(platLabel(g.service))}</span>${g.players ? `<span>· ${esc(num(g.players))} ${esc(t('peak'))}</span>` : ''}
        ${g.owned ? '' : `<span class="price">${priceHtml(g)}</span>`}</div></div>
  </div>`;
}

// What the open store tab is missing: no game service (Not installed) or no metadata provider (every tab).
function storeWarnings() {
  const missing = [S.main === 'owned' && !Ext.hasServices() && 'noServices', !Ext.hasProvider(S.main === 'explore' ? 'trending' : 'items') && 'noMeta'].filter(Boolean);
  return missing.map(k => `<div class="note warn store-warn" role="alert">${svg('warn')}<span>${esc(`${t(k)} ${t('fixHint')}`)}</span>
    <button class="btn sm" data-act="plugins" data-ext-tab="plugins">${svg('plugins')}${esc(t('openPlugins'))}</button>
    <button class="btn sm" data-act="page" data-page="setup">${esc(pt('runSetup'))}</button></div>`).join('');
}

// Recommendations the user can see: adult games only with the toggle on, and never ones they hid.
const storeHidden = g => (S.settings.hiddenStore || []).includes(g.key);
const storeShown = g => (S.settings.showAdult || !g.adult) && !storeHidden(g);
const bannerItems = () => listOf(S.store.trending).filter(g => g.service === 'steam' && storeShown(g)).slice(0, 5);
function bannerHtml() {
  if (S.main !== 'explore' || !Ext.hasProvider('trending')) return '';
  const items = bannerItems();
  if (!items.length) return `<div class="banner ph">${esc(S.store.trending?.error ? t('storeError') : t('loading'))}</div>`;
  bannerI %= items.length;
  return `<div class="banner" aria-roledescription="carousel">${items.map((g, i) => `
    <div class="slide ${i === bannerI ? 'on' : ''}" data-act="store-open" data-key="${esc(g.key)}" aria-hidden="${i !== bannerI}">
      <img src="${esc(g.hero || g.image)}" data-fallback="${esc(g.image)}" alt="">
      <div class="slide-txt"><div class="kicker">${svg('trend')}${esc(t('trendingSteam'))} · #${i + 1}</div>
        <h2>${esc(g.name)}</h2><p>${esc(g.description)}</p>
        <div class="slide-meta"><span class="price">${priceHtml(g)}</span>
          <button class="btn" data-act="store-info" data-key="${esc(g.key)}">${svg('about')}${esc(t('details'))}</button></div></div>
    </div>`).join('')}
    <div class="dots">${items.map((g, i) => `<button class="dot ${i === bannerI ? 'on' : ''}" data-act="banner-go" data-i="${i}" aria-label="${esc(g.name)}"></button>`).join('')}</div>
  </div>`;
}
function showSlide() {
  document.querySelectorAll('.banner .slide').forEach((el, i) => { el.classList.toggle('on', i === bannerI); el.ariaHidden = i !== bannerI; });
  document.querySelectorAll('.banner .dot').forEach((el, i) => el.classList.toggle('on', i === bannerI));
}
// Rotate the banner unless the pointer is on it or the store is hidden.
setInterval(() => {
  const n = bannerItems().length;
  if (S.main !== 'explore' || !n || document.hidden || $('.banner:hover')) return;
  bannerI = (bannerI + 1) % n; showSlide();
}, 7000);

// The tabs of Not installed: games, and the DLC that some libraries list apart.
function ownedTabs() {
  const bar = $('#db-tabs'), focused = bar.contains(document.activeElement);
  bar.hidden = false;
  bar.innerHTML = [['', 'ownedGames'], ['1', 'ownedDlc']].map(([v, l]) => {
    const on = !!v === S.store.dlc;
    return `<button class="mtab ${on ? 'on' : ''}" role="tab" aria-selected="${on}" aria-controls="store" tabindex="${on ? 0 : -1}" data-act="owned-tab" data-v="${v}">${esc(t(l))}</button>`;
  }).join('');
  if (focused) bar.querySelector('.on').focus();
}
function renderStore() {
  if (S.main === 'apps') return renderApps();
  if (S.main === 'stats') return Stats.render();
  if (S.main === 'db') return Db.render();
  if (S.main === 'offers') return Offers.render();
  if (S.main.includes(':')) return Pages.render();
  const explore = S.main === 'explore', wish = S.main === 'wishlist', st = S.store;
  const typing = document.activeElement?.id === 'sq';
  if (S.main === 'owned') ownedTabs();
  const src = storeSource();
  const services = platsIn(Object.fromEntries((src.items || []).map(g => [g.service, 1])));
  const hiddenN = (src.items || []).filter(storeHidden).length;
  if (st.svc === 'hidden' ? !hiddenN : st.svc !== 'all' && !services.includes(st.svc)) st.svc = 'all';
  const find = explore ? 'searchStore' : wish ? 'searchWish' : 'searchOwned';
  const failed = wish && st.wishlist?.error;
  $('#store').innerHTML = `${storeWarnings()}${failed ? `<div class="note warn store-warn" role="alert">${svg('warn')}<span>${esc(`${t('storeError')}: ${failed}`)}</span></div>` : ''}${bannerHtml()}
    <div class="store-tools">
      <label class="search">${svg('search')}<input id="sq" type="search" autocomplete="off" spellcheck="false" value="${esc(st.q)}" placeholder="${esc(t(find))}" aria-label="${esc(t(find))}"></label>
      <div class="chips" role="group">${chipBtn('store-svc', 'all', st.svc, t('svcAll'))}${services.map(s => chipBtn('store-svc', s, st.svc, platLabel(s), platIcon(s))).join('')}${hiddenN ? chipBtn('store-svc', 'hidden', st.svc, `${t('hiddenSec')} · ${hiddenN}`, svg('hide')) : ''}</div>
      <button class="chip-btn ${S.settings.showAdult ? 'on' : ''}" data-act="store-adult" aria-pressed="${!!S.settings.showAdult}" title="${esc(t('adultNote'))}">${esc(t('showAdult'))}</button>
      ${explore ? `<div class="chips" role="group">${chipBtn('store-sort', 'trending', st.sort, t('sortTrending'), svg('trend'))}${chipBtn('store-sort', 'popular', st.sort, t('sortPopular'))}</div>` : ''}
      ${wish ? `<button class="btn sm" data-act="wish-refresh" ${st.wishlist === 'loading' ? 'disabled' : ''}>${svg('refresh')}${esc(st.wishlist === 'loading' ? t('loading') : xt('statsRefresh'))}</button>` : ''}
    </div>
    <div id="store-grid"></div>
    ${explore && Ext.hasProvider('trending') ? `<p class="note">${esc(t('storeSource', Ext.providerNames('trending').join(', '), regionName(S.settings.region || 'us')))}</p>` : ''}${wish ? `<p class="note">${esc(t('wishNote'))}</p>` : ''}`;
  renderStoreGrid();
  if (typing) { const q = $('#sq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}

function renderStoreGrid() {
  const grid = $('#store-grid');
  if (!grid) return;
  const src = storeSource();
  // No chart provider: the warning above says why the grid is empty.
  if (S.main === 'explore' && !Ext.hasProvider('trending') && !S.store.search) { grid.className = ''; grid.textContent = ''; return; }
  if (src.state) { grid.className = 'store-empty'; grid.textContent = t(src.state === 'error' ? 'storeError' : 'loading'); return; }
  const q = S.store.q.trim();
  const svc = S.store.svc;
  const items = src.items.filter(g => (svc === 'hidden' ? storeHidden(g) : storeShown(g) && (svc === 'all' || g.service === svc)) && (S.settings.showAdult || !g.adult) && (src.found || LW.matches(g, q)));
  grid.className = items.length ? 'store-grid' : 'store-empty';
  if (!items.length) { grid.textContent = t(src.pending ? 'storeSearching' : !q && src.empty ? src.empty : 'storeNone'); return; }
  grid.innerHTML = items.map(storeCard).join('');
}

// Explore searches the stores as you type; Not installed and Wishlist only filter what is loaded.
function searchStoreSoon() {
  clearTimeout(storeSearchTimer);
  const q = S.store.q.trim();
  if (S.main !== 'explore' || q.length < 2) return;
  storeSearchTimer = setTimeout(async () => {
    const gen = S.gen;
    S.store.search = { q, pending: true, items: [] };
    renderStoreGrid();
    let items;
    const part = got => {
      if (S.store.search?.q !== q || gen !== S.gen) return;
      S.store.search.items = got;
      renderStoreGrid();
    };
    try { items = await Ext.search(q, part); } catch { items = []; }
    if (S.store.search?.q !== q || gen !== S.gen) return; // a newer search, or the plugin setup changed
    S.store.search = { q, items };
    renderStore();
  }, 450);
}

function openMain(tab) {
  S.main = tab;
  Object.assign(S.store, { q: '', svc: 'all', dlc: false, search: null });
  if (S.mode === 'store' || S.mode === 'offer') S.mode = 'view';
  renderTabs(); renderPanel();
  if (tab === 'library') return renderList();
  refreshStore();
}

/* ---------- Apps tab: programs installed on this computer ---------- */
// Scanned once per session (Rescan scans again). Tags are kept in settings.appTags by app id.
const appTags = a => S.settings.appTags?.[a.id] || [];
const catLabel = c => LW.APP_CATS.includes(c) || c === 'Other' ? t('cat' + c) : c;
const findApp = el => listOf(S.apps.list).find(x => x.id === el?.closest('[data-app]')?.dataset.app);

// Asks the apps plugins once per session; Rescan and plugin changes ask again.
async function loadApps(force) {
  if (S.apps.list === 'loading' || (Array.isArray(S.apps.list) && !force)) return showApps();
  const gen = S.gen;
  S.apps.list = 'loading';
  showApps();
  let r;
  try { r = await Ext.apps(); } catch (e) { r = { error: String(e?.message || e) }; }
  if (gen !== S.gen) return; // the plugin setup changed meanwhile; a newer load owns the list
  S.apps.list = r;
  showApps();
}
// The Apps tab when it is open; the sidebar lists apps either way.
const showApps = () => { if (S.main === 'apps') renderApps(); else renderSide(); if (Big.tab === 'apps') Big.render(); };

// S.apps.cat: 'all', a category, or 'tag:<tag>'.
const inAppFilter = x => S.apps.cat === 'all' || (S.apps.cat.startsWith('tag:') ? x.tags.includes(S.apps.cat.slice(4)) : x.category === S.apps.cat);
const appCats = list => [...new Set(list.map(x => x.category))].sort((x, y) => catLabel(x).localeCompare(catLabel(y)));
const appTagList = () => [...new Set(Object.values(S.settings.appTags || {}).flat())].sort((x, y) => x.localeCompare(y));

// The sidebar's Apps section: all apps and tags, plus the categories while the tab is open.
function appsSide() {
  if (!Ext.hasApps()) return '';
  const list = listOf(S.apps.list).map(x => ({ ...x, tags: appTags(x) }));
  const item = (v, label, n, icon) => `<button class="side-item ${S.main === 'apps' && S.apps.cat === v ? 'on' : ''}" data-act="apps-filter" data-v="${esc(v)}">${icon}<span>${esc(label)}</span><span class="n">${Array.isArray(S.apps.list) ? n : ''}</span></button>`;
  const tags = appTagList().filter(x => list.some(a => a.tags.includes(x)));
  return `<div class="side-h">${esc(t('tabApps'))}</div>${item('all', t('allApps'), list.length, svg('grid'))}
    ${S.main === 'apps' ? appCats(list).map(c => item(c, catLabel(c), list.filter(a => a.category === c).length, svg('folder'))).join('') : ''}
    ${tags.length ? `<div class="side-h">${esc(t('appTagsH'))}</div>` + tags.map(x => item('tag:' + x, x, list.filter(a => a.tags.includes(x)).length, svg('tag'))).join('') : ''}`;
}

function renderApps() {
  const a = S.apps, list = listOf(a.list), by = S.settings.appsGroup || 'category';
  const typing = document.activeElement?.id === 'aq';
  const cats = appCats(list), tags = appTagList();
  if (a.cat.startsWith('tag:') ? !tags.includes(a.cat.slice(4)) : a.cat !== 'all' && !cats.includes(a.cat)) a.cat = 'all';
  renderSide();
  $('#store').innerHTML = `${Ext.hasApps() ? '' : `<div class="note warn store-warn" role="alert">${svg('warn')}<span>${esc(`${t('noAppsPlugin')} ${t('fixHint')}`)}</span>
      <button class="btn sm" data-act="plugins" data-ext-tab="plugins">${svg('plugins')}${esc(t('openPlugins'))}</button></div>`}
    <div class="store-tools">
      <label class="search">${svg('search')}<input id="aq" type="search" autocomplete="off" spellcheck="false" value="${esc(a.q)}" placeholder="${esc(t('searchApps'))}" aria-label="${esc(t('searchApps'))}"></label>
      <select id="apps-group" class="input" aria-label="${esc(t('groupBy'))}">${[['category', 'groupCategory'], ['tag', 'groupAppTag'], ['none', 'groupNone']].map(([k, l]) =>
        `<option value="${k}" ${by === k ? 'selected' : ''}>${esc(t(l))}</option>`).join('')}</select>
      <div class="seg">${['list', 'grid'].map(k => { const on = (S.settings.appsView === 'grid') === (k === 'grid'), l = esc(t(k === 'grid' ? 'viewGrid' : 'viewList')); return `<button class="icon-btn ${on ? 'on' : ''}" data-act="apps-view" data-view="${k}" aria-pressed="${on}" title="${l}" aria-label="${l}">${svg(k)}</button>`; }).join('')}</div>
      ${Ext.appTiler() ? `<button class="btn sm" data-act="ext-settings" data-id="${esc(Ext.appTiler().id)}">${svg('settings')}${esc(xt('configure'))}</button>` : ''}
      <button class="btn sm" data-act="apps-scan" ${a.list === 'loading' ? 'disabled' : ''}>${svg('refresh')}${esc(t('rescan'))}</button>
      ${cats.length && barNav() ? `<div class="chips wrap" role="group">${chipBtn('apps-cat', 'all', a.cat, t('svcAll'))}${cats.map(c => chipBtn('apps-cat', c, a.cat, catLabel(c))).join('')}</div>` : ''}
    </div>
    <div id="apps-list"></div>`;
  Ext.sizeAppTiles();
  renderAppsList();
  if (typing) { const q = $('#aq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}

function appHtml(x, grid) {
  const play = `<button class="play" data-act="app-run" aria-label="${esc(t('playN', x.name))}">${svg('play')}</button>`;
  const icon = x.icon ? `<img class="app-ic" src="${esc(src(x.icon))}" alt="">` : `<span class="app-ic ph" aria-hidden="true">${esc(x.name.slice(0, 1).toUpperCase())}</span>`;
  const text = `<div class="txt"><div class="name" title="${esc([x.path, ...x.args].join(' '))}">${esc(x.name)}</div>${(S.settings.appsGroup || 'category') === 'category' ? '' : `<div class="sub">${esc(catLabel(x.category))}</div>`}</div>`;
  const tags = x.tags.map(k => `<span class="chip">${svg('tag')}${esc(k)}</span>`).join('');
  const tagBtn = `<button class="icon-btn" data-act="app-tags" aria-haspopup="dialog" title="${esc(t('appTags'))}" aria-label="${esc(`${t('appTags')}: ${x.name}`)}">${svg('tag')}</button>`;
  return grid ? `<div class="tile-c app" data-app="${esc(x.id)}"><div class="cover">${icon}${play}${tagBtn}</div>${text}${tags && `<div class="app-chips">${tags}</div>`}</div>`
    : `<div class="row app" data-app="${esc(x.id)}">${play}${icon}${text}${tags}${tagBtn}</div>`;
}

function renderAppsList() {
  const el = $('#apps-list'), a = S.apps;
  if (!el) return;
  if (!Array.isArray(a.list)) { el.className = 'store-empty'; el.textContent = a.list?.error ? t('appsError', a.list.error) : t('appsLoading'); return; }
  const by = S.settings.appsGroup || 'category', grid = S.settings.appsView === 'grid';
  const items = a.list.map(x => ({ ...x, tags: appTags(x) })).filter(x => inAppFilter(x) && LW.matches(x, a.q));
  el.className = items.length ? 'apps-list' : 'store-empty';
  if (!items.length) { el.textContent = t('appsNone'); return; }
  el.innerHTML = LW.groupGames(LW.sortGames(items, 'name'), by).map(({ key, games }) => (key === null ? ''
    : `<div class="group-h">${key === '' ? esc(t('noAppTag')) : by === 'tag' ? svg('tag') + esc(key) : esc(catLabel(key))}<span class="n">${games.length}</span></div>`)
    + `<div class="items ${grid ? 'grid' : 'rows'}">${games.map(x => appHtml(x, grid)).join('')}</div>`).join('');
}

/* The tag selector of an app: a field that finds a tag or names a new one, above the tags to pick from. */
let tagMenu = null; // { el, id, at } while it is open; id is the app's
function openTagMenu(x, btn) {
  const el = Object.assign(document.createElement('div'), { className: 'menu tag-menu' });
  el.innerHTML = `<label class="search">${svg('search')}<input id="tag-q" autocomplete="off" spellcheck="false" maxlength="60" role="combobox" aria-expanded="true" aria-controls="tag-list-box" placeholder="${esc(t('tagFind'))}" aria-label="${esc(`${t('appTags')}: ${x.name}`)}"></label>
    <div id="tag-list-box" role="listbox" aria-multiselectable="true" aria-label="${esc(t('appTags'))}"></div>`;
  document.body.append(el);
  // Placed for its full height, so it stays on one side of the button while the list changes.
  const r = btn.getBoundingClientRect(), { top, height } = LW.placeMenu(r.top, r.bottom, 280, innerHeight);
  el.classList.toggle('up', top < r.top);
  Object.assign(el.style, { maxHeight: `${height}px`, left: `${Math.max(8, Math.min(r.right - el.offsetWidth, innerWidth - el.offsetWidth - 8))}px` },
    top < r.top ? { bottom: `${innerHeight - r.top + 4}px` } : { top: `${top}px` });
  tagMenu = { el, id: x.id, at: 0 };
  el.addEventListener('mousedown', e => { if (e.target.id !== 'tag-q') e.preventDefault(); }); // the field keeps the focus
  el.addEventListener('click', e => { const o = e.target.closest('.menu-item'); if (o) pickTag(o); });
  el.addEventListener('mousemove', e => { const o = e.target.closest('.menu-item'); if (o) pointTag(+o.dataset.i); });
  el.addEventListener('input', () => { tagMenu.at = 0; drawTagMenu(); });
  el.addEventListener('focusout', () => closeTagMenu());
  el.addEventListener('keydown', e => {
    if (fullKey(e)) return;
    e.stopPropagation(); // the app's own keys wait until this is closed
    const items = [...el.querySelectorAll('.menu-item')], step = { ArrowDown: 1, ArrowUp: items.length - 1 }[e.key];
    if (step && items.length) { e.preventDefault(); pointTag((tagMenu.at + step) % items.length); items[tagMenu.at].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && items.length) { e.preventDefault(); pickTag(items[tagMenu.at]); }
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeTagMenu(true); }
  });
  drawTagMenu();
  $('#tag-q').focus();
}
function drawTagMenu() {
  const c = LW.tagChoices(appTagList(), appTags(tagMenu), S.settings.appTagsRecent, $('#tag-q').value);
  let i = 0;
  const item = (tag, on) => `<div class="menu-item" role="option" id="tag-o${i}" data-i="${i++}" data-tag="${esc(tag)}" aria-selected="${on}">${svg('tag')}<span>${esc(tag)}</span>${on ? svg('check') : ''}</div>`;
  $('#tag-list-box').innerHTML = c.mine.map(x => item(x, true)).join('') + (c.recent.length ? `<div class="menu-h" aria-hidden="true">${esc(t('tagRecent'))}</div>` : '')
    + c.recent.map(x => item(x, false)).join('') + c.found.map(x => item(x, appTags(tagMenu).includes(x))).join('')
    + (c.create ? `<div class="menu-item" role="option" id="tag-o${i}" data-i="${i++}" data-tag="${esc(c.create)}" aria-selected="false">${svg('new')}<span>${esc(t('tagNew', c.create))}</span></div>` : '');
  pointTag(Math.min(tagMenu.at, Math.max(0, i - 1)));
}
function pointTag(i) {
  tagMenu.at = i;
  tagMenu.el.querySelectorAll('.menu-item').forEach((o, n) => o.classList.toggle('on', n === i));
  $('#tag-q').setAttribute('aria-activedescendant', `tag-o${i}`);
}
// Adds the tag, or removes it when the app has it. The selector stays open for the next one.
function pickTag(o) {
  const { tag } = o.dataset, had = appTags(tagMenu), all = S.settings.appTags ||= {};
  const tags = had.includes(tag) ? had.filter(x => x !== tag) : [...had, tag];
  if (tags.length) all[tagMenu.id] = tags; else delete all[tagMenu.id];
  if (!had.includes(tag)) S.settings.appTagsRecent = [tag, ...(S.settings.appTagsRecent || []).filter(x => x !== tag)].slice(0, 20);
  save();
  $('#tag-q').value = '';
  tagMenu.at = 0;
  renderApps(); drawTagMenu();
}
function closeTagMenu(refocus) {
  if (!tagMenu) return;
  const { el, id } = tagMenu;
  tagMenu = null; // first: removing it moves the focus out
  el.remove();
  if (refocus) [...document.querySelectorAll('[data-app]')].find(x => x.dataset.app === id)?.querySelector('[data-act=app-tags]').focus();
}
addEventListener('resize', () => closeTagMenu());
document.addEventListener('wheel', e => { if (tagMenu && !tagMenu.el.contains(e.target)) closeTagMenu(); }, { passive: true });

async function runApp(x) {
  // Apps start as they are: no compatibility tool, no language override. Playtime isn't kept for them.
  const r = await api.launch({ id: `app:${x.id}`, path: x.path, args: x.args, compat: { tool: 'native' } });
  flash(esc(r.error ? t('launchFail', r.error) : t('launched', x.name)), !!r.error);
}

// Load what the open store tab needs (each list once) and draw it.
function refreshStore() {
  if (S.main === 'apps') return loadApps();
  if (S.main === 'stats') { Stats.render(); return Stats.refresh(); }
  if (S.main === 'db') return Db.render();
  if (S.main === 'offers') return Offers.render();
  if (S.main.includes(':')) return Pages.render();
  loadStore('owned');
  if (S.main === 'wishlist') loadStore('wishlist');
  if (S.main === 'explore') { loadStore('trending'); loadStore(S.store.sort); }
  renderStore();
}

function storeInfoHtml(g) {
  if (!g) return '';
  const m = g.meta || {}, hasLive = canLive(g), live = S.live[storeLiveKey(g)];
  const loading = `<small>${esc(t('loading'))}</small>`;
  // A game that only a service's own wishlist has is removed there.
  const wish = wished(g) || (!g.owned && !g.dlc && !listed(g)) ? `<button class="btn sm" data-act="store-wish" data-key="${esc(g.key)}">${svg('heart')}${esc(t(wished(g) ? 'wishRemove' : 'wishAdd'))}</button>` : '';
  const add = g.dlc || inLibrary()(g) ? '' : `${g.launch && !g.installed ? `<button class="btn sm primary" data-act="store-install" data-key="${esc(g.key)}" title="${esc(g.launch)}">${svg('external')}${esc(t('installWith', launcherOf(g.launch)))}</button>` : ''}<button class="btn sm" data-act="store-add" data-key="${esc(g.key)}">${svg('new')}${esc(t('addLib'))}</button>`;
  const rows = [['developer', m.developer], ['publisher', m.publisher], ['release', m.release], ['genres', m.genres], ['reviews', m.reviews]].filter(r => r[1]);
  return `<div class="hero">${storeArt(g, `<img src="${esc(g.hero || g.image)}" data-fallback="${esc(g.image)}" alt="">`)}<span class="chip">${platIcon(g.service)}${esc(platLabel(g.service))}</span></div>
    <div class="card">
      <div class="card-head"><h2>${esc(g.name)}</h2>
        <button class="icon-btn" data-act="store-hide" data-key="${esc(g.key)}" aria-pressed="${storeHidden(g)}" title="${esc(t(storeHidden(g) ? 'unhide' : 'hide'))}" aria-label="${esc(t(storeHidden(g) ? 'unhide' : 'hide'))}">${svg('hide')}</button>${closeDetails()}</div>
      ${add || wish ? `<div class="colls">${add}${wish}</div>` : ''}
      <div class="tiles">
        ${tile(t('price'), g.price ? `<span class="price">${priceHtml(g)}</span>` : '—')}
        ${tile(t('status'), esc(t(g.installed ? 'installed' : g.owned ? 'owned' : wished(g) || listed(g) ? 'onWish' : 'notOwned')))}
        ${hasLive ? tile(t('playersNow'), live && !live.pending ? esc(num(live.players)) : loading) : ''}
        ${hasLive ? tile(t('lowest'), live && !live.pending ? (live.lowest ? `${esc(money(live.lowest.cents, live.lowest.currency))} <small>${esc(day(live.lowest.t))}</small>` : '—') : loading) : ''}
      </div>
      ${g.description ? `<p class="desc store-desc">${esc(g.description)}</p>` : ''}
      ${rows.length ? `<dl class="kv">${rows.map(([k, v]) => `<dt>${t(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      ${Db.summaryHtml(g)}
      ${g.url ? `<div class="actions"><a class="btn primary" href="${esc(g.url)}">${svg('external')}${esc(t('openStore', platLabel(g.service)))}</a></div>` : ''}
    </div>`;
}

const storeLiveKey = g => `store:${g.steamAppId || g.key}`;
async function loadStoreLive(g) {
  const k = storeLiveKey(g);
  if (!canLive(g) || S.live[k]) return;
  S.live[k] = { pending: true };
  const gen = S.gen;
  let r;
  try { r = await Ext.live(liveGame(g)); } catch { r = { players: null }; }
  if (gen !== S.gen) { if (S.live[k]?.pending) delete S.live[k]; return; } // from the old plugin setup
  S.live[k] = r;
  if (S.mode === 'store' && S.store.sel === g.key) renderPanel();
}

/* ---------- updates ---------- */
// lwnchr only asks GitHub which releases exist and links to the newer one; it never downloads or installs it.
// A nightly build follows the nightly channel unless the user picks another.
const updateChannel = () => S.settings.updates || (S.info.version.includes('-nightly') ? 'nightly' : 'stable');
async function checkUpdate() {
  const channel = updateChannel();
  Object.assign(S.update, { found: null, note: '' });
  if (channel !== 'off') {
    Ext.checkUpdates().then(renderSide);
    try {
      const found = LW.pickUpdate(await api.getJSON(`${DEV.repo.replace('github.com', 'api.github.com/repos')}/releases?per_page=30`), channel, S.info.version);
      if (channel !== updateChannel()) return; // a check for the new channel is running
      Object.assign(S.update, { found, note: found ? '' : 'updNone' });
    } catch { if (channel !== updateChannel()) return; S.update.note = 'updFail'; }
  }
  renderSide();
  if ($('#update-note')) $('#update-note').innerHTML = updateNote();
}
const updateNote = () => S.update.found ? `<a href="${esc(S.update.found.url)}">${esc(t('updGet', S.update.found.version))}</a>` : S.update.note ? esc(t(S.update.note)) : '';

// Notices at the bottom of the sidebar: a new Wrapped, a newer lwnchr and plugin updates.
function sideNotes() {
  const w = Stats.unseen(), u = S.update.found, ps = updateChannel() === 'off' ? [] : Ext.updates();
  return w || u || ps.length ? `<div class="side-notes">
    ${w ? `<button class="side-note" data-act="wrap-open" data-plugin="${esc(w.plugin)}" data-year="${w.year}">${svg('star')}<span><b>${esc(xt('wrappedReady'))}</b><small>${esc(w.title)}</small></span></button>` : ''}
    ${u ? `<a class="side-note" href="${esc(u.url)}">${svg('fetch')}<span><b>${esc(t('updAvailable'))}</b><small>${esc(t('updVersion', u.version))}</small></span></a>` : ''}
    ${ps.length ? `<button class="side-note" data-act="plugins" data-ext-tab="plugins">${svg('plugins')}<span><b>${esc(xt('plugUpdates'))}</b><small>${esc(ps.map(p => p.manifest.name).join(', '))}</small></span></button>` : ''}</div>` : '';
}

const opt = (v, label, sel) => `<option value="${esc(v)}" ${sel === v ? 'selected' : ''}>${esc(label)}</option>`;
const compatOptions = sel => opt('native', t('native'), sel) + S.compat.tools.map(x => opt(x.id, x.label, sel)).join('') +
  (profiles().length ? `<optgroup label="${esc(t('profilesGroup'))}">${profiles().map(p => opt('profile:' + p.id, p.name || t('newProfile'), sel)).join('')}</optgroup>` : '');

// One Proton profile in Settings. Edits save as you type (see the input handler).
function profileHtml(p, i) {
  const input = (key, ph) => setOpt(t('pp' + key[0].toUpperCase() + key.slice(1)), `<input class="input mono" data-pp="${key}" value="${esc(p[key])}" placeholder="${esc(ph)}" aria-label="${esc(t('pp' + key[0].toUpperCase() + key.slice(1)))}">`);
  return `<section class="set emu" data-i="${i}">
    <div class="set-h"><input class="input" data-pp="name" value="${esc(p.name)}" placeholder="${esc(t('ppName'))}" aria-label="${esc(t('ppName'))}">
      <button class="icon-btn" data-act="pp-dup" title="${esc(t('duplicate'))}" aria-label="${esc(t('duplicate'))}">${svg('copy')}</button>
      <button class="icon-btn" data-act="pp-remove" title="${esc(t('remove'))}" aria-label="${esc(t('remove'))}">${svg('deleting')}</button></div>
    <div class="set-c">
      ${setOpt(t('ppTool'), `<select class="input" data-pp="tool" aria-label="${esc(t('ppTool'))}">${S.compat.tools.map(x => opt(x.id, x.label, p.tool)).join('')}</select>`)}
      ${setOpt(t('ppOptions'), `<div class="pp-flags">${PROTON_FLAGS.map(([k, , l]) =>
        `<label class="check"><input type="checkbox" data-flag="${k}" ${p.flags?.includes(k) ? 'checked' : ''}>${esc(t(l))}</label>`).join('')}</div>`)}
      ${input('wrapper', 'gamemoderun mangohud')}
      ${input('args', '-dx11 -skipintro')}
      ${input('prefix', t('ppPrefixPh'))}
      ${setOpt(t('ppEnv'), `<textarea class="input mono" data-pp="env" rows="3" placeholder="DXVK_FRAME_RATE=60&#10;WINEDLLOVERRIDES=dinput8=n,b" aria-label="${esc(t('ppEnv'))}">${esc(p.env)}</textarea>`)}
    </div>
  </section>`;
}

async function scanLibraries() {
  const scan = S.scan = { pending: true, done: 0, total: 0 };
  S.picks.clear(); S.scanArt = {};
  if (S.mode === 'libraries') renderPanel();
  const gen = S.gen, r = await Ext.scan((done, total) => {
    Object.assign(scan, { done, total });
    if (S.scan === scan && $('#scan-bar')) $('#scan-bar').outerHTML = scanBar();
  });
  if (gen !== S.gen) return;
  S.scan = r;
  applyFavorites(r);
  if (S.mode === 'libraries') renderPanel();
  // Covers for the Steam games that can be added, when a metadata provider has them. The others show their initial.
  const have = new Set(S.games.map(g => g.path));
  const art = await Ext.steamArt(r.flatMap(l => l.games).filter(g => !have.has(g.path)).map(steamIdOf).filter(Boolean));
  if (S.scan !== r) return;
  S.scanArt = art;
  if (S.mode === 'libraries') renderPanel();
}
const steamIdOf = g => g.steamAppId || LW.steamIdFromPath(g.path);
function scanBar() {
  const { done, total } = S.scan, label = t('scanStep', done, total);
  return `<div id="scan-bar" class="scan-bar"><div class="ach-bar" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${total}" aria-label="${esc(t('scanning'))}" aria-valuetext="${esc(label)}"><span style="width:${total ? done / total * 100 : 0}%"></span></div>
    <span class="note">${esc(total ? label : '')}</span></div>`;
}

// What the platforms call favorites, from a scan.
function applyFavorites(libs) {
  if (!LW.syncFavorites(S.games, libs.flatMap(l => l.games))) return;
  save(); renderList();
  if (S.mode === 'view') renderPanel();
}

// The scan's results: a grid of games for each service, those already added last. The selected ones (S.picks) get imported.
function librariesPage() {
  const busy = S.scan?.pending || !S.scan, byPath = new Map(S.games.map(g => [g.path, g]));
  const tile = (g, value) => {
    const mine = byPath.get(g.path), art = mine ? mine.showImage !== false && mine.image : S.scanArt[steamIdOf(g)];
    return `<label class="pick ${mine ? 'done' : ''}"><input type="checkbox" ${mine ? 'checked disabled' : `name="imp" value="${esc(value)}" ${S.picks.has(value) ? 'checked' : ''}`}>
      <span class="cover"><span class="ph">${esc(g.name.slice(0, 1).toUpperCase())}</span>${art ? `<img src="${esc(src(art))}" alt="" loading="lazy">` : ''}<span class="tick">${svg('check')}</span></span>
      <span class="name" title="${esc(g.name)}">${esc(g.name)}</span>${mine ? `<span class="note">${esc(t('added'))}</span>` : ''}</label>`;
  };
  const lib = l => {
    const tiles = [[], []];
    l.games.forEach((g, i) => tiles[+byPath.has(g.path)].push(tile(g, `${l.id}:${i}`)));
    return `<section class="lib"><div class="lib-h">${platIcon(l.platform) || svg('plugins')}<b>${esc(l.name)}</b><span class="muted">${l.games.length}</span>
        ${tiles[0].length ? `<button class="link-btn" data-act="lib-all" data-lib="${esc(l.id)}">${esc(pickLabel(l.id, tiles[0].length))}</button>` : ''}</div>
      ${l.games.length ? `<div class="picks">${tiles.flat().join('')}</div>` : `<p class="note">${esc(l.unsupported || l.error || t('noneFound'))}</p>`}</section>`;
  };
  const body = busy ? `<div class="scan-wait"><p>${esc(t('scanning'))}</p>${S.scan ? scanBar() : ''}<p class="note">${esc(t('libNote'))}</p></div>`
    : !S.scan.length ? `<p class="note ext-warn">${esc(t('noServices'))} ${esc(t('fixHint'))}</p>`
    : `<p class="note">${esc(t('scanPick'))}</p>${[...S.scan].sort((a, b) => !a.games.length - !b.games.length).map(lib).join('')}`;
  return floatHtml(t('platformLibs'), body, `<button class="btn" data-act="add-exe" style="margin-right:auto">${svg('folder')}${esc(t('addExeLong'))}</button>
    <button class="btn" data-act="lib-scan" ${busy ? 'disabled' : ''}>${svg('refresh')}${esc(t('rescan'))}</button>
    <button class="btn primary" data-act="lib-import" ${S.picks.size ? '' : 'disabled'}>${esc(t('importN', S.picks.size))}</button>`, 'wide');
}
const picksOf = id => [...S.picks].filter(v => v.slice(0, v.lastIndexOf(':')) === id).length;
const pickLabel = (id, n) => t(picksOf(id) === n ? 'selectNone' : 'selectAll');
const libInputs = id => [...document.querySelectorAll('input[name=imp]')].filter(c => c.value.slice(0, c.value.lastIndexOf(':')) === id);

function updatePicks() {
  const b = $('[data-act=lib-import]');
  b.textContent = t('importN', S.picks.size); b.disabled = !S.picks.size;
  document.querySelectorAll('[data-act=lib-all]').forEach(x => { x.textContent = pickLabel(x.dataset.lib, libInputs(x.dataset.lib).length); });
}

function importSelected() {
  // Two plugins can find the same game: it is added once.
  const picks = new Map(S.scan.flatMap(l => l.games.filter((_, i) => S.picks.has(`${l.id}:${i}`))).map(g => [g.path, g]));
  S.picks.clear();
  closeFloat();
  return addGames([...picks.values()]);
}

const nameFromPath = p => p.split(/[\\/]/).pop().replace(/\.[^.]+$/, '');

// Pick a program and open the editor with it filled in; saving fetches artwork.
async function addProgram(p) {
  p ??= await api.pick('exe');
  if (!p) return;
  startEdit(null, { path: p, name: nameFromPath(p) });
}

async function addGames(picks) {
  const added = picks.map(p => ({ id: crypto.randomUUID(), name: p.name, path: p.path, platform: p.platform, steamAppId: p.steamAppId, ...(p.favorite && { platFavorite: true }),
    image: '', icon: '', description: '', showImage: true, showIcon: true, showDesc: true }));
  if (!added.length) return;
  S.games.push(...added);
  S.sel ??= added[0].id;
  save(); flash(esc(t('importing', added.length))); renderList(); renderPanel();
  // Fetch art one by one so the list fills in as results arrive.
  for (const g of added) {
    const m = await Ext.details(g.name, g.path).catch(() => null);
    if (!m || m.error) continue;
    merge(g, m); save(); renderList();
    if (S.sel === g.id && S.mode === 'view') renderPanel();
  }
}

async function loadLive(g) {
  const l = S.live[g.id];
  if (l && (l.pending || Date.now() - l.at < 5 * 6e4)) return;
  S.live[g.id] = { ...l, pending: true };
  const gen = S.gen;
  let r;
  try { r = await Ext.live(liveGame(g)); } catch { r = { error: true, deals: [], at: Date.now() }; }
  if (gen !== S.gen) { if (S.live[g.id]?.pending) delete S.live[g.id]; return; } // from the old plugin setup
  S.live[g.id] = r;
  if (r.price) { g.prices = LW.appendPrice(g.prices, { t: r.at, ...r.price }); save(); }
  if (S.sel === g.id && S.mode === 'view') renderPanel();
}

// Records the day's price of every game that has none yet, so the history grows without opening the Price tab.
async function recordPrices() {
  const day = v => Math.floor(v / 864e5), cur = LW.STORE_REGIONS[S.settings.region] || 'USD';
  const missing = S.games.filter(g => !g.prices?.some(p => day(p.t) === day(Date.now()) && (p.currency || 'USD') === cur));
  if (!missing.length) return;
  const asked = new Map(missing.map(g => [g.id, liveGame(g)])), got = await Ext.prices([...asked].map(([id, g]) => ({ id, ...g }))), at = Date.now();
  // The user may have made the shortcut another game meanwhile; that one gets its price the next time.
  const same = (a, b) => ['steamAppId', 'platform', 'path'].every(k => a[k] === b[k]);
  for (const g of S.games) if (Object.hasOwn(got, g.id) && same(asked.get(g.id), liveGame(g))) g.prices = LW.appendPrice(g.prices, { t: at, ...got[g.id] });
  if (!Object.keys(got).length) return;
  save();
  if (S.mode === 'view' && S.tab === 'price') renderPanel();
}

/* ---------- actions ---------- */
function select(id) { S.sel = id; S.mode = 'view'; S.draft = null; S.pick = false; render(); }

function startLaunch(id) {
  if (S.countdown) { const same = S.countdown.id === id; cancelLaunch(); if (same) return; }
  S.countdown = { id, n: 3 };
  S.countdown.timer = setInterval(() => {
    if (--S.countdown.n > 0) { renderBar(); return; }
    clearInterval(S.countdown.timer); S.countdown = null;
    launch(game(id));
    renderList();
  }, 1000);
  renderBar(); renderList();
}
function cancelLaunch() { clearInterval(S.countdown?.timer); S.countdown = null; $('#status').textContent = ''; renderBar(); renderList(); }

async function launch(g) {
  if (!g) return;
  const emu = g.emulator && emus().find(m => m.id === g.emulator);
  if (g.emulator && !emu) return flash(esc(t('launchFail', t('emuMissing'))), true);
  // The default compatibility tool is for Windows programs; a per-game choice applies to anything.
  const winProgram = !emu && /\.(exe|bat|cmd|msi|lnk)$/i.test(g.path);
  const compat = compatFor(g.compat || (winProgram && S.settings.compatDefault) || 'native');
  if (!compat) return flash(esc(t('launchFail', t('profileMissing'))), true);
  const r = await api.launch({ id: g.id, path: g.path, emulator: emu ? { path: emu.path, args: emu.args } : null, compat, lang: g.lang });
  if (r.error) return flash(esc(t('launchFail', r.error)), true);
  g.stats = { ...g.stats, launches: (g.stats?.launches || 0) + 1, last: Date.now() };
  save(); flash(esc(t('launched', g.name))); renderList();
  if (S.sel === g.id && S.mode === 'view') renderPanel();
}

api.onFullscreen(on => { S.full = on; renderBar(); });

// Drop programs or files on the window: one opens the editor, several are added at once.
api.onDrop(paths => {
  if (Big.on) return;
  if (paths.length === 1) return addProgram(paths[0]);
  addGames(paths.map(p => ({ name: nameFromPath(p), path: p })));
});

api.onExit(({ id, ms }) => {
  const g = game(id);
  if (!g) return;
  g.stats = { ...g.stats, playMs: (g.stats?.playMs || 0) + ms };
  g.sessions = [...(g.sessions || []), { t: Date.now() - ms, ms }].slice(-500);
  save(); renderList();
  if (S.sel === id && S.mode === 'view') renderPanel();
});

function startEdit(g, prefill) {
  openFloat('edit');
  // The game as it was when editing started, so saving only writes what the editor changed.
  S.draftBase = g ? JSON.parse(JSON.stringify(g)) : null;
  S.draft = g ? { ...g } : { id: crypto.randomUUID(), isNew: true, name: '', path: '', image: '', icon: '', description: '', showImage: true, showIcon: true, showDesc: true, ...prefill };
  render();
  $('#f-name').focus();
}

// Fill only what the user left empty, plus the hidden fetched fields.
function merge(d, m) {
  for (const k of ['image', 'description']) if (!d[k] && m[k]) d[k] = m[k];
  if (d.image === m.image) d.hero = m.hero;
  Object.assign(d, { steamAppId: m.steamAppId || d.steamAppId, meta: { ...d.meta, ...m.meta } });
  if (m.price) d.prices = LW.appendPrice(d.prices, { t: Date.now(), ...m.price });
}

function readForm() {
  const f = $('#form');
  const d = S.draft;
  const prevImage = d.image;
  for (const k of ['name', 'path', 'image', 'icon', 'description']) d[k] = f.elements[k].value.trim();
  d.platform = f.elements.platform.value;
  if (f.elements.emulator) d.emulator = f.elements.emulator.value;
  d.compat = f.elements.compat?.value || '';
  d.lang = f.elements.lang.value;
  d.tags = asTags(f.elements.tags.value);
  for (const k of ['showImage', 'showIcon', 'showDesc']) d[k] = f.elements[k].checked;
  if (d.image !== prevImage) d.hero = '';
  return d;
}

async function fetchMeta(d, note) {
  if (!d.name) return false;
  if (note) note.textContent = t('fetching');
  const m = await Ext.details(d.name, d.path).catch(e => ({ error: String(e?.message || e) }));
  if (!m || m.error) { if (note) note.textContent = m?.error ? `${t('offline')} (${m.error})` : t('notFound'); return false; }
  merge(d, m);
  if (note) note.textContent = t('fetched', m.meta?.source);
  return true;
}

async function saveDraft(btn) {
  const d = readForm(), draft = S.draft;
  if (!d.name) { $('#f-name').classList.add('bad'); $('#f-name').focus(); return; }
  btn.disabled = true;
  if (d.isNew && (!d.image || (d.meta && !d.description))) { // meta: it comes from Explore, where some games have no description
    await fetchMeta(d, $('#fetch-note'));
    if (S.draft !== draft || S.mode !== 'edit') return; // cancelled while the artwork loaded
  }
  delete d.isNew;
  if (d.emulator?.startsWith('new:')) {
    const e = pluginEmu(d.emulator.slice(4));
    d.emulator = e ? emus().find(m => m.name === e.name)?.id || addEmu(e) : '';
  }
  const g = game(d.id);
  // An existing game keeps its object and what changed while editing (playtime, sessions, metadata that arrived);
  // only fields the editor changed are written.
  const keys = [...EDIT_KEYS, 'prices'], snap = () => JSON.parse(JSON.stringify(Object.fromEntries(keys.filter(k => k in g).map(k => [k, g[k]]))));
  const undo = g && snap();
  let applied;
  if (g) {
    LW.applyEdits(g, d, S.draftBase, EDIT_KEYS);
    // Prices Fetch found go onto the current history, which may have grown while the editor was open.
    for (const p of d.prices || []) if (!(S.draftBase?.prices || []).some(x => x.t === p.t)) g.prices = LW.appendPrice(g.prices, p);
    applied = snap();
  } else S.games.unshift(d);
  try { await persist(); } catch (e) {
    // Put back what this save changed, so a retry compares the form against what is really saved;
    // fields a scan or merge wrote meanwhile stay.
    const restored = g ? LW.revertEdits(g, undo, applied, keys) : [];
    // An editor for the same game opened while this save was pending started from the saved values: its baseline
    // takes the restored ones (its form stays), so saving it writes what it shows.
    if (S.draft !== draft && S.draft?.id === d.id && S.draftBase) {
      for (const [k, f] of restored) {
        const o = f ? (S.draftBase.meta ??= {}) : S.draftBase, key = f ?? k, v = f ? g.meta?.[f] : g[k];
        if (v === undefined) delete o[key]; else o[key] = JSON.parse(JSON.stringify(v));
      }
    }
    btn.disabled = false;
    return flash(esc(t('saveFail', e?.message || e)), true);
  }
  if (S.draft === draft && S.mode === 'edit') select(d.id); // not if another editor opened meanwhile
}
const EDIT_KEYS = ['name', 'path', 'platform', 'image', 'hero', 'icon', 'description', 'emulator', 'compat', 'lang', 'tags', 'showImage', 'showIcon', 'showDesc', 'steamAppId', 'meta'];

function removeGame(id) {
  const i = S.games.findIndex(g => g.id === id);
  if (i < 0) return;
  S.games.splice(i, 1);
  delete S.live[id];
  if (S.sel === id) S.sel = S.games[Math.min(i, S.games.length - 1)]?.id ?? null;
  if (!S.games.length) S.deleting = false;
  save(); render();
}

function applyAccent(hex) {
  document.documentElement.style.setProperty('--accent', hex);
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const link = e.target.closest('a[href]');
  if (link) {
    e.preventDefault();
    if (link.dataset.page) { openFloat(link.dataset.page); return render(); }
    return api.open(link.href);
  }
  const b = e.target.closest('[data-act]');
  const row = e.target.closest('#list [data-id]');
  const act = b?.dataset.act;
  if (row && !b) return select(row.dataset.id);
  if (!act) return;
  const id = row?.dataset.id;
  switch (act) {
    case 'new': return S.mode === 'edit' && S.draft?.isNew ? closeFloat() : startEdit();
    case 'deleting': S.deleting = !S.deleting && S.games.length > 0; return render();
    case 'help': case 'about':
      if (S.mode === act) return closeFloat();
      Ext.ui.edit = null; openFloat(act); return render();
    case 'float-close': return closeFloat();
    // Settings: the gear toggles it; "plugins" buttons elsewhere open one of its sections.
    case 'settings': case 'plugins': {
      const sec = { themes: 'themes', plugins: 'plugins', langs: 'langs', gallery: 'gallery' }[b.dataset.extTab || (act === 'plugins' ? 'plugins' : '')];
      if (S.mode === 'settings' && !sec) return select(S.sel);
      S.mode = 'settings'; S.draft = null; Ext.ui.edit = null;
      if (sec) S.setSec = sec;
      if (sec === 'gallery') Ext.ui.gal = 'plugins';
      render(); $('#set-body').scrollTop = 0; return;
    }
    case 'set-sec': S.setSec = b.dataset.sec; Ext.ui.edit = null; renderPanel(); $('#set-body').scrollTop = 0; return;
    case 'settings-close': return select(S.sel);
    case 'page': S.mode = b.dataset.page; S.setupStep = 0; return render();
    case 'bug-copy': {
      const r = bugReport();
      try { await navigator.clipboard.writeText(`# ${r.title}\n\n${r.body}`); $('#bug-note').textContent = pt('bugCopied'); } catch { $('#bug-note').textContent = '—'; }
      return;
    }
    case 'bug-open': {
      const r = bugReport();
      if (!r.title) { $('#b-title').classList.add('bad'); return $('#b-title').focus(); }
      // GitHub prefills the issue; the user reviews it there before anything is posted.
      return api.open(`${DEV.repo}/issues/new?labels=bug&title=${encodeURIComponent(r.title)}&body=${encodeURIComponent(LW.fitEncoded(r.body, 6000))}`);
    }
    case 'swatch': S.settings.accent = b.dataset.color; applyAccent(b.dataset.color); save(); return renderPanel();
    case 'setup-done': return select(S.sel);
    case 'setup-step': S.setupStep = +b.dataset.step; return renderPanel();
    case 'setup-add': return startEdit();
    case 'details': toggleDetails(); return $('.bar [data-act=details]').focus(); // the panel's own button is gone
    case 'big': return Big.start();
    case 'fav': return toggleFav(id ? game(id) : cur());
    case 'lib-tab': S.lib = b.dataset.lib; renderList(); return $(`#lt-${S.lib}`).focus(); // the tabs were redrawn
    case 'filter': S.filter = b.dataset.filter; return S.main === 'library' ? renderList() : openMain('library');
    case 'coll': S.pick = !S.pick; renderPanel(); return $(S.pick ? '#coll-new' : '[data-act=coll]').focus();
    case 'coll-add': {
      const g = cur(), field = $('#coll-new'), tags = asTags(field.value);
      field.value = '';
      if (g && tags.length) setTags(g, [...new Set([...(g.tags || []), ...tags])]);
      return $('#coll-new')?.focus();
    }
    case 'store-open': { const g = findStoreItem(b.dataset.key); return g && api.open(g.url); }
    case 'store-info': {
      const g = findStoreItem(b.dataset.key);
      if (!g) return;
      Object.assign(S, { mode: 'store', draft: null }); S.store.sel = g.key;
      if (S.settings.hidePanel) { S.settings.hidePanel = false; save(); }
      renderBar(); renderPanel(); return loadStoreLive(g);
    }
    case 'store-add': {
      const g = findStoreItem(b.dataset.key);
      return g && startEdit(null, LW.draftFromStore(g, withOwnership([g])[0].owned));
    }
    case 'store-wish': {
      const g = findStoreItem(b.dataset.key), loaded = S.store.wishlist;
      if (!g) return;
      if (Array.isArray(loaded) && !loaded.some(w => w.key === g.key)) loaded.push(g); // keeps its price until the next load
      S.settings.wishlist = LW.toggleWish(myWishes(), g, Ext.storeUrl(g.service, g.name));
      save();
      if (!findStoreItem(g.key)) S.mode = 'view'; // only the wishlist had it
      renderStore(); renderPanel();
      return $('#panel [data-act=store-wish]')?.focus(); // redrawn
    }
    case 'wish-refresh': S.store.wishlist = null; return refreshStore();
    case 'owned-tab': S.store.dlc = !!b.dataset.v; renderStore(); return $('#store').scrollTop = 0;
    case 'store-svc': S.store.svc = b.dataset.v; return renderStore();
    case 'store-install': {
      const g = findStoreItem(b.dataset.key);
      return g?.launch && api.launch({ id: g.key, path: g.launch }).then(r => flash(esc(r.error ? t('launchFail', r.error) : t('launched', launcherOf(g.launch))), !!r.error));
    }
    case 'apps-scan': return loadApps(true);
    case 'apps-view': S.settings.appsView = b.dataset.view; save(); renderApps(); return $('#store [data-act=apps-view].on').focus(); // redrawn
    case 'apps-cat': S.apps.cat = b.dataset.v; return renderApps();
    case 'apps-filter': S.apps.cat = b.dataset.v; return S.main === 'apps' ? renderApps() : openMain('apps');
    case 'app-run': { const x = findApp(b); return x && runApp(x); }
    case 'app-tags': {
      const x = findApp(b), open = tagMenu?.id;
      closeTagMenu();
      return x && x.id !== open && openTagMenu(x, b);
    }
    case 'store-adult': S.settings.showAdult = !S.settings.showAdult; save(); return renderStore();
    case 'store-hide': {
      const k = b.dataset.key, list = S.settings.hiddenStore ||= [];
      if (list.includes(k)) list.splice(list.indexOf(k), 1); else list.push(k);
      save(); renderStore(); return renderPanel();
    }
    case 'hide-game': { const g = cur(); if (!g) return; g.hidden = !g.hidden; save(); return render(); }
    case 'store-sort': S.store.sort = b.dataset.v; loadStore(S.store.sort); return renderStore();
    case 'banner-go': bannerI = +b.dataset.i; return showSlide();
    case 'libraries': openFloat('libraries'); return render();
    case 'lib-scan': return scanLibraries();
    case 'lib-all': {
      const all = libInputs(b.dataset.lib), on = all.some(c => !c.checked);
      for (const c of all) { c.checked = on; S.picks[on ? 'add' : 'delete'](c.value); }
      return updatePicks();
    }
    case 'lib-import': return importSelected();
    case 'emu-add': addEmu(pluginEmu($('#emu-preset').value)); save(); return renderPanel();
    case 'pp-add': case 'pp-dup': {
      const from = act === 'pp-dup' ? profiles()[+b.closest('.emu').dataset.i] : null;
      const tool = S.compat.tools.find(x => x.id.startsWith('proton:'))?.id || S.compat.tools[0]?.id || '';
      const p = from ? { ...from, flags: [...(from.flags || [])], name: `${from.name} (2)` } : { name: t('newProfile'), tool, flags: [], wrapper: '', args: '', prefix: '', env: '' };
      S.settings.protonProfiles = [...profiles(), { ...p, id: crypto.randomUUID() }];
      save(); return renderPanel();
    }
    case 'pp-remove': {
      const gone = profiles()[+b.closest('.emu').dataset.i];
      S.settings.protonProfiles = profiles().filter(p => p !== gone);
      // Shortcuts that used it go back to the default instead of failing to launch.
      for (const g of S.games) if (g.compat === 'profile:' + gone.id) g.compat = '';
      if (S.settings.compatDefault === 'profile:' + gone.id) S.settings.compatDefault = 'native';
      save(); return renderPanel();
    }
    case 'emu-remove': S.settings.emulators = emus().filter((_, i) => i !== +b.closest('.emu').dataset.i); save(); return renderPanel();
    case 'emu-browse': {
      const p = await api.pick();
      if (!p) return;
      const i = +b.closest('.emu').dataset.i;
      emus()[i].path = p;
      if (emus()[i].name === t('emuCustom')) emus()[i].name = p.split(/[\\/]/).pop().replace(/\.[^.]+$/, '');
      save(); return renderPanel();
    }
    case 'close': return api.close();
    case 'minimize': return api.minimize();
    case 'maximize': return api.maximize();
    case 'view': S.settings.view = b.dataset.view; save(); return renderList();
    case 'add-exe': return addProgram();
    case 'fullscreen': return api.fullscreen();
    case 'play': if (id !== S.sel) select(id); return startLaunch(id);
    case 'remove': return removeGame(id);
    case 'edit': if (id) S.sel = id; return startEdit(cur());
    case 'tab': S.tab = b.dataset.tab; S.ach.adding = false; return renderPanel();
    case 'ach-sync': return syncAchievements(cur());
    case 'ach-add': S.ach.adding = true; renderPanel(); return $('#ach-name')?.focus();
    case 'ach-add-cancel': S.ach.adding = false; return renderPanel();
    case 'ach-add-save': {
      const g = cur(), name = $('#ach-name').value.trim();
      if (!name) return $('#ach-name').classList.add('bad');
      const on = $('#ach-on').checked;
      g.achievements ??= { kind: 'achievements', list: [] };
      g.achievements.list.push({ id: `manual-${crypto.randomUUID()}`, name, description: $('#ach-desc').value.trim() || undefined, unlocked: on, unlockedAt: on ? Date.now() : undefined, manual: true, added: true });
      S.ach.adding = false; save(); flash(esc(t('achSetWarn', name)), true); return renderPanel();
    }
    case 'ach-undo': {
      const g = cur(), a = achList(g).find(x => x.id === b.dataset.ach);
      if (!a) return;
      if (a.added) g.achievements.list = achList(g).filter(x => x !== a);
      else Object.assign(a, { unlocked: !!a.synced, unlockedAt: a.syncedAt, manual: false });
      save(); return renderPanel();
    }
    case 'edit-remove': {
      // Removing drops the playtime too, so it takes a second press.
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.querySelector('span').textContent = t('removeAsk'); return; }
      const gone = S.draft.id;
      Object.assign(S, { mode: 'view', draft: null });
      return removeGame(gone);
    }
    case 'save': return saveDraft(b);
    case 'browse': {
      const p = await api.pick(b.dataset.kind);
      if (!p) return;
      const input = $(`#f-${b.dataset.for}`);
      input.value = p;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      if (b.dataset.for === 'path' && !$('#f-name').value) $('#f-name').value = p.split(/[\\/]/).pop().replace(/\.[^.]+$/, '');
      return;
    }
    case 'fetch': {
      const d = readForm(), draft = S.draft;
      b.disabled = true;
      // Fetch replaces the artwork the user is asking about, and a failed one leaves it.
      const { image, hero } = d;
      d.image = '';
      const ok = await fetchMeta(d, $('#fetch-note'));
      if (!d.image) Object.assign(d, { image, hero });
      if (S.draft !== draft || S.mode !== 'edit') return; // the editor closed or opened another game meanwhile
      const f = $('#form'); // gone while an install link covers the editor, which is redrawn from the draft
      if (ok && f) {
        f.elements.image.value = d.image || '';
        if (!f.elements.description.value) f.elements.description.value = d.description || '';
        f.elements.image.dispatchEvent(new Event('input', { bubbles: true }));
      }
      b.disabled = false;
      return;
    }
    case 'apply': {
      const hex = $('#s-hex').value;
      if (!/^#[\da-f]{6}$/i.test(hex)) return $('#s-hex').classList.add('bad');
      S.settings.accent = hex.toLowerCase(); applyAccent(hex); save();
      return;
    }
  }
});

document.addEventListener('input', e => {
  const el = e.target;
  if (el.name === 'image' || el.name === 'icon') {
    const p = $(`#p-${el.name}`);
    p.hidden = !el.value; p.classList.remove('broken'); p.src = src(el.value);
  }
  if (el.id === 'f-name' || el.id === 'b-title') el.classList.remove('bad');
  if (el.id === 'q') { S.query = el.value; renderList(); }
  if (el.id === 'sq') { S.store.q = el.value; renderStoreGrid(); searchStoreSoon(); }
  if (el.id === 'aq') { S.apps.q = el.value; renderAppsList(); }
  if (el.dataset.emu) { emus()[+el.closest('.emu').dataset.i][el.dataset.emu] = el.value; saveSoon(); }
  if (el.dataset.pp) { profiles()[+el.closest('.emu').dataset.i][el.dataset.pp] = el.value; saveSoon(); }
  if (el.dataset.flag) {
    const p = profiles()[+el.closest('.emu').dataset.i];
    p.flags = (p.flags || []).filter(k => k !== el.dataset.flag).concat(el.checked ? [el.dataset.flag] : []);
    saveSoon();
  }
  // Keep color picker, hex and RGB fields in sync; Apply commits.
  let hex;
  if (el.id === 's-color') hex = el.value;
  if (el.id === 's-hex' && /^#[\da-f]{6}$/i.test(el.value)) hex = el.value;
  if (el.dataset.rgb) hex = '#' + [...document.querySelectorAll('[data-rgb]')].map(i => Math.max(0, Math.min(255, +i.value || 0)).toString(16).padStart(2, '0')).join('');
  if (hex) {
    $('#s-hex').classList.remove('bad');
    if (el.id !== 's-color') $('#s-color').value = hex;
    if (el.id !== 's-hex') $('#s-hex').value = hex;
    if (!el.dataset.rgb) document.querySelectorAll('[data-rgb]').forEach((i, n) => { i.value = parseInt(hex.slice(1 + n * 2, 3 + n * 2), 16); });
  }
});

document.addEventListener('change', e => {
  if (e.target.id === 'group') { S.settings.group = e.target.value; save(); renderList(); }
  if (e.target.id === 'sort') { S.settings.sort = e.target.value; save(); renderList(); }
  if (e.target.id === 'apps-group') { S.settings.appsGroup = e.target.value; save(); renderAppsList(); }
  if (e.target.id === 's-updates') { S.settings.updates = e.target.value; save(); checkUpdate(); }
  if (e.target.id === 's-nav') { setNav(e.target.checked ? 'bar' : 'sidebar'); $('#s-nav').focus(); }
  if (e.target.id === 's-compat') { S.settings.compatDefault = e.target.value; save(); }
  // Prices and charts already loaded are for the old region.
  if (e.target.id === 's-region') { S.settings.region = e.target.value; S.live = {}; invalidateScans(); save(); }
  if (e.target.name === 'imp') { S.picks[e.target.checked ? 'add' : 'delete'](e.target.value); updatePicks(); }
  if (e.target.dataset.coll) {
    const g = cur(), x = e.target.dataset.coll;
    if (!g) return;
    setTags(g, e.target.checked ? [...(g.tags || []), x] : g.tags.filter(y => y !== x));
    [...document.querySelectorAll('[data-coll]')].find(el => el.dataset.coll === x)?.focus();
  }
  if (e.target.dataset.achToggle) toggleAchievement(cur(), e.target.dataset.achToggle, e.target.checked);
});

document.addEventListener('keydown', e => {
  const typing = e.target.closest?.('input, textarea, select'), key = LW.keyOf(e), act = !(typing && LW.keyTypes(key)) && LW.keyAction(keyRows(), Big.on ? 'big' : 'app', key);
  if (act === 'fullscreen') { e.preventDefault(); return api.fullscreen(); }
  if (Walk.at >= 0) return Walk.onKey(e);
  if (Big.on) return Big.onKey(e);
  if (Stats.wrap && !Ext.ui.link) return Stats.onKey(e);
  // Behind a floating panel, the app's own keys do nothing.
  if (!$('#overlay').hidden) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && S.mode === 'edit' && !Ext.ui.link) { e.preventDefault(); return $('[data-act=save]').click(); }
    if (e.key !== 'Escape') return;
    if (typing && e.target.type !== 'checkbox') return e.target.blur();
    if (S.countdown) return cancelLaunch();
    return Ext.ui.link ? $('[data-act=ext-link-close]').click() : closeFloat();
  }
  if (e.target.id === 'q') {
    if (e.key === 'Escape') { e.target.value = S.query = ''; e.target.blur(); return renderList(); }
    if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); e.target.blur(); const first = visible()[0]; if (first) select(first.id); return; }
  }
  if (e.key === 'Enter' && (e.target.id === 'ach-name' || e.target.id === 'ach-desc')) return $('[data-act="ach-add-save"]').click();
  if (e.key === 'Enter' && e.target.id === 'coll-new') return $('[data-act=coll-add]').click();
  if (e.target.id === 'sq' && e.key === 'Escape') { e.target.value = S.store.q = ''; e.target.blur(); return renderStoreGrid(); }
  if (e.target.id === 'aq' && e.key === 'Escape') { e.target.value = S.apps.q = ''; e.target.blur(); return renderAppsList(); }
  if (e.target.id === 'oq' && e.key === 'Escape') { e.target.value = Offers.q = ''; e.target.blur(); return Offers.render(); }
  if (e.target.id === 'dbq' && e.key === 'Escape') { e.target.value = Db.q = ''; e.target.blur(); return Db.render(); }
  if (!typing && (act === 'search' || key === 'Ctrl F' || key === 'Meta F')) { e.preventDefault(); return $({ library: '#q', apps: '#aq', db: '#dbq', offers: '#oq' }[S.main] || '#sq')?.focus(); }
  // Store cards are links: Enter or Space opens the store page.
  if ((e.key === 'Enter' || e.key === ' ') && ['store-open', 'offer-open'].includes(e.target.dataset?.act)) { e.preventDefault(); return e.target.click(); }
  // Escape in a text area (the plugin code editor) only leaves it, so unsaved text stays.
  if (e.key === 'Escape' && e.target.tagName === 'TEXTAREA') return e.target.blur();
  if (e.key === 'Escape') {
    if (S.countdown) return cancelLaunch();
    if (S.mode === 'settings' && Ext.ui.edit) { Ext.ui.edit = null; return renderPanel(); }
    if (S.mode !== 'view') return select(S.sel);
    if (S.pick) { S.pick = false; renderPanel(); return $('[data-act=coll]')?.focus(); }
    if (S.deleting) { S.deleting = false; return render(); }
  }
  if (typing) return;
  // Left and Right move between tabs; other keys on a tab don't reach the list.
  const bar = e.target.closest?.('.mtabs');
  if (bar) {
    const tabs = [...bar.children], step = { ArrowRight: 1, ArrowLeft: tabs.length - 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    return tabs[(tabs.indexOf(e.target) + step) % tabs.length].click();
  }
  if (act && act.includes(':')) { e.preventDefault(); return e.repeat || Ext.runKey(act); }
  if (act === 'big') { e.preventDefault(); return Big.start(); }
  if (act === 'details' && S.mode !== 'settings') { e.preventDefault(); return toggleDetails(); }
  if (S.main !== 'library') return;
  // Move through what is on screen, so grouping and grid layout are respected.
  const ids = [...new Set([...document.querySelectorAll('#list [data-id]')].map(el => el.dataset.id))].filter(game);
  const i = ids.indexOf(S.sel);
  const gridEl = S.settings.view === 'grid' && $('#list .items.grid');
  const cols = gridEl ? getComputedStyle(gridEl).gridTemplateColumns.split(' ').length : 1;
  const step = { ArrowDown: cols, ArrowUp: -cols, ArrowRight: gridEl ? 1 : 0, ArrowLeft: gridEl ? -1 : 0 }[e.key];
  if (step) {
    e.preventDefault();
    const n = ids[Math.max(0, Math.min(ids.length - 1, i < 0 ? 0 : i + step))];
    if (n) { select(n); $('#list .sel')?.scrollIntoView({ block: 'nearest' }); }
  } else if (e.key === 'Enter' && !e.target.closest?.('button, a, summary') && S.sel && S.mode === 'view') startLaunch(S.sel);
  else if (act === 'fav' && S.mode === 'view') { e.preventDefault(); toggleFav(cur()); }
  else if (act === 'new') { e.preventDefault(); startEdit(); }
});

// A tag button leaves the focus in the open tag selector, so its click (not the lost focus) closes it.
document.addEventListener('mousedown', e => { if (tagMenu && e.target.closest?.('[data-act=app-tags]')) e.preventDefault(); });

// Broken artwork: try the fallback (hero -> header), then hide.
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName !== 'IMG') return;
  if (img.dataset.fallback && img.src !== img.dataset.fallback) { img.src = img.dataset.fallback; delete img.dataset.fallback; }
  else img.classList.add('broken');
}, true);

// Shared tooltip + line-chart crosshair.
let hoverSvg;
document.addEventListener('mousemove', e => {
  const tip = $('#tip');
  const el = e.target.closest?.('[data-tip]');
  if (hoverSvg && hoverSvg !== el?.ownerSVGElement) { hoverSvg.classList.remove('hover'); hoverSvg = null; }
  if (!el) { tip.style.display = 'none'; return; }
  tip.textContent = el.dataset.tip;
  tip.style.display = 'block';
  tip.style.left = Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8) + 'px';
  tip.style.top = (e.clientY - 32) + 'px';
  if (el.dataset.x) {
    hoverSvg = el.ownerSVGElement;
    hoverSvg.classList.add('hover');
    const xh = hoverSvg.querySelector('.xh'), xd = hoverSvg.querySelector('.xd');
    xh.setAttribute('x1', el.dataset.x); xh.setAttribute('x2', el.dataset.x);
    xd.setAttribute('cx', el.dataset.x); xd.setAttribute('cy', el.dataset.y);
  }
});

(async () => {
  const [data, info, compat] = await Promise.all([api.load(), api.info(), api.compat()]);
  Object.assign(S, { games: data.games, settings: data.settings, info, compat, sel: data.games[0]?.id ?? null, ready: true });
  document.documentElement.lang = S.settings.lang;
  await Ext.init();
  if (Ext.hasApps()) loadApps(); // for the sidebar's counts and tags
  loadOwnedPlats();
  // First run: show setup once; Settings can bring it back.
  if (!S.settings.setupDone && !S.games.length) { S.mode = 'setup'; S.settings.setupDone = true; save(); }
  render();
  if (S.games.length) Ext.scan().then(applyFavorites, () => {}); // favorites changed on the platforms since last time
  Stats.refresh();
  checkUpdate();
  recordPrices();
  setInterval(() => { checkUpdate(); Stats.refresh(); recordPrices(); }, 24 * 3600e3); // for a lwnchr that stays open
  Ext.takeLink(); // lwnchr was started by an lwnchr:// link
})().catch(e => { // Nothing is drawn yet when the library can't be read; an empty window wouldn't say why.
  if (!S.ready) document.body.textContent = `lwnchr: ${e?.message || e}`;
  throw e;
});
