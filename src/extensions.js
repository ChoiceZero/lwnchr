'use strict';
/* global Stats, Db, S, t, esc, svg, $, save, saveSoon, render, renderPanel, renderStore, refreshStore, loadApps, loadOwnedPlats, updateChannel, renderSide, platIcon, platLabel, flash, chipBtn, applyAccent, LW, api, STR, PAGE, DEV, setPage, setting, setOpt */
// Plugins, themes, language packs and galleries.
//
// Plugin: a folder with plugin.json (manifest) and a JS entry file. Plugins call lwnchr.register({ scan, owned, achievements })
// or, for metadata providers, lwnchr.register({ details, trending, search, items, live }),
// and run in a sandboxed iframe (plugin-host.html) with no IPC or network; file, registry and network requests come back
// here and are checked against the manifest's "permissions" and "hosts".
// Stats plugins, lwnchr.register({ stats }), fill the Statistics tab (stats.js). A plugin that reads the library must state a
// data usage policy, and doesn't run until the user accepts it.
// Database plugins, lwnchr.register({ charts, search, summary, info }), fill the Database tab and the facts next to a
// game's description (database.js).
// Theme: one JSON file with colors, font, radius, layout and extra CSS (see LW.themeStyle).
// Language pack: one JSON file with the UI strings, by table (app, pages, plugins). Missing strings fall back to English.
// Built-ins ship in src/plugins, src/themes and src/langs. User copies live in the app data folder and replace a built-in
// with the same id. Galleries are GitHub repos with a gallery.json that lists what to install.

const DEFAULT_GALLERY = 'https://github.com/ChoiceZero/lwnchr-plugins';
const GALLERY_SITE = 'https://choicezero.github.io/lwnchr-plugins/';
const PERMS = ['fs', 'registry', 'network', 'library'];
const Ext = { plugins: [], themes: [], langs: [], galleries: {}, ui: { open: null, edit: null, gal: 'plugins', repos: { text: '', bad: false }, link: null } };

const XS = {
  en: {
    title: 'Plugins, themes and languages', plugins: 'Plugins', themes: 'Themes', langs: 'Languages', gallery: 'Gallery', plugin: 'Plugin', theme: 'Theme', lang: 'Language',
    newLang: 'New language', coverage: '{0}% translated', achievementsTag: 'Achievements', metadataTag: 'Metadata', appsTag: 'Apps', emulatorsTag: 'Emulators', statsTag: 'Statistics', databaseTag: 'Database',
    policy: 'Data usage policy', policyAccept: 'I accept the data usage policy', policyNeeded: 'Off until you accept its data usage policy.', policyReview: 'Review the policy', acceptBtn: 'Accept',
    policyBy: 'Written by {0}. lwnchr enforces the access listed above.', policyCollects: 'What it collects', policyPurpose: 'What for', policyStorage: 'Where it is kept', policySharing: 'Who it is shared with', policyRetention: 'How long it is kept', policyControl: 'How to stop it and delete the data',
    policyOffline: 'It has no network access, so lwnchr\'s sandbox stops it from sending anything.', policyOnline: 'It can send data to: {0}.', policyChanged: 'the plugin changed its data usage policy; open the link again',
    dataDelete: 'Delete its data', dataDeleteAsk: 'Delete everything this plugin has recorded, for good?', dataDeleteOff: 'Delete and turn off', dataDeleteRemove: 'Delete and remove', dataDeleted: 'Deleted the data of {0}',
    navTitle: 'Navigation', navBar: 'Bar of tabs instead of the sidebar', navNote: 'The bar has only the main pages: Library, Apps, Not installed, Explore, Database and what your plugins add. Platforms and app categories become filters on their pages.', pagesTag: 'Pages',
    offersTag: 'Offers', tabOffers: 'Offers', offersAll: 'All', offersNow: 'Available now', offersSoon: 'Coming soon', offersPage: 'Official pages', offersShop: 'Shop', offersShops: 'All shops', offersData: 'Data from',
    offersNote: 'Deals and giveaways are run by the shops and companies named, not by lwnchr, which isn\'t affiliated with them. Prices, dates and details can be wrong or out of date. Age, country and other limits apply: read the official page before you buy or enter. lwnchr never enters for you or sends them your details.',
    offerMystery: 'Mystery', offerOver: 'Ended', offerStarts: 'Starts in {0}', offerFrom: 'Starts around {0}', offerEnds: 'Ends in {0}', offerUntil: 'Ends around {0}', offerNoEnd: 'No end date given', offerLasts: 'lasts {0}',
    offerShop: 'Shop', offerKind: 'Kind', offerPlatforms: 'Platforms', offerStart: 'Starts', offerListed: 'Listed', offerEnd: 'Ends', offerDuration: 'Duration', offerWho: 'Eligibility', offerStatus: 'When', offerNotGiven: 'Not given', offerOpen: 'Open the page', offerLaunch: 'Open in {0}', offerCompare: 'Prices by shop', offerElsewhere: 'Check other stores',
    noOptions: 'This plugin has no options of its own.', optionsOf: 'Settings of {0}',
    tabDb: 'Database', dbSearch: 'Search {0}', dbNone: 'Nothing found.', dbName: 'Name', dbBack: 'Back', dbMore: 'All details',
    tabStats: 'Statistics', statsLoading: 'Working out your statistics…', statsError: '{0} failed: {1}', statsEmpty: 'Nothing recorded yet. Play something and come back.', statsRefresh: 'Refresh', statsLocal: 'Made by {0} on this computer from your library.',
    wrapped: 'Wrapped {0}', wrappedReady: 'Wrapped is ready', wrapNext: 'Next', wrapBack: 'Back', wrapDone: 'Done', wrapSlide: 'Part {0} of {1}',
    langNote: 'Language packs translate lwnchr. Strings a pack leaves out show in English, and its text may only use simple formatting. Each game can also have its own language, in its editor.',
    builtin: 'Built-in', userItem: 'Installed', overrides: 'Replaces built-in', off: 'Off',
    configure: 'Settings', edit: 'Edit', remove: 'Remove', reset: 'Reset to built-in', update: 'Update to {0}', plugUpdates: 'Plugin updates', install: 'Install', installed: 'Installed',
    newPlugin: 'New plugin', newTheme: 'New theme', duplicate: 'Duplicate', use: 'Use', inUse: 'In use', repository: 'Repository', by: 'by {0}',
    permFs: 'Reads files', permRegistry: 'Reads the Windows registry', permNetwork: 'Network: {0}', permLibrary: 'Reads your library, playtime and sessions', permApps: 'Chooses the programs the Apps tab starts', permEmulators: 'Suggests the programs that start your games', noPerms: 'No special access',
    sandboxNote: 'Plugins run in a sandbox and can only use the access listed on their card. Install plugins only from galleries you trust.',
    themeNote: 'Themes set colors, fonts, corners, the wallpaper, big screen and the layout: where everything goes, which tabs there are, the icons and, with CSS, anything else. If a theme breaks the window, press Ctrl+Shift+D to go back to Dark.',
    galleries: 'Plugin repositories', repoCounts: '{0} plugins, {1} themes, {2} languages', addGallery: 'Add', galleryPh: 'https://github.com/owner/repo', badGallery: 'Use a GitHub repository link, like https://github.com/owner/repo, or an https link to a folder with a gallery.json file.',
    galleryEmpty: 'This gallery lists nothing yet.', galleryError: "Couldn't load this gallery: {0}", galleryNote: 'Add as many as you like: paste one link per line. A gallery is a GitHub repository or a web folder with a gallery.json file. The format is described in the default gallery\'s README.',
    editTitle: 'Edit {0}', newTitle: 'New {0}', save: 'Save', cancel: 'Cancel', saved: 'Saved {0}', installedMsg: 'Installed {0}', newPermsOff: 'Installed {0}. It asks for new access ({1}), so it is off until you turn it on.', removed: 'Removed {0}',
    notOnSystem: 'Not available on this system', needsApp: 'Needs lwnchr {0} or newer', broken: 'Unsupported: {0}', idTaken: 'Something else already uses the id "{0}".',
    idChanged: 'The id can\'t change while editing. Duplicate it to make a copy with a new id.', loading: 'Loading…', reloadNote: 'Changes apply to the next library scan or achievements sync.',
    check: 'Check', checking: 'Checking…', noIssues: 'No problems found', issErrors: 'Errors: {0}', issWarnings: 'Warnings: {0}', issFound: 'Its check found {0} errors and {1} warnings.',
    issOtherSystem: 'Made for {0}, not this system.', issNoRegister: 'The code never calls lwnchr.register(), so it can\'t do anything.',
    issNeedsPerm: 'The code uses "{0}" access but plugin.json doesn\'t ask for it, so the sandbox will refuse it.', issNoHosts: 'It asks for network access but lists no hosts, so every request will be refused.',
    issUnusedPerm: 'It asks for "{0}" access but the code never uses it.', issSandboxApi: '{0} doesn\'t work in the sandbox. Use the ctx helpers instead.',
    issMissingField: 'plugin.json has no "{0}".', issBadSetting: 'The setting "{0}" is malformed: it needs a unique key, a known type and, for a list, options.',
    issMissingHook: 'plugin.json says it provides "{0}", but the code has no {0} hook.', issUnlistedHook: 'The code has a {0} hook that plugin.json doesn\'t list in "provides", so it never runs.',
    issNoHooks: 'The code registers none of the hooks a {0} plugin uses.', issWrongHook: '{0} isn\'t a hook for {1} plugins, so it never runs.', issTooBig: 'The code is over 1 MB.',
    issLoad: 'The code fails to load: {0}', issDenied: 'The sandbox refused a request: {0}', issFailed: '{0} failed: {1}', issBadResult: '{0} returned {1} entries lwnchr couldn\'t use.',
    issNotList: '{0} returned something other than a list.', issSlow: '{0} took {1} seconds.',
    issBadRequire: '"{0}" in "requires" isn\'t a plugin id like "epic" or "epic>=1.1.0".', issNeedsPlugin: 'It needs the plugin "{0}", which isn\'t installed.',
    issNeedsOn: 'It needs {0}, which is off.', issNeedsVersion: 'It needs {0} {1} or newer, but {2} is installed.', issConflicts: 'It can\'t run beside {0}, so it is off. Turn one of them off.',
    issSameScan: 'It and {0} both scan {1} games, so games can show twice.', issSamePriority: 'It and {0} both provide {1} at priority {2}, so which one goes first depends on their names.',
    unsupported: 'Unsupported', depBlocked: 'Off until the problems below are fixed.',
    issNeedsBlocked: 'It needs {0}, which can\'t run right now (see its card).', issConflictedBy: '{0} can\'t run beside it, so {0} is off.',
    issOutdated: 'plugin.json uses an older format ({0}). lwnchr converted it; update the plugin to stop this warning.',
    offerNote: 'This plugin can\'t run beside {0}.', offerOff: 'Turn off {0}', offerKeep: 'Keep both on',
    galRequires: 'Needs: {0}',
    wallpaper: 'Wallpaper', wpTheme: 'From the theme', wpImage: 'My own image', wpNone: 'None', wpNoTheme: 'The theme in use has no wallpaper.', wpPath: 'Image', wpDim: 'Darken', wpBlur: 'Blur', wpPanels: 'Panel opacity', wpNote: 'Also behind big screen, for themes that show it there.',
    themeAccentNote: 'Replaces the theme\'s own accent until you pick another theme.',
    browseSite: 'Browse the gallery site',
    linkPlugin: 'Install this plugin?', linkTheme: 'Install this theme?', linkLang: 'Install this language pack?',
    linkOfficial: 'From lwnchr\'s own gallery.', linkThird: 'Third-party: this is not from lwnchr\'s gallery.',
    linkHistory: '{0} from another gallery is installed. This one replaces it and gets the history it saved. To keep that history from it, cancel and delete the installed plugin\'s data first.',
    linkThirdText: 'It comes from {0}. The lwnchr developers haven\'t checked it and aren\'t responsible for what it does: it could hold malware or a scam. Install it only if you trust whoever runs that gallery.',
    linkAdds: 'The gallery is added to Settings → Gallery, so updates show up there.',
    linkOn: 'It is turned on as soon as it is installed.', linkReplaces: 'It replaces the {0} you have now.', linkHave: 'You already have {0} {1}.',
    linkAnyway: 'Install anyway', linkMissing: 'This gallery has nothing called "{0}".', linkBad: 'lwnchr can\'t read this link.', close: 'Close',
    disclaimer: 'Plugins, themes and language packs that don\'t ship with lwnchr are made by third parties. The lwnchr developers don\'t review, control or endorse them, and aren\'t responsible for any damage, data loss, malware, security problem or legal issue that comes from installing or using them. lwnchr does not endorse piracy: don\'t use lwnchr or its plugins to get, run or share games or software you have no right to use. Install and use third-party plugins at your own risk.',
    dataNote: 'Export saves your library (shortcuts, collections, playtime, achievements and price history), your settings, plugin settings and the plugins, themes and language packs you installed to one file. Import reads such a file, on this computer or another one.',
    exportTitle: 'Export', importTitle: 'Import', exportBtn: 'Export…', importBtn: 'Import…', includeSecrets: 'Include API keys and passwords',
    secretsWarn: 'Anyone who gets the file can use these keys. Keep it private.', exported: 'Saved {0}.', exportFailed: 'Couldn\'t export: {0}',
    importSummary: '{0} games, {1} plugins, {2} themes and {3} language packs, exported on {4} from lwnchr {5}.',
    importNoSecrets: 'The file has no API keys or passwords, so the ones on this computer are kept.',
    importMergeNote: 'Merge adds the games, plugins, themes and language packs that aren\'t here yet, and keeps everything else as it is.',
    importReplaceNote: 'Replace swaps your library and settings for the file\'s, and overwrites installed plugins, themes and language packs with the same names. The current library is saved first as library-before-import.json in lwnchr\'s data folder.',
    importMerge: 'Merge', importReplace: 'Replace', importFailed: 'The import stopped: {0}',
    importNotJson: 'The file isn\'t valid JSON.', importNotBackup: 'This isn\'t an lwnchr export file.', importNewer: 'This file comes from a newer lwnchr. Update lwnchr to import it.',
  },
  es: {
    title: 'Plugins, temas e idiomas', plugins: 'Plugins', themes: 'Temas', langs: 'Idiomas', gallery: 'Galería', plugin: 'Plugin', theme: 'Tema', lang: 'Idioma',
    newLang: 'Nuevo idioma', coverage: '{0}% traducido', achievementsTag: 'Logros', metadataTag: 'Metadatos', appsTag: 'Aplicaciones', emulatorsTag: 'Emuladores', statsTag: 'Estadísticas', databaseTag: 'Base de datos',
    policy: 'Política de uso de datos', policyAccept: 'Acepto la política de uso de datos', policyNeeded: 'Desactivado hasta que aceptes su política de uso de datos.', policyReview: 'Ver la política', acceptBtn: 'Aceptar',
    policyBy: 'La escribe {0}. lwnchr hace cumplir los accesos de arriba.', policyCollects: 'Qué recopila', policyPurpose: 'Para qué', policyStorage: 'Dónde se guarda', policySharing: 'Con quién se comparte', policyRetention: 'Cuánto tiempo se guarda', policyControl: 'Cómo pararlo y borrar los datos',
    policyOffline: 'No tiene acceso a la red, así que el sandbox de lwnchr le impide enviar nada.', policyOnline: 'Puede enviar datos a: {0}.', policyChanged: 'el plugin cambió su política de uso de datos; vuelve a abrir el enlace',
    dataDelete: 'Borrar sus datos', dataDeleteAsk: '¿Borrar para siempre todo lo que ha registrado este plugin?', dataDeleteOff: 'Borrar y desactivar', dataDeleteRemove: 'Borrar y quitar', dataDeleted: 'Datos borrados: {0}',
    navTitle: 'Navegación', navBar: 'Barra de pestañas en lugar de la barra lateral', navNote: 'La barra solo tiene las páginas principales: Biblioteca, Aplicaciones, No instalados, Explorar, Base de datos y las que añadan tus plugins. Las plataformas y las categorías de aplicaciones pasan a ser filtros en sus páginas.', pagesTag: 'Páginas',
    offersTag: 'Ofertas', tabOffers: 'Ofertas', offersAll: 'Todo', offersNow: 'Disponible ahora', offersSoon: 'Próximamente', offersPage: 'Páginas oficiales', offersShop: 'Tienda', offersShops: 'Todas las tiendas', offersData: 'Datos de',
    offersNote: 'Las ofertas y los sorteos son de las tiendas y empresas indicadas, no de lwnchr, que no tiene relación con ellas. Los precios, fechas y detalles pueden ser erróneos o estar desfasados. Hay límites de edad, país y otros: lee la página oficial antes de comprar o participar. lwnchr nunca participa por ti ni les envía tus datos.',
    offerMystery: 'Misterio', offerOver: 'Terminado', offerStarts: 'Empieza en {0}', offerFrom: 'Empieza hacia el {0}', offerEnds: 'Termina en {0}', offerUntil: 'Termina hacia el {0}', offerNoEnd: 'Sin fecha de fin', offerLasts: 'dura {0}',
    offerShop: 'Tienda', offerKind: 'Tipo', offerPlatforms: 'Plataformas', offerStart: 'Empieza', offerListed: 'Publicado', offerEnd: 'Termina', offerDuration: 'Duración', offerWho: 'Requisitos', offerStatus: 'Cuándo', offerNotGiven: 'No se indica', offerOpen: 'Abrir la página', offerLaunch: 'Abrir en {0}', offerCompare: 'Precios por tienda', offerElsewhere: 'Mira en otras tiendas',
    noOptions: 'Este plugin no tiene opciones propias.', optionsOf: 'Ajustes de {0}',
    tabDb: 'Base de datos', dbSearch: 'Buscar en {0}', dbNone: 'No se encontró nada.', dbName: 'Nombre', dbBack: 'Volver', dbMore: 'Todos los detalles',
    tabStats: 'Estadísticas', statsLoading: 'Calculando tus estadísticas…', statsError: '{0} falló: {1}', statsEmpty: 'Aún no hay nada registrado. Juega a algo y vuelve.', statsRefresh: 'Actualizar', statsLocal: 'Lo hace {0} en este ordenador a partir de tu biblioteca.',
    wrapped: 'Resumen {0}', wrappedReady: 'Resumen listo', wrapNext: 'Siguiente', wrapBack: 'Atrás', wrapDone: 'Hecho', wrapSlide: 'Parte {0} de {1}',
    langNote: 'Los paquetes de idioma traducen lwnchr. Los textos que falten se muestran en inglés, y solo pueden usar formato sencillo. Cada juego también puede tener su propio idioma, en su editor.',
    builtin: 'Incluido', userItem: 'Instalado', overrides: 'Sustituye al incluido', off: 'Desactivado',
    configure: 'Ajustes', edit: 'Editar', remove: 'Quitar', reset: 'Volver al incluido', update: 'Actualizar a {0}', plugUpdates: 'Actualizaciones de plugins', install: 'Instalar', installed: 'Instalado',
    newPlugin: 'Nuevo plugin', newTheme: 'Nuevo tema', duplicate: 'Duplicar', use: 'Usar', inUse: 'En uso', repository: 'Repositorio', by: 'de {0}',
    permFs: 'Lee archivos', permRegistry: 'Lee el registro de Windows', permNetwork: 'Red: {0}', permLibrary: 'Lee tu biblioteca, tiempo de juego y sesiones', permApps: 'Elige los programas que abre la pestaña Aplicaciones', permEmulators: 'Sugiere los programas que inician tus juegos', noPerms: 'Sin accesos especiales',
    sandboxNote: 'Los plugins se ejecutan aislados y solo pueden usar los accesos que muestra su tarjeta. Instala plugins solo de galerías de confianza.',
    themeNote: 'Los temas definen colores, fuentes, esquinas, el fondo, la pantalla grande y la disposición: dónde va cada cosa, qué pestañas hay, los iconos y, con CSS, todo lo demás. Si un tema rompe la ventana, pulsa Ctrl+Mayús+D para volver al tema Dark.',
    galleries: 'Repositorios de plugins', repoCounts: '{0} plugins, {1} temas, {2} idiomas', addGallery: 'Añadir', galleryPh: 'https://github.com/usuario/repo', badGallery: 'Usa un enlace a un repositorio de GitHub, como https://github.com/usuario/repo, o un enlace https a una carpeta con un archivo gallery.json.',
    galleryEmpty: 'Esta galería aún no tiene nada.', galleryError: 'No se pudo cargar esta galería: {0}', galleryNote: 'Añade todos los que quieras: pega un enlace por línea. Una galería es un repositorio de GitHub o una carpeta web con un archivo gallery.json. El formato está descrito en el README de la galería predeterminada.',
    editTitle: 'Editar {0}', newTitle: 'Nuevo: {0}', save: 'Guardar', cancel: 'Cancelar', saved: 'Guardado: {0}', installedMsg: 'Instalado: {0}', newPermsOff: 'Instalado: {0}. Pide accesos nuevos ({1}), así que queda apagado hasta que lo actives.', removed: 'Quitado: {0}',
    notOnSystem: 'No disponible en este sistema', needsApp: 'Requiere lwnchr {0} o posterior', broken: 'No compatible: {0}', idTaken: 'Otro elemento ya usa el id "{0}".',
    idChanged: 'El id no puede cambiar al editar. Duplícalo para hacer una copia con otro id.', loading: 'Cargando…', reloadNote: 'Los cambios se aplican en el próximo escaneo de la biblioteca o sincronización de logros.',
    check: 'Comprobar', checking: 'Comprobando…', noIssues: 'No se encontraron problemas', issErrors: 'Errores: {0}', issWarnings: 'Avisos: {0}', issFound: 'La comprobación encontró {0} errores y {1} avisos.',
    issOtherSystem: 'Hecho para {0}, no para este sistema.', issNoRegister: 'El código nunca llama a lwnchr.register(), así que no puede hacer nada.',
    issNeedsPerm: 'El código usa el acceso "{0}" pero plugin.json no lo pide, así que el sandbox lo rechazará.', issNoHosts: 'Pide acceso a la red pero no indica ningún host, así que se rechazarán todas las peticiones.',
    issUnusedPerm: 'Pide el acceso "{0}" pero el código nunca lo usa.', issSandboxApi: '{0} no funciona en el sandbox. Usa las funciones de ctx.',
    issMissingField: 'plugin.json no tiene "{0}".', issBadSetting: 'El ajuste "{0}" está mal formado: necesita una clave única, un tipo conocido y, si es una lista, opciones.',
    issMissingHook: 'plugin.json dice que ofrece "{0}", pero el código no tiene la función {0}.', issUnlistedHook: 'El código tiene la función {0}, pero plugin.json no la incluye en "provides", así que nunca se ejecuta.',
    issNoHooks: 'El código no registra ninguna de las funciones que usa un plugin de tipo {0}.', issWrongHook: '{0} no es una función de los plugins de tipo {1}, así que nunca se ejecuta.', issTooBig: 'El código ocupa más de 1 MB.',
    issLoad: 'El código no se carga: {0}', issDenied: 'El sandbox rechazó una petición: {0}', issFailed: '{0} falló: {1}', issBadResult: '{0} devolvió {1} elementos que lwnchr no pudo usar.',
    issNotList: '{0} devolvió algo que no es una lista.', issSlow: '{0} tardó {1} segundos.',
    issBadRequire: '"{0}" en "requires" no es un id de plugin como "epic" o "epic>=1.1.0".', issNeedsPlugin: 'Necesita el plugin "{0}", que no está instalado.',
    issNeedsOn: 'Necesita {0}, que está desactivado.', issNeedsVersion: 'Necesita {0} {1} o posterior, pero está instalada la {2}.', issConflicts: 'No puede funcionar junto a {0}, así que está desactivado. Desactiva uno de los dos.',
    issSameScan: 'Tanto este como {0} buscan juegos de {1}, así que los juegos pueden salir dos veces.', issSamePriority: 'Tanto este como {0} ofrecen {1} con prioridad {2}, así que cuál va primero depende de sus nombres.',
    unsupported: 'No compatible', depBlocked: 'Desactivado hasta que se resuelvan los problemas de abajo.',
    issNeedsBlocked: 'Necesita {0}, que ahora no puede funcionar (mira su tarjeta).', issConflictedBy: '{0} no puede funcionar junto a este, así que {0} está desactivado.',
    issOutdated: 'plugin.json usa un formato antiguo ({0}). lwnchr lo ha convertido; actualiza el plugin para quitar este aviso.',
    offerNote: 'Este plugin no puede funcionar junto a {0}.', offerOff: 'Desactivar {0}', offerKeep: 'Dejar los dos',
    galRequires: 'Necesita: {0}',
    wallpaper: 'Fondo', wpTheme: 'El del tema', wpImage: 'Mi propia imagen', wpNone: 'Ninguno', wpNoTheme: 'El tema en uso no tiene fondo.', wpPath: 'Imagen', wpDim: 'Atenuar', wpBlur: 'Desenfoque', wpPanels: 'Opacidad de los paneles', wpNote: 'También detrás de la pantalla grande, con los temas que lo muestran ahí.',
    themeAccentNote: 'Sustituye al acento del tema hasta que elijas otro tema.',
    browseSite: 'Ver la web de la galería',
    linkPlugin: '¿Instalar este plugin?', linkTheme: '¿Instalar este tema?', linkLang: '¿Instalar este paquete de idioma?',
    linkOfficial: 'De la galería propia de lwnchr.', linkThird: 'De terceros: no es de la galería de lwnchr.',
    linkHistory: 'Ya tienes {0} de otra galería. Este lo sustituye y recibe el historial que guardó. Para que no lo reciba, cancela y borra antes los datos del plugin instalado.',
    linkThirdText: 'Viene de {0}. Los desarrolladores de lwnchr no lo han revisado y no se hacen responsables de lo que haga: podría contener malware o una estafa. Instálalo solo si confías en quien lleva esa galería.',
    linkAdds: 'La galería se añade a Ajustes → Galería, para que veas allí las actualizaciones.',
    linkOn: 'Se activa en cuanto se instala.', linkReplaces: 'Sustituye al {0} que tienes ahora.', linkHave: 'Ya tienes {0} {1}.',
    linkAnyway: 'Instalar de todos modos', linkMissing: 'Esta galería no tiene nada llamado «{0}».', linkBad: 'lwnchr no entiende este enlace.', close: 'Cerrar',
    disclaimer: 'Los plugins, temas y paquetes de idioma que no vienen con lwnchr los hacen terceros. El equipo de lwnchr no los revisa, controla ni respalda, y no se hace responsable de ningún daño, pérdida de datos, malware, problema de seguridad o problema legal que venga de instalarlos o usarlos. lwnchr no respalda la piratería: no uses lwnchr ni sus plugins para conseguir, ejecutar o compartir juegos o software que no tengas derecho a usar. Instala y usa plugins de terceros bajo tu propia responsabilidad.',
    dataNote: 'Exportar guarda en un archivo tu biblioteca (accesos, colecciones, tiempo de juego, logros e historial de precios), tus ajustes, los ajustes de los plugins y los plugins, temas y paquetes de idioma que instalaste. Importar lee ese archivo, en este ordenador o en otro.',
    exportTitle: 'Exportar', importTitle: 'Importar', exportBtn: 'Exportar…', importBtn: 'Importar…', includeSecrets: 'Incluir claves de API y contraseñas',
    secretsWarn: 'Cualquiera que tenga el archivo podrá usar esas claves. Guárdalo en privado.', exported: 'Guardado {0}.', exportFailed: 'No se pudo exportar: {0}',
    importSummary: '{0} juegos, {1} plugins, {2} temas y {3} paquetes de idioma, exportados el {4} desde lwnchr {5}.',
    importNoSecrets: 'El archivo no tiene claves de API ni contraseñas, así que se conservan las de este ordenador.',
    importMergeNote: 'Combinar añade los juegos, plugins, temas y paquetes de idioma que aún no están aquí y deja todo lo demás como está.',
    importReplaceNote: 'Reemplazar cambia tu biblioteca y tus ajustes por los del archivo y sobrescribe los plugins, temas y paquetes de idioma instalados con el mismo nombre. Antes se guarda la biblioteca actual como library-before-import.json en la carpeta de datos de lwnchr.',
    importMerge: 'Combinar', importReplace: 'Reemplazar', importFailed: 'La importación se detuvo: {0}',
    importNotJson: 'El archivo no es JSON válido.', importNotBackup: 'Esto no es un archivo exportado de lwnchr.', importNewer: 'Este archivo viene de un lwnchr más nuevo. Actualiza lwnchr para importarlo.',
  },
};
const xt = (k, ...a) => (XS[S.settings.lang]?.[k] ?? XS.en[k]).replace(/\{(\d)\}/g, (_, i) => a[i]);

/* ---------- validation ---------- */
const ID_RE = /^[a-z0-9][a-z0-9-]{0,40}$/;
const LANG_ID = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;
const TYPES = ['library', 'achievements', 'metadata', 'apps', 'emulators', 'stats', 'database', 'offers', 'pages'];
// A data usage policy: one object of these texts per language, English at least. "collects" is a list.
const POLICY_KEYS = ['collects', 'purpose', 'storage', 'sharing', 'retention', 'control'];
const META_HOOKS = LW.TYPE_HOOKS.metadata;
const LANG_TABLES = ['app', 'pages', 'plugins'];
const str = (v, n = 500) => typeof v === 'string' ? v.slice(0, n) : '';
const httpsOnly = v => /^https:\/\//.test(str(v, 2000)) ? str(v, 2000) : '';

function manifestError(m) {
  if (!m || typeof m !== 'object') return 'plugin.json is not an object';
  if (!ID_RE.test(m.id || '')) return 'id must be lowercase letters, digits and dashes';
  if (!str(m.name)) return 'name is missing';
  if (!TYPES.includes(m.type)) return `type must be one of: ${TYPES.join(', ')}`;
  if (!/^[\w.-]+\.js$/.test(m.entry || '')) return 'entry must be a .js file name';
  if (!Array.isArray(m.permissions) || m.permissions.some(p => !PERMS.includes(p))) return `permissions must be a list of: ${PERMS.join(', ')}`;
  if (m.hosts && (!Array.isArray(m.hosts) || m.hosts.some(h => !/^[a-z0-9.-]+$/i.test(h)))) return 'hosts must be a list of host names';
  if (m.type === 'metadata' && (!Array.isArray(m.provides) || !m.provides.length || m.provides.some(h => !META_HOOKS.includes(h)))) return `provides must be a list of: ${META_HOOKS.join(', ')}`;
  if (m.priority != null && !Number.isFinite(m.priority)) return 'priority must be a number';
  for (const k of ['requires', 'conflicts']) if (m[k] != null && (!Array.isArray(m[k]) || m[k].some(v => typeof v !== 'string'))) return `${k} must be a list of plugin ids`;
  if (m.platforms != null && (!Array.isArray(m.platforms) || m.platforms.some(v => typeof v !== 'string'))) return 'platforms must be a list of system names';
  if (m.tab != null && (typeof m.tab !== 'object' || Array.isArray(m.tab) || (m.tab.label != null && typeof m.tab.label !== 'string') || (m.tab.before != null && !LW.PAGE_IDS.includes(m.tab.before)))) return `tab must be { "label": text, "before": one of ${LW.PAGE_IDS.join(', ')} }`;
  for (const k of ['version', 'minAppVersion', 'platform', 'description']) if (m[k] != null && typeof m[k] !== 'string') return `${k} must be text`;
  const field = f => f && typeof f === 'object' && typeof f.key === 'string' && f.key && (f.type !== 'select' || (Array.isArray(f.options) && f.options.every(o => typeof o === 'string' || Number.isFinite(o))))
    && (f.type !== 'range' || (Number.isFinite(f.min) && Number.isFinite(f.max) && f.min < f.max));
  if (m.settings != null && (!Array.isArray(m.settings) || !m.settings.every(field))) return 'settings must be a list of fields with a key (and options for a select, or min and max for a range)';
  const policy = d => d && typeof d === 'object' && POLICY_KEYS.every(k => k === 'collects' ? Array.isArray(d[k]) && d[k].length && d[k].every(v => str(v).trim()) : str(d[k]).trim());
  if (m.dataPolicy != null && (!policy(m.dataPolicy.en) || !Object.values(m.dataPolicy).every(policy))) return `dataPolicy needs, for "en" and any other language: ${POLICY_KEYS.join(', ')}`;
  if (m.permissions.includes('library') && !m.dataPolicy) return 'a plugin with the "library" permission needs a dataPolicy';
  return '';
}
function themeError(th) {
  if (!th || typeof th !== 'object') return 'the theme is not an object';
  if (!ID_RE.test(th.id || '')) return 'id must be lowercase letters, digits and dashes';
  if (!str(th.name)) return 'name is missing';
  return '';
}

function langError(l) {
  if (!l || typeof l !== 'object') return 'the language pack is not an object';
  if (!LANG_ID.test(l.id || '')) return 'id must be a language code, like fr or pt-BR';
  if (!str(l.name)) return 'name is missing';
  if (!l.strings || typeof l.strings !== 'object') return 'strings is missing';
  return '';
}

/* ---------- loading ---------- */
const fetchLocal = async (path, json) => { const r = await fetch(path); if (!r.ok) throw new Error(`${path}: ${r.status}`); return json ? r.json() : r.text(); };

async function loadPlugins() {
  const list = new Map();
  for (const id of await fetchLocal('plugins/index.json', true)) {
    try { list.set(id, { id, manifest: await fetchLocal(`plugins/${id}/plugin.json`, true), source: 'builtin' }); } catch (e) { list.set(id, { id, source: 'builtin', error: String(e.message || e) }); }
  }
  for (const id of await api.user.list('plugins')) {
    if (!ID_RE.test(id)) continue;
    const rec = { id, source: 'user', overrides: list.has(id) && list.get(id).source === 'builtin' };
    try {
      const up = LW.upgradeManifest(JSON.parse(await api.user.read('plugins', `${id}/plugin.json`)));
      const bad = manifestError(up.manifest);
      // A manifest of the wrong shape isn't kept, so nothing else reads it; the card shows the name and Remove.
      if (bad) { rec.error = bad; rec.name = str(up.manifest?.name); } else {
        rec.manifest = up.manifest;
        if (up.changes.length) rec.outdated = up.changes;
        rec.error = rec.manifest.id !== id ? `folder "${id}" holds plugin "${rec.manifest.id}"` : '';
      }
    } catch (e) { rec.error = String(e.message || e); }
    list.set(id, rec);
  }
  Ext.plugins = [...list.values()].sort((a, b) => (a.manifest?.name || a.name || a.id).localeCompare(b.manifest?.name || b.name || b.id));
  // What runs and checks learned belongs to the old code. Keyed by plugin id without a prototype, so "constructor" is just an id.
  Object.assign(Ext, { hooks: Object.create(null), runtime: Object.create(null), checks: Object.create(null), cache: Object.create(null) });
  stopRuns();
}

// Themes and language packs are single JSON files; the record keeps the parsed file under its kind (x.theme, x.lang).
const FILES = {
  theme: { dir: 'themes', idRe: ID_RE, check: x => themeError(x), list: () => Ext.themes },
  lang: { dir: 'langs', idRe: LANG_ID, check: x => langError(x), list: () => Ext.langs },
};

async function loadFiles(kind, core = []) {
  const { dir, idRe, check } = FILES[kind], list = new Map(core.map(x => [x.id, { id: x.id, [kind]: x, source: 'builtin' }]));
  for (const id of await fetchLocal(`${dir}/index.json`, true)) {
    try { list.set(id, { id, [kind]: await fetchLocal(`${dir}/${id}.json`, true), source: 'builtin' }); } catch { /* a missing built-in is skipped */ }
  }
  for (const f of await api.user.list(dir)) {
    const id = f.replace(/\.json$/, '');
    if (!f.endsWith('.json') || !idRe.test(id)) continue;
    try {
      const data = JSON.parse(await api.user.read(dir, f));
      if (check(data) || data.id !== id) continue;
      list.set(id, { id, [kind]: data, source: 'user', overrides: list.get(id)?.source === 'builtin' });
    } catch { /* unreadable user file: skipped */ }
  }
  return [...list.values()];
}
const loadThemes = async () => { Ext.themes = await loadFiles('theme'); };

/* ---------- plugin state ---------- */
const pluginState = id => { const all = S.settings.plugins ??= {}; return Object.prototype.hasOwnProperty.call(all, id) ? all[id] : (all[id] = {}); };
const pluginEnabled = p => pluginState(p.id).enabled ?? true;
const pluginConfig = p => {
  const cfg = {};
  for (const f of p.manifest?.settings || []) cfg[f.key] = f.default ?? (f.type === 'bool' ? false : '');
  return { ...cfg, ...pluginState(p.id).config };
};
// What accepting a plugin's data usage policy agrees to. A new policy, access or host asks again.
const policyKey = m => m?.dataPolicy ? JSON.stringify([m.dataPolicy, m.permissions, m.hosts || []]) : '';
const needsPolicy = p => !!p.manifest?.dataPolicy && pluginState(p.id).policy !== policyKey(p.manifest);
// Why a plugin can't run by itself (broken or unsupported manifest, other system, newer lwnchr), or ''.
function staticBlocked(p) {
  if (p.error) return xt('broken', p.error);
  const m = p.manifest;
  if (m.platforms && !m.platforms.includes(S.info.platform)) return xt('notOnSystem');
  if (m.minAppVersion && LW.isNewer(m.minAppVersion, S.info.version)) return xt('needsApp', m.minAppVersion);
  if (needsPolicy(p)) return xt('policyNeeded');
  return '';
}
// Also blocked: unmet "requires" and declared conflicts (LW.pluginConflicts); the card lists the reason.
const pluginBlocked = p => staticBlocked(p) || (pluginConflictsNow().blocked.includes(p.id) ? xt('depBlocked') : '');
const pluginCode = p => p.source === 'builtin' ? fetchLocal(`plugins/${p.id}/${p.manifest.entry}`) : api.user.read('plugins', `${p.id}/${p.manifest.entry}`);

/* ---------- sandbox ---------- */
// A refusal is the plugin's mistake and goes on its card; other failures (a missing file, an HTTP error) are normal answers.
const refuse = msg => { throw Object.assign(new Error(msg), { refused: true }); };

// Per-plugin values that last for this session, such as an access token: plugin id: Map(key: { value, until }).
Ext.cache = Object.create(null);

// A web request for a plugin. Redirects are followed here, up to 5, and every hop must be one of the plugin's hosts.
// redirect 'manual' returns a redirect as is, for sign-in flows that read its Location.
async function pluginRequest(p, url, opts, redirect, signal) {
  const hosts = (p.manifest.hosts || []).map(h => h.toLowerCase());
  for (let hop = 0; ; hop++) {
    if (signal?.aborted) throw new Error('The plugin run ended');
    let u = null;
    try { u = new URL(String(url)); } catch { /* refused below */ }
    if (u?.protocol !== 'https:' || !hosts.includes(u.hostname)) refuse(`${u?.hostname || url} is not in this plugin's hosts`);
    const r = await api.request(u.href, { ...opts, signal });
    if (redirect === 'manual' || r.status < 300 || r.status > 399 || !r.headers.location) return r;
    if (hop >= 5) throw new Error('Too many redirects');
    const next = new URL(r.headers.location, u);
    // The plugin's headers (API keys, cookies) were meant for this origin only.
    const headers = next.origin === u.origin ? opts.headers : {};
    opts = r.status === 307 || r.status === 308 ? { ...opts, headers } : { headers };
    url = next.href;
  }
}

let dataDirsReal;
// Whether a path (after links and .. are resolved) is lwnchr's data folder or inside it. The Electron builds' folder
// (<config>/lwnchr) counts too: the old library copy that migration leaves there holds the same keys.
async function inDataDir(path) {
  const win = S.info.platform === 'windows', norm = p => { const s = String(p).replace(/\\/g, '/').replace(/\/+$/, ''); return win ? s.toLowerCase() : s; };
  const sep = win ? '\\' : '/', dirs = [S.info.data_dir, S.info.appdata && `${S.info.appdata}${sep}lwnchr`].filter(Boolean);
  dataDirsReal ??= (await Promise.all(dirs.map(d => api.fs.realpath(d)))).map(norm);
  const real = norm(await api.fs.realpath(path));
  return dataDirsReal.some(dir => real === dir || real.startsWith(dir + '/'));
}

// One request from a plugin. Only what its manifest asked for is allowed.
// signal ends with the plugin's run, so its requests stop when the frame goes.
async function hostCall(p, fn, args, signal) {
  // A plugin turned off or blocked while it runs gets no more access.
  if (!mayRun(p)) refuse('This plugin is turned off');
  const m = p.manifest, has = perm => m.permissions.includes(perm);
  const arg = args?.[0];
  switch (fn) {
    case 'fs.read': case 'fs.readBytes': case 'fs.list': case 'fs.exists': case 'fs.realpath':
      if (!has('fs')) refuse('This plugin has no "fs" permission');
      if (typeof arg !== 'string') refuse('Path must be a string');
      // lwnchr's own folder holds the library and every plugin's saved keys: no plugin reads it.
      if (await inDataDir(arg)) refuse("lwnchr's data folder is off limits to plugins");
      return api.fs[fn.slice(3)](arg);
    // Reading the desktop's settings and programs' icons is reading files.
    case 'desktop':
      if (!has('fs')) refuse('This plugin has no "fs" permission');
      return api.desktop();
    case 'icons':
      if (!has('fs')) refuse('This plugin has no "fs" permission');
      if (!Array.isArray(arg) || arg.length > 2000 || arg.some(x => typeof x !== 'string' || !/\.(lnk|exe)$/i.test(x))) refuse('Icons are read for up to 2000 .lnk or .exe paths');
      return api.winQuery('icons', arg);
    case 'reg':
      if (!has('registry')) refuse('This plugin has no "registry" permission');
      return api.winQuery('reg', (args || []).map(String).slice(0, 3));
    case 'win':
      if (!has('registry') || arg !== 'xbox') refuse('Unknown Windows query');
      return api.winQuery('xbox', []);
    case 'library':
      if (!has('library')) refuse('This plugin has no "library" permission');
      return Stats.library();
    case 'cache.get': {
      const e = Ext.cache[p.id]?.get(String(arg));
      return e && e.until > Date.now() ? e.value : null;
    }
    case 'cache.set': {
      const c = Ext.cache[p.id] ??= new Map(), json = JSON.stringify(args[1] ?? null);
      for (const [k, e] of c) if (e.until <= Date.now()) c.delete(k);
      if (json.length > 100000 || (c.size >= 50 && !c.has(String(arg)))) refuse('The cache holds up to 50 values of 100 kB each');
      c.set(String(arg), { value: JSON.parse(json), until: Date.now() + Math.min(Math.max(+args[2] || 3600, 1), 86400) * 1000 });
      return null;
    }
    case 'fetch': case 'request': {
      if (!has('network')) refuse('This plugin has no "network" permission');
      const method = args[2] == null ? 'GET' : String(args[2]).toUpperCase(), body = args[3] ?? undefined;
      if (method !== 'GET' && method !== 'POST') refuse(`Method ${method} is not allowed`);
      if (body !== undefined && (typeof body !== 'string' || body.length > 10000)) refuse('The body must be a string of up to 10000 characters');
      // Plain request headers only (an API key, a sign-in cookie the user entered…); lwnchr sets the User-Agent.
      const headers = Object.fromEntries(Object.entries(args[1] && typeof args[1] === 'object' ? args[1] : {})
        .filter(([k, v]) => /^[A-Za-z0-9-]{1,64}$/.test(k) && !/^(user-agent|host)$/i.test(k) && typeof v === 'string' && v.length < 2000 && !/[\r\n]/.test(v)).slice(0, 10));
      const r = await pluginRequest(p, String(arg), { headers, method, body }, fn === 'request' ? args[4] : 'follow', signal);
      if (fn === 'request') return r;
      if (r.status < 200 || r.status > 299) throw new Error(`HTTP ${r.status}`);
      return JSON.parse(r.text);
    }
    default: refuse(`Unknown request: ${fn}`);
  }
}

// Hooks each plugin registered, from its runs this session (plugin id: names). A plugin without a hook is not started for it.
Ext.hooks = Object.create(null);
// Problems seen while plugins ran this session, shown on their cards: plugin id: { key: { level, key, args } }.
Ext.runtime = Object.create(null);
const noteIssue = (p, level, key, ...args) => { (Ext.runtime[p.id] ??= {})[key] = { level, key, args: args.map(a => str(String(a), 300)) }; };
const hasHook = (p, hook) => !Ext.hooks[p.id] || Ext.hooks[p.id].includes(hook);

// The usable entries of a list a plugin returned; dropped entries are noted on its card.
function validList(p, hook, raw, clean, max) {
  if (raw == null) return [];
  if (!Array.isArray(raw)) { noteIssue(p, 'warning', 'notList', hook); return []; }
  const all = raw.slice(0, max), list = all.map(clean).filter(Boolean);
  if (list.length < all.length) noteIssue(p, 'warning', 'badResult', hook, all.length - list.length);
  return list;
}

// Runs one hook of a plugin in a fresh sandboxed frame. Resolves with the hook's return value, or null if the plugin has no such hook.
// The '__describe' hook only loads the code, to learn its hooks.
async function runPlugin(p, hook, extra = {}) {
  if (!hasHook(p, hook) && hook !== '__describe') return null;
  const gen = codeGen[p.id], code = await pluginCode(p), started = Date.now();
  const ctx = { platform: S.info.platform, arch: S.info.arch, home: S.info.home, appdata: S.info.appdata, programdata: S.info.programdata, appVersion: S.info.version,
    lang: S.settings.lang || 'en', region: LW.STORE_REGIONS[S.settings.region] ? S.settings.region : 'us', currency: LW.STORE_REGIONS[S.settings.region] || 'USD', config: pluginConfig(p), ...extra };
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe'), ac = new AbortController();
    const run = { p, stop: () => finish('The plugin was turned off') };
    frame.sandbox = 'allow-scripts';
    frame.hidden = true;
    frame.src = 'plugin-host.html';
    const finish = (err, value) => {
      if (!runs.delete(run)) return; // already finished
      clearTimeout(timer); removeEventListener('message', onMessage); frame.remove(); ac.abort();
      const secs = Math.round((Date.now() - started) / 1000);
      if (secs > 15) noteIssue(p, 'warning', 'slow', hook, secs);
      if (err && hook !== '__describe') noteIssue(p, 'warning', 'failed', hook, err);
      err ? reject(new Error(err)) : resolve(value);
    };
    const timer = setTimeout(() => finish(`${p.manifest.name} took longer than 60 seconds`), 60000);
    const reply = m => frame.contentWindow?.postMessage(m, '*');
    const onMessage = async e => {
      if (e.source !== frame.contentWindow) return;
      const m = e.data || {};
      // Checked again here: the plugin may have been turned off while its code was read.
      if (m.t === 'ready') { if (!mayRun(p) || codeGen[p.id] !== gen) return run.stop(); reply({ t: 'run', hook, code, ctx }); }
      else if (m.t === 'call') {
        try { reply({ t: 'reply', id: m.id, value: await hostCall(p, m.fn, m.args, ac.signal) }); } catch (x) {
          if (x?.refused) noteIssue(p, 'error', 'denied', x.message);
          reply({ t: 'reply', id: m.id, error: String(x?.message || x) });
        }
      } else if (m.t === 'done') {
        if (Array.isArray(m.hooks)) Ext.hooks[p.id] = m.hooks.filter(h => typeof h === 'string').slice(0, 30);
        finish(m.error && str(String(m.error), 1000), m.value);
      }
    };
    runs.add(run);
    addEventListener('message', onMessage);
    document.body.appendChild(frame);
  });
}
// Plugin runs in progress; a run whose plugin is turned off or blocked is stopped.
const runs = new Set();
const stopRuns = () => { for (const r of runs) if (!mayRun(r.p)) r.stop(); };
// Plugins whose files an update is writing: nothing of theirs runs until it is done.
const replacing = new Set();
// Bumped when an update starts and ends: a run whose code was read in between doesn't start.
const codeGen = Object.create(null);
// A record replaced by a reload or a removal is no longer in Ext.plugins, so its runs stop too.
const mayRun = p => Ext.plugins.includes(p) && pluginEnabled(p) && !pluginBlocked(p) && !replacing.has(p.id);

const activePlugins = () => Ext.plugins.filter(p => p.manifest && pluginEnabled(p) && !pluginBlocked(p));

// Library scan for the Libraries page: one entry per enabled library plugin.
// step(done, total) is called when the scan starts and as each plugin finishes.
Ext.scan = (step = () => {}) => {
  const ps = activePlugins().filter(p => p.manifest.type === 'library');
  let done = 0;
  step(0, ps.length);
  return Promise.all(ps.map(p => scanPlugin(p).finally(() => step(++done, ps.length))));
};
async function scanPlugin(p) {
  const base = { id: p.id, name: p.manifest.name, platform: p.manifest.platform || p.id, games: [] };
  const blocked = pluginBlocked(p);
  if (blocked) return { ...base, unsupported: blocked };
  try {
    const games = validList(p, 'scan', await runPlugin(p, 'scan'), g => str(g?.name) && str(g?.path) && {
      name: str(g.name, 200), path: str(g.path, 2000), platform: str(g.platform, 30) || base.platform,
      steamAppId: /^\d+$/.test(String(g.steamAppId ?? '')) ? String(g.steamAppId) : undefined, favorite: g.favorite === true,
    }, 5000);
    return { ...base, games: games.sort((a, b) => a.name.localeCompare(b.name)) };
  } catch (e) {
    return { ...base, error: String(e?.message || e) };
  }
}

/* ---------- emulators plugins (Settings → Emulators and "Run with") ---------- */
const emulatorPlugins = () => activePlugins().filter(p => p.manifest.type === 'emulators');
Ext.hasEmulators = () => emulatorPlugins().length > 0;
// The emulators each plugin supports: [{ id, name, list }]. A plugin that fails lists none; its card shows why.
Ext.emulators = () => Promise.all(emulatorPlugins().map(async p => ({ id: p.id, name: p.manifest.name,
  list: validList(p, 'emulators', await runPlugin(p, 'emulators').catch(() => null), LW.cleanEmulator, 500) })));

/* ---------- apps plugins (the Apps tab) ---------- */
// An app: { id, name, category, path, args, icon }. icon is a file path or an inline image (data: URL).
const IMG_DATA = /^data:image\/(png|svg\+xml|x-icon|vnd\.microsoft\.icon|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/;
const appIcon = v => typeof v === 'string' && (v.length < 700000 && IMG_DATA.test(v) ? v : localImage(v));
Ext.hasApps = () => activePlugins().some(p => p.manifest.type === 'apps');
// The apps plugin with a "tileSize" option, which sets the size of the tiles in the grid of apps.
Ext.appTiler = () => activePlugins().find(p => p.manifest.type === 'apps' && p.manifest.settings?.some(f => f.key === 'tileSize'));
Ext.sizeAppTiles = () => {
  const p = Ext.appTiler(), px = p ? +pluginConfig(p).tileSize : 0;
  $('#store').style.setProperty('--app-tile', `${px >= 60 && px <= 600 ? px : 140}px`);
};
// Every apps plugin's list, joined; an id seen twice keeps the first. Fails only when all of them fail.
Ext.apps = async () => {
  const ps = activePlugins().filter(p => p.manifest.type === 'apps');
  const rs = await Promise.allSettled(ps.map(p => runPlugin(p, 'apps')));
  if (ps.length && rs.every(r => r.status === 'rejected')) throw rs[0].reason;
  const seen = new Set();
  return rs.flatMap((r, i) => r.status === 'fulfilled' ? validList(ps[i], 'apps', r.value, a => str(a?.id) && str(a?.name) && str(a?.path) && {
    id: str(a.id, 500), name: str(a.name, 200), category: str(a.category, 60) || 'Other', path: str(a.path, 2000),
    args: Array.isArray(a.args) ? a.args.slice(0, 100).map(x => str(String(x), 2000)) : [], icon: appIcon(a.icon),
  }, 5000) : []).filter(a => !seen.has(a.id) && seen.add(a.id));
};

// Plugins for the Statistics tab (stats.js runs them).
Ext.statsPlugins = () => activePlugins().filter(p => p.manifest.type === 'stats');
// Plugins for the Database tab and the facts next to a description (database.js runs them).
// Plugins a tab can open: those of type "pages", and one tab of the Offers or Database page (nav.js).
Ext.tabPlugins = () => activePlugins().filter(p => ['pages', 'offers', 'database'].includes(p.manifest.type));
Ext.dbPlugins = () => activePlugins().filter(p => p.manifest.type === 'database');
// Plugins for the Offers page (offers.js runs them), lowest priority number first.
Ext.offerPlugins = () => activePlugins().filter(p => p.manifest.type === 'offers').sort((a, b) => (a.manifest.priority ?? 50) - (b.manifest.priority ?? 50));

/* ---------- metadata providers ---------- */
// Store items share one shape: { key, service, name, image, hero, url, steamAppId?, description, meta, price?, owned?, installed?, players?, badge? }
// Every store item a plugin returns goes through LW.cleanStoreItem; the service defaults to the plugin's platform.
const storeItem = (x, p) => LW.cleanStoreItem(x, p.manifest.platform || p.id);

// Active metadata plugins that implement a hook, lowest priority number first.
const providers = hook => activePlugins().filter(p => p.manifest.type === 'metadata' && p.manifest.provides.includes(hook))
  .sort((a, b) => (a.manifest.priority ?? 50) - (b.manifest.priority ?? 50));
Ext.hasProvider = hook => providers(hook).length > 0;
Ext.hasServices = () => activePlugins().some(p => p.manifest.type === 'library');
Ext.providerNames = hook => providers(hook).map(p => p.manifest.name);

// Every provider's list for a hook, joined in priority order. Fails only when all of them fail.
// onPart gets the list so far each time one answers, so that a slow service doesn't hold up the others.
async function storeList(hook, extra, onPart) {
  const ps = providers(hook);
  if (!ps.length) throw new Error(t('noMeta'));
  const lists = [];
  const joined = () => { const seen = new Set(); return lists.flat().filter(g => !seen.has(g.key) && seen.add(g.key)); };
  const rs = await Promise.allSettled(ps.map(async (p, i) => {
    lists[i] = validList(p, hook, await runPlugin(p, hook, extra), x => storeItem(x, p), 2000);
    onPart?.(joined());
  }));
  if (rs.every(r => r.status === 'rejected')) throw rs[0].reason;
  return joined();
}
// Covers for Steam games by app id, from the "items" providers; none when they are off or fail.
Ext.steamArt = async ids => ids.length && Ext.hasProvider('items')
  ? Object.fromEntries((await storeList('items', { steamAppIds: [...new Set(ids)] }).catch(() => [])).filter(g => g.steamAppId && g.image).map(g => [g.steamAppId, g.image])) : {};
// Items of other stores that came without a cover get the one of the same game on Steam.
async function withSteamArt(items) {
  const bare = g => !g.image && g.steamAppId;
  const art = await Ext.steamArt(items.filter(bare).map(g => g.steamAppId));
  return items.map(g => bare(g) && art[g.steamAppId] ? { ...g, image: art[g.steamAppId], hero: art[g.steamAppId] } : g);
}
Ext.trending = async (kind, onPart) => withSteamArt(await storeList('trending', { kind: kind === 'popular' ? 'popular' : 'trending' }, onPart));
Ext.search = async (query, onPart) => withSteamArt(await storeList('search', { query: str(query, 200) }, onPart));

// The games on the user's wishlists, marked as listed, and the Steam games they added here (mine: app ids), for today's price.
// A service may list a Steam game by app id only; an "items" provider fills in the rest.
Ext.wishlist = async mine => {
  const ps = providers('wishlist'), bare = x => !str(x?.name) && LW.appId(x?.steamAppId);
  const rs = await Promise.allSettled(ps.map(async p => validList(p, 'wishlist', await runPlugin(p, 'wishlist'), x => bare(x) ? { steamAppId: bare(x) } : storeItem(x, p), 2000)));
  if (ps.length && rs.every(r => r.status === 'rejected')) throw rs[0].reason;
  const all = rs.flatMap(r => r.value || []), ids = new Set(all.filter(g => !g.key).map(g => g.steamAppId)), want = [...new Set([...mine, ...ids])];
  const steam = want.length && Ext.hasProvider('items') ? await storeList('items', { steamAppIds: want, dlc: true }) : [];
  const seen = new Set();
  return withSteamArt([...steam.map(g => ({ ...g, listed: ids.has(g.steamAppId) })), ...all.filter(g => g.key).map(g => ({ ...g, listed: true }))].filter(g => !seen.has(g.key) && seen.add(g.key)));
};

// Artwork and details for a shortcut, from providers in priority order. Each one only fills what the earlier ones left empty,
// so an artwork provider and a store can share a game; it stops once there is both an image and a description.
Ext.details = async (name, path) => {
  const ps = providers('details');
  if (!ps.length) return { error: t('noMeta') };
  const game = { name: str(name, 200), path: str(path, 2000), steamAppId: LW.steamIdFromPath(path) || undefined };
  let error, out = null;
  for (const p of ps) {
    try {
      const r = await runPlugin(p, 'details', { game: { ...game, steamAppId: out?.steamAppId || game.steamAppId } });
      const got = { steamAppId: LW.appId(r?.steamAppId), image: httpsOnly(r?.image), description: str(r?.description, 4000), hero: httpsOnly(r?.hero), price: LW.cleanPrice(r?.price) };
      if (!got.image && !got.description && !got.hero) continue;
      if (!out) out = { ...got, meta: { source: p.manifest.name, ...LW.cleanMeta(r.meta) } };
      else {
        for (const k of Object.keys(got)) out[k] ||= got[k];
        out.meta = { ...LW.cleanMeta(r.meta), ...out.meta };
      }
      if (out.image && out.description) break;
    } catch (e) { error = String(e?.message || e); }
  }
  if (out) out.hero ||= out.image;
  return out || (error ? { error } : null);
};

// Live stats for a Steam game, merged from every provider: the first value for each field wins, store deals are joined.
Ext.live = async steamAppId => {
  const ps = providers('live'), game = { steamAppId: LW.appId(steamAppId) };
  const rs = await Promise.all(ps.map(p => runPlugin(p, 'live', { game }).catch(() => null)));
  const out = { players: null, lowest: null, deals: [], price: null, at: Date.now() };
  for (const r of rs) {
    if (!r || typeof r !== 'object') continue;
    // A provider's lowest price and deals are in its own currency (CheapShark only has US dollars).
    const currency = /^[A-Z]{3}$/.test(r.currency) ? r.currency : 'USD';
    if (out.players == null && Number.isFinite(r.players)) out.players = r.players;
    out.price ??= LW.cleanPrice(r.price);
    if (!out.lowest && Number.isFinite(r.lowest?.cents)) out.lowest = { cents: Math.round(r.lowest.cents), t: LW.num0(r.lowest.t), currency };
    if (Array.isArray(r.deals)) {
      out.deals.push(...r.deals.slice(0, 50).map(d => ({ store: str(d?.store, 100), cents: Math.round(+d?.cents || 0), retail: Math.round(+d?.retail || 0), savings: Math.round(+d?.savings || 0), currency })).filter(d => d.store));
    }
  }
  return out;
};

// Today's prices of Steam games, for their history: { app id: price }. The first provider with a price wins.
Ext.prices = async steamAppIds => {
  const rs = await Promise.all(providers('prices').map(p => runPlugin(p, 'prices', { steamAppIds }).catch(() => null)));
  return Object.fromEntries(steamAppIds.map(id => [id, rs.map(r => LW.cleanPrice(r?.[id])).find(Boolean)]).filter(([, p]) => p));
};

// What each library plugin's "owned" hook returns. dlc: DLC too, marked as such; a plugin leaves it out unless asked.
const ownedLists = dlc => Promise.all(activePlugins().filter(p => p.manifest.type === 'library').map(p => runPlugin(p, 'owned', { dlc }).then(r => ({ p, r }), () => ({ p, r: [] }))));
// Platforms with owned games that aren't installed, for the sidebar. Looks nothing up online, so it can run at every start.
Ext.ownedPlats = async () => [...new Set((await ownedLists(false)).flatMap(({ p, r }) => (Array.isArray(r) ? r : []).slice(0, 10000)
  .map(g => !g?.installed && (storeItem({ ...g, service: g?.platform }, p)?.service || (LW.appId(g?.steamAppId) && 'steam')))).filter(Boolean))];

// Owned games for the Not installed tab, as store items. Steam entries may carry only an app id; an "items" provider fills in the rest.
// heroic: the link that starts or installs the game there. The built-in plugins read Epic, GOG and Amazon libraries from Heroic.
Ext.owned = async () => {
  const results = await ownedLists(true);
  const steamIds = new Map(), items = [];
  for (const { p, r } of results) {
    for (const g of (Array.isArray(r) ? r : []).slice(0, 10000)) {
      const id = LW.appId(g?.steamAppId);
      if (id && !str(g.name)) { steamIds.set(id, steamIds.get(id) || !!g.installed); continue; }
      const item = storeItem({ ...g, service: g?.platform, meta: { developer: g?.developer } }, p);
      if (item) items.push({ ...item, owned: true, installed: !!g.installed, heroic: item.dlc ? null : LW.heroicUri(item.key) });
    }
  }
  const steam = steamIds.size && Ext.hasProvider('items')
    ? (await storeList('items', { steamAppIds: [...steamIds.keys()], dlc: true }).catch(() => [])).filter(g => g.steamAppId && steamIds.has(g.steamAppId) && !LW.isSteamTool(g.name))
      .map(g => ({ ...g, owned: true, installed: steamIds.get(g.steamAppId) }))
    : [];
  const seen = new Set();
  return withSteamArt([...steam, ...items].filter(g => !seen.has(g.key) && seen.add(g.key)));
};

// Playtime the game's own platform recorded (Steam, Heroic…): { minutes, lastPlayed?, source } or null.
// Asks the library plugins with a playtime hook; the ones for the game's platform answer first. own: asks only those.
Ext.playtime = async (g, own) => {
  const game = { name: g.name, path: g.path, platform: LW.platformOf(g) || 'local', steamAppId: g.steamAppId || LW.steamIdFromPath(g.path) || undefined };
  const ps = activePlugins().filter(p => p.manifest.type === 'library' && (!own || p.manifest.platform === game.platform)).sort((a, b) => (b.manifest.platform === game.platform) - (a.manifest.platform === game.platform));
  const rs = await Promise.all(ps.map(p => runPlugin(p, 'playtime', { game }).catch(() => null)));
  const i = rs.findIndex(r => Number.isFinite(r?.minutes) && r.minutes > 0);
  return i < 0 ? null : { minutes: Math.round(rs[i].minutes), lastPlayed: LW.num0(rs[i].lastPlayed) || undefined, source: ps[i].manifest.name };
};

/* ---------- compatibility checks ---------- */
// Static checks of the manifest and code, plus a test load in the sandbox that reports the hooks. plugin id: { issues, busy? }.
Ext.checks = Object.create(null);
let checkingAll = false;
const issueText = i => xt(i.key === 'needsApp' ? 'needsApp' : `iss${i.key[0].toUpperCase()}${i.key.slice(1)}`, ...i.args);
const issueCount = list => { const errors = list.filter(i => i.level === 'error').length; return { errors, warnings: list.length - errors }; };
const pluginIssueList = p => [...(p.outdated ? [{ level: 'warning', key: 'outdated', args: [p.outdated.join(', ')] }] : []),
  ...(Ext.checks[p.id]?.issues || []), ...(pluginConflictsNow().issues[p.id] || []), ...Object.values(Ext.runtime[p.id] || {})];
// Checks between plugins (requires, conflicts, overlaps), from the current plugin setup.
const pluginConflictsNow = () => LW.pluginConflicts(Ext.plugins.map(p => ({ id: p.id, manifest: p.manifest, enabled: !!p.manifest && pluginEnabled(p) && !staticBlocked(p), hooks: Ext.hooks[p.id] })));
// Plugins that can run and conflict with p, in either direction: turning p on would stop them or p.
const conflictsWith = p => Ext.plugins.filter(q => q !== p && q.manifest && pluginEnabled(q) && !staticBlocked(q)
  && ((p.manifest.conflicts || []).includes(q.id) || (q.manifest.conflicts || []).includes(p.id)));
// Re-renders the plugins page unless the user is in the editor, where it would move the cursor.
const refreshPlugins = () => { if (S.mode === 'settings' && !Ext.ui.edit) renderPanel(); };

async function checkPlugin(p) {
  if (!p?.manifest) return [];
  Ext.checks[p.id] = { ...Ext.checks[p.id], busy: true };
  const issues = [];
  let code = '';
  // Only a plugin that may run is test-loaded; the others get the checks that read its files.
  const canRun = mayRun(p);
  try {
    code = await pluginCode(p);
    if (canRun) await runPlugin(p, '__describe');
  } catch (e) {
    issues.push({ level: 'error', key: 'load', args: [str(String(e?.message || e), 300)] });
  }
  // The card already says when the system or lwnchr version rules a plugin out, so those checks are left out here.
  const found = LW.pluginIssues(p.manifest, code, { hooks: Ext.hooks[p.id] });
  // The load error says the same as a missing register() call.
  const list = [...found, ...(found.some(i => i.key === 'noRegister') ? [] : issues)];
  Ext.checks[p.id] = { issues: list, loaded: canRun };
  return list;
}

// Checks every plugin not checked yet this session, one at a time, then shows the results.
const settingsCard = () => [...document.querySelectorAll('#set-body [data-ext-id]')].find(x => x.dataset.extId === Ext.ui.open);
async function checkAll() {
  if (checkingAll) return;
  const todo = Ext.plugins.filter(p => p.manifest && (!Ext.checks[p.id] || (!Ext.checks[p.id].loaded && !Ext.checks[p.id].busy && pluginEnabled(p) && !pluginBlocked(p))));
  if (!todo.length) return;
  checkingAll = true;
  for (const p of todo) await checkPlugin(p);
  checkingAll = false;
  // The results make the cards taller; the one with its settings open stays where it was.
  const top = () => settingsCard()?.getBoundingClientRect().top ?? 0, before = top();
  refreshPlugins();
  if (before) $('#set-body').scrollTop += top() - before;
}

// " Its check found 1 errors and 2 warnings." for a flash message, or ''.
async function checkSummary(id) {
  const p = Ext.plugins.find(x => x.id === id);
  await checkPlugin(p);
  const { errors, warnings } = issueCount(pluginIssueList(p));
  return errors || warnings ? ' ' + xt('issFound', errors, warnings) : '';
}

function issuesHtml(p) {
  const c = Ext.checks[p.id], list = pluginIssueList(p);
  if (c?.busy) return `<p class="note">${esc(xt('checking'))}</p>`;
  if (!list.length) return c ? `<p class="note ext-ok">${esc(xt('noIssues'))}</p>` : '';
  const { errors, warnings } = issueCount(list);
  return `<details class="ext-issues ${errors ? 'bad' : ''}"><summary>${svg('warn')}${esc([errors && xt('issErrors', errors), warnings && xt('issWarnings', warnings)].filter(Boolean).join(' · '))}</summary>
    <ul>${list.map(i => `<li class="${i.level}">${esc(issueText(i))}</li>`).join('')}</ul></details>`;
}

/* ---------- themes ---------- */
let themeVars = [];
const currentTheme = () => Ext.themes.find(x => x.id === S.settings.theme) || Ext.themes.find(x => x.id === 'dark') || { theme: {} };

function applyTheme() {
  const root = document.documentElement, main = $('main');
  const st = LW.themeStyle(currentTheme().theme, { nav: S.settings.nav, noPanel: !!S.settings.hidePanel });
  S.theme = { tabs: st.tabs, icons: st.icons }; // nav.js and svg() read them
  for (const k of themeVars) root.style.removeProperty(k);
  themeVars = Object.keys(st.vars);
  for (const [k, v] of Object.entries(st.vars)) root.style.setProperty(k, v);
  Object.assign(root.dataset, st.attrs);
  root.style.colorScheme = st.scheme;
  Object.assign(main.style, { gridTemplateAreas: st.grid.areas, gridTemplateColumns: st.grid.columns, gridTemplateRows: st.grid.rows });
  ($('#theme-css') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'theme-css' }))).textContent = st.css;
  // A custom accent from Settings wins over the theme's.
  if (S.settings.accent) applyAccent(S.settings.accent);
  applyWallpaper();
}

// The wallpaper in use: the user's own picture, the theme's, or null. Values set in Settings replace the theme's.
// settings.wallpaper: { mode: 'theme' | 'image' | 'none', image, dim, blur, panels }.
function currentWallpaper() {
  const own = S.settings.wallpaper || {};
  if (own.mode === 'none') return null;
  if (own.mode === 'image') return LW.wallpaper(own, typeof own.image === 'string' && own.image ? `url(${JSON.stringify(src(own.image))})` : '');
  const { mode, image, ...values } = own;
  return LW.wallpaper({ ...currentTheme().theme.wallpaper, ...values });
}
function applyWallpaper() {
  const w = currentWallpaper(), root = document.documentElement;
  $('#wallpaper').hidden = !w;
  $('#wallpaper > i').style.backgroundImage = w?.image || '';
  root.toggleAttribute('data-wallpaper', !!w);
  for (const [, name] of LW.WALLPAPER) if (w) root.style.setProperty(name, w.vars[name]); else root.style.removeProperty(name);
  Big.style();
}
function setWallpaper(change) {
  S.settings.wallpaper = { ...S.settings.wallpaper, ...change };
  applyWallpaper(); saveSoon();
}
Ext.wallpaperForm = () => {
  const own = S.settings.wallpaper || {}, mode = own.mode || 'theme', w = currentWallpaper();
  return `<select class="input" id="wp-mode">${[['theme', 'wpTheme'], ['image', 'wpImage'], ['none', 'wpNone']].map(([k, l]) => `<option value="${k}" ${mode === k ? 'selected' : ''}>${esc(xt(l))}</option>`).join('')}</select>
    <p class="note">${esc(xt(mode === 'theme' && !w ? 'wpNoTheme' : 'wpNote'))}</p>
    ${mode === 'image' ? setOpt(xt('wpPath'), `<div class="field"><input class="input" id="wp-image" value="${esc(own.image)}" placeholder="https://… or /path/to/image.jpg"><button class="btn" data-act="ext-wp-pick" aria-label="${esc(t('browse'))}">${svg('folder')}</button></div>`, 'wp-image') : ''}
    ${w ? `<div class="opt-row">${LW.WALLPAPER.map(([k, name, min, max]) => setOpt(xt(`wp${k[0].toUpperCase()}${k.slice(1)}`),
      `<input type="range" id="wp-${k}" data-wp="${k}" min="${min}" max="${max}" value="${parseFloat(w.vars[name])}">`, `wp-${k}`)).join('')}</div>` : ''}`;
};
document.addEventListener('input', e => { if (e.target.dataset.wp) setWallpaper({ [e.target.dataset.wp]: +e.target.value }); });
document.addEventListener('change', e => {
  if (e.target.id === 'wp-mode') { setWallpaper({ mode: e.target.value }); renderPanel(); }
  if (e.target.id === 'wp-image') { setWallpaper({ image: e.target.value.trim() }); renderPanel(); }
});

// The user's choice between the sidebar and the bar of tabs. It is only kept while it differs from the theme's own.
function setNav(want) {
  if ((LW.themeStyle(currentTheme().theme).attrs.sidebar === 'hidden' ? 'bar' : 'sidebar') === want) delete S.settings.nav; else S.settings.nav = want;
  applyTheme(); save(); render();
  if (S.main !== 'library') renderStore();
}

function setTheme(id) {
  S.settings.theme = id;
  delete S.settings.accent;
  // Your own picture stays; changes to the last theme's wallpaper don't.
  if (S.settings.wallpaper?.mode !== 'image') delete S.settings.wallpaper;
  document.documentElement.style.removeProperty('--accent');
  applyTheme(); save(); render();
}

/* ---------- languages ---------- */
// The tables shipped in app.js, pages.js and this file, before any pack is applied.
let BASE;
const TABLES = () => ({ app: STR, pages: PAGE, plugins: XS });
const coreLang = id => ({
  id, name: new Intl.DisplayNames([id], { type: 'language' }).of(id), version: S.info.version, author: DEV.handle,
  description: 'Built into lwnchr.', license: 'GPL-3.0-or-later', repository: DEV.repo,
  strings: Object.fromEntries(LANG_TABLES.map(k => [k, BASE[k][id]])),
});
const loadLangs = async () => {
  BASE ??= structuredClone(TABLES());
  Ext.langs = await loadFiles('lang', Object.keys(BASE.app).map(coreLang));
};

// Pack text goes through LW.safeHtml, since some strings (Help, Legal) are shown as markup.
const cleanStrings = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => /^[\w-]{1,60}$/.test(k))
  .map(([k, v]) => [k, v && typeof v === 'object' ? cleanStrings(v) : LW.safeHtml(str(String(v ?? ''), 20000))]));

function applyLangs() {
  const tables = TABLES();
  for (const k of LANG_TABLES) {
    for (const id of Object.keys(tables[k])) delete tables[k][id];
    Object.assign(tables[k], structuredClone(BASE[k]));
  }
  for (const x of Ext.langs) {
    if (x.source !== 'user' && BASE.app[x.id]) continue; // core languages are the base already
    for (const k of LANG_TABLES) {
      const add = cleanStrings(x.lang.strings[k]);
      tables[k][x.id] = { ...tables[k][x.id], ...add };
      if (k === 'app') tables.app[x.id].plat = { ...BASE.app.en.plat, ...BASE.app[x.id]?.plat, ...add.plat };
    }
  }
  if (!tables.app[S.settings.lang]) S.settings.lang = 'en';
  document.documentElement.lang = S.settings.lang;
}

// Languages for the pickers: built-in ones, then packs, by name.
const languages = () => Ext.langs.map(x => ({ id: x.id, name: str(x.lang.name) || x.id })).sort((a, b) => a.name.localeCompare(b.name));

// Share of the English strings a language has.
function coverage(x) {
  const en = Object.fromEntries(LANG_TABLES.map(k => [k, BASE[k].en]));
  let have = 0, all = 0;
  for (const k of LANG_TABLES) for (const key of Object.keys(en[k])) { all++; if (x.lang.strings?.[k]?.[key] != null) have++; }
  return Math.round(have / all * 100);
}

function setLang(id) {
  S.settings.lang = id;
  applyLangs(); save(); render();
  if (S.main !== 'library') renderStore();
}

/* ---------- achievements ---------- */
const TROPHY_GRADES = ['platinum', 'gold', 'silver', 'bronze'];
const localImage = v => /^(\/|[A-Za-z]:\\)/.test(str(v, 2000)) ? str(v, 2000) : '';
const cleanAchievement = a => ({
  id: str(String(a?.id ?? ''), 200), name: str(a?.name, 300), description: str(a?.description, 1000) || undefined,
  icon: httpsOnly(a?.icon) || localImage(a?.icon) || undefined, unlocked: !!a?.unlocked, hidden: !!a?.hidden || undefined,
  unlockedAt: Number.isFinite(a?.unlockedAt) && a.unlockedAt > 0 ? a.unlockedAt : undefined,
  grade: TROPHY_GRADES.includes(a?.grade) ? a.grade : undefined, percent: Number.isFinite(a?.percent) ? Math.min(100, Math.max(0, a.percent)) : undefined,
});

// Achievements or trophies for one shortcut, from the first plugin that knows the game. The source that answered last time goes first.
Ext.achievements = async g => {
  const game = { name: g.name, path: g.path, platform: LW.platformOf(g) || 'local', steamAppId: g.steamAppId || LW.steamIdFromPath(g.path) || undefined };
  // Order: the source that answered last time, then plugins for the game's own platform, then the rest.
  const prefer = g.achievements?.source, rank = p => (p.id === prefer) * 2 + (p.manifest.platform === game.platform);
  const plugins = activePlugins().filter(p => p.manifest.type !== 'metadata').sort((a, b) => rank(b) - rank(a));
  const results = await Promise.all(plugins.map(p => runPlugin(p, 'achievements', { game, lang: g.lang || S.settings.lang || 'en' })
    .then(r => ({ p, r }), e => ({ p, error: String(e?.message || e) }))));
  const errors = results.filter(x => x.error).map(x => `${x.p.manifest.name}: ${x.error}`);
  // The saved source failing (offline, expired login) keeps the saved list instead of switching to another plugin's.
  const hit = !results.some(x => x.p.id === prefer && x.error) && results.find(x => Array.isArray(x.r?.list) && x.r.list.length);
  if (!hit) return { errors };
  const list = hit.r.list.slice(0, 5000).map(cleanAchievement).filter(a => a.id && a.name);
  const seen = new Set();
  return {
    source: hit.p.id, kind: hit.r.kind === 'trophies' ? 'trophies' : 'achievements', url: httpsOnly(hit.r.url) || undefined, errors,
    list: list.filter(a => !seen.has(a.id) && seen.add(a.id)),
  };
};

/* ---------- galleries ---------- */
const galleries = () => S.settings.galleries ??= [DEFAULT_GALLERY];

// Adds every usable link in the text (one per line); the others stay in the field, marked.
function addRepos(text) {
  const links = text.split(/[\s,]+/).filter(Boolean), bad = links.filter(v => !LW.galleryBase(v));
  for (const v of links) if (LW.galleryBase(v) && !galleries().some(u => LW.galleryBase(u) === LW.galleryBase(v))) galleries().push(v);
  Ext.ui.repos = { text: bad.join('\n'), bad: bad.length > 0 || !links.length };
}

async function loadGallery(url, force) {
  if (Ext.galleries[url] && !force) return;
  Ext.galleries[url] = { loading: true };
  const base = LW.galleryBase(url);
  try {
    if (!base) throw new Error(xt('badGallery'));
    const g = await api.getJSON(`${base}gallery.json`);
    const entries = (list, kind) => (Array.isArray(list) ? list : []).filter(e => (FILES[kind]?.idRe || ID_RE).test(e?.id || '') && /^[\w./-]+$/.test(e.path || '') && !e.path.includes('..'))
      .map(e => ({ ...e, kind, name: str(e.name) || e.id }));
    Ext.galleries[url] = { base, name: str(g.name) || url, description: str(g.description, 1000), plugins: entries(g.plugins, 'plugin'), themes: entries(g.themes, 'theme'), langs: entries(g.languages, 'lang') };
  } catch (e) {
    Ext.galleries[url] = { error: String(e?.message || e) };
  }
  if (S.mode === 'settings') renderPanel();
}

// The plugin.json behind a gallery entry, checked. What gallery.json says about a plugin is only for display.
async function galleryManifest(g, e) {
  const { manifest } = LW.upgradeManifest(JSON.parse(await api.getText(`${g.base}${e.path}/plugin.json`)));
  const err = manifestError(manifest) || (manifest.id !== e.id ? `the gallery lists "${e.id}" but plugin.json says "${manifest.id}"` : '');
  if (err) throw new Error(err);
  return manifest;
}

// Whether installing a plugin from this gallery replaces the one from another gallery, and hands over what it recorded.
const fromOther = (id, url) => {
  const rec = Ext.plugins.find(x => x.id === id), from = pluginState(id).gallery ?? (rec?.source === 'builtin' ? DEFAULT_GALLERY : '');
  return !!rec && LW.galleryBase(from) !== LW.galleryBase(url);
};
const getsHistory = (id, url) => fromOther(id, url) && !!pluginState(id).data;

// One install of an item at a time: two would write the same files, and the plugin could run with the other's manifest.
const installing = new Set();
async function install(url, kind, id, ...agreed) {
  const key = `${kind}/${id}`;
  if (installing.has(key)) return false;
  installing.add(key);
  try { return await installItem(url, kind, id, ...agreed); } finally { installing.delete(key); }
}

// shown: the access line the user agreed to in an install link's dialog; a plugin that asks for anything else by now is refused.
// policy: the data usage policy the user accepted there (policyKey). A plugin with another one isn't installed: its policy is shown.
// Resolves to true when the item was installed.
async function installItem(url, kind, id, shown, policy) {
  const g = Ext.galleries[url], e = g?.[kind + 's']?.find(x => x.id === id);
  if (!e) return false;
  let ok = false;
  const done = msg => { save(); flash(esc(msg)); renderPanel(); return true; };
  try {
    if (kind === 'plugin') {
      const manifest = await galleryManifest(g, e);
      if (shown && permsLine(manifest) !== shown) throw new Error('the plugin changed the access it asks for; open the link again');
      const asks = policyKey(manifest);
      // From another gallery it is another publisher's plugin: an earlier acceptance doesn't count, and one that would get
      // the history the current plugin saved is shown first.
      if (asks ? asks !== policy && (fromOther(id, url) || asks !== pluginState(id).policy) : !shown && getsHistory(id, url)) {
        if (shown) throw new Error(xt('policyChanged'));
        openLink({ kind, id, url, official: LW.galleryBase(url) === LW.galleryBase(DEFAULT_GALLERY) });
        return false;
      }
      const code = await api.getText(`${g.base}${e.path}/${manifest.entry}`), json = JSON.stringify(manifest, null, 2);
      if (Math.max(new Blob([code]).size, new Blob([json]).size) > 1 << 20) throw new Error('a plugin file is larger than 1 MiB');
      const rec = Ext.plugins.find(x => x.id === id), old = rec?.manifest, st = pluginState(id), cfg = st.config ??= {};
      // Saved keys only go to an update from the same gallery that reaches no new hosts. Code from another gallery,
      // or code that adds hosts, asks for them again.
      const from = st.gallery ?? (rec?.source === 'builtin' ? DEFAULT_GALLERY : undefined); // built-ins ship from the default gallery
      // A key the new manifest no longer marks secret would leave in exports without keys, so it is asked for again.
      const was = secretOf(old, cfg), dropped = (LW.updateKeepsKeys(from, url, old?.hosts, manifest.hosts) ? was.filter(k => !secretOf(manifest, cfg).includes(k)) : was).map(k => [k, cfg[k]]);
      // An update that asks for access the old version didn't have (files, registry, network) stays off until the user
      // turns it on.
      const added = old ? (manifest.permissions || []).filter(x => !(old.permissions || []).includes(x)) : [];
      if (old && ['apps', 'emulators'].includes(manifest.type) && old.type !== manifest.type) added.push(manifest.type); // it picks programs to start
      const wasOn = st.enabled;
      const isUser = rec?.source === 'user', oldJson = isUser ? await api.user.read('plugins', `${id}/plugin.json`) : null;
      const oldCode = isUser && old?.entry ? await api.user.read('plugins', `${id}/${old.entry}`) : null;
      // Both decisions are saved before the new code is written, so a restart in between can't run it with them undone.
      // The plugin is saved as off while its files change: if the app stops, or a rollback and its save both fail,
      // the code on disk doesn't run until the user turns it on.
      for (const [k] of dropped) delete cfg[k];
      st.enabled = false;
      // Runs in progress stop, and none start until the plugins are reloaded. A run that read the code meanwhile saw
      // another code generation, so it stops at its start even if the reload fails.
      replacing.add(id);
      codeGen[id] = (codeGen[id] || 0) + 1;
      stopRuns();
      let failed, wrote = false;
      try {
        await persist();
        wrote = true;
        await api.user.write('plugins', `${id}/${manifest.entry}`, code);
        await api.user.write('plugins', `${id}/plugin.json`, json);
      } catch (x) {
        // Put the old plugin back as it was (or take the half-installed copy away). Its keys and state come back only
        // if that worked; otherwise the code on disk is unknown, so the plugin stays off without the keys.
        let ok = true;
        const undo = q => q.catch(() => { ok = false; });
        if (!wrote) { /* the save failed: no file was touched */ } else if (!isUser) await undo(api.user.remove('plugins', id));
        else {
          if (oldCode != null) await undo(api.user.write('plugins', `${id}/${old.entry}`, oldCode));
          if (oldCode == null || manifest.entry !== old.entry) await undo(api.user.remove('plugins', `${id}/${manifest.entry}`));
          if (oldJson != null) await undo(api.user.write('plugins', `${id}/plugin.json`, oldJson));
        }
        if (ok) { for (const [k, v] of dropped) cfg[k] = v; st.enabled = wasOn; } else st.enabled = false;
        await persist().catch(() => {});
        failed = x;
      }
      if (!failed) { st.gallery = url; if (asks) st.policy = asks; }
      // Turned on only once the reload has replaced the old record: if the reload fails, the old record (old manifest
      // and settings) must not start the new code, so the plugin stays off as saved.
      try { await loadPlugins(); if (!failed && !added.length) st.enabled = true; } finally { codeGen[id]++; replacing.delete(id); }
      if (failed) throw failed;
      invalidateScans();
      const perms = added.map(x => ({ fs: xt('permFs'), registry: xt('permRegistry'), network: xt('permNetwork', (manifest.hosts || []).join(', ') || '—'), library: xt('permLibrary'), apps: xt('permApps'), emulators: xt('permEmulators') })[x] || x);
      return done((added.length ? xt('newPermsOff', e.name, perms.join(', ')) : xt('installedMsg', e.name)) + await checkSummary(id));
    } else {
      const data = JSON.parse(await api.getText(`${g.base}${e.path}`));
      const err = FILES[kind].check(data) || (data.id !== id ? `the gallery lists "${id}" but the file says "${data.id}"` : '');
      if (err) throw new Error(err);
      await saveFile(kind, data);
    }
    save(); flash(esc(xt('installedMsg', e.name)));
    ok = true;
  } catch (x) {
    flash(esc(xt('galleryError', x?.message || x)), true);
  }
  renderPanel();
  return ok;
}

/* ---------- install links ---------- */
// An lwnchr://install link opens a dialog that shows what it installs, from where and with which access.
// Nothing is installed until the user presses the button.
Ext.takeLink = async () => {
  if (Ext.ui.link?.busy) return;
  const raw = await api.takeLink();
  if (!raw) return;
  const r = LW.parseInstallLink(raw);
  if (!r) return flash(esc(xt('linkBad')), true);
  // Compared by where the files come from, so a branch or pull request of the default gallery counts as third-party.
  const official = !r.gallery || LW.galleryBase(r.gallery) === LW.galleryBase(DEFAULT_GALLERY);
  return openLink({ kind: r.kind, id: r.id, url: official ? DEFAULT_GALLERY : r.gallery, official });
};

// The install dialog, for a link or for a plugin whose data usage policy has to be accepted first.
async function openLink(l) {
  closeLink();
  Ext.ui.link = l;
  renderPanel();
  await loadGallery(l.url, true);
  if (Ext.ui.link !== l) return; // closed, or another link came
  const g = Ext.galleries[l.url];
  l.entry = g[l.kind + 's']?.find(e => e.id === l.id);
  l.error = g.error ? xt('galleryError', g.error) : l.entry ? '' : xt('linkMissing', l.id);
  if (l.entry && l.kind === 'plugin') {
    try { l.manifest = await galleryManifest(g, l.entry); } catch (x) { l.error = xt('galleryError', x?.message || x); }
  }
  l.ready = true;
  if (Ext.ui.link === l) renderPanel();
}

// The same dialog for the policy of an installed plugin: to accept it, or to read it again.
function openPolicy(p) {
  closeLink();
  Ext.ui.link = { review: p, kind: 'plugin', id: p.id, manifest: p.manifest, official: true, ready: true };
  renderPanel();
}
function acceptPolicy() {
  const p = Ext.ui.link.review;
  Object.assign(pluginState(p.id), { policy: policyKey(p.manifest), enabled: true });
  closeLink(); save(); invalidateScans(); renderPanel();
  checkPlugin(p).then(refreshPlugins);
}
// The policy as its author wrote it, with what lwnchr knows about the plugin's access.
function policyHtml(m) {
  const d = m.dataPolicy[S.settings.lang] || m.dataPolicy.en, net = m.permissions.includes('network');
  return `<section class="policy" aria-labelledby="policy-h"><h3 id="policy-h">${esc(xt('policy'))}</h3><p class="note">${esc(xt('policyBy', str(m.author, 100) || m.name))}</p>
    <dl>${POLICY_KEYS.map(k => `<dt>${esc(xt(`policy${k[0].toUpperCase()}${k.slice(1)}`))}</dt><dd>${k === 'collects' ? `<ul>${d[k].slice(0, 30).map(v => `<li>${esc(str(v, 400))}</li>`).join('')}</ul>` : esc(str(d[k], 1500))}</dd>`).join('')}</dl>
    <p class="note">${esc(net ? xt('policyOnline', (m.hosts || []).join(', ') || '—') : xt('policyOffline'))}</p></section>`;
}

// Forgets the open link, and its gallery unless the user has it in the list: a gallery only linked to offers no updates.
function closeLink() {
  const l = Ext.ui.link;
  Ext.ui.link = null;
  if (l?.url && !galleries().includes(l.url)) delete Ext.galleries[l.url];
}

async function installLink() {
  const l = Ext.ui.link;
  l.busy = true;
  renderPanel();
  const ok = await install(l.url, l.kind, l.id, l.manifest && permsLine(l.manifest), l.accept && policyKey(l.manifest));
  l.busy = false;
  if (ok) {
    if (!galleries().includes(l.url)) { galleries().push(l.url); save(); }
    closeLink();
    // Show the new item, unless that would close setup or an editor.
    if (['view', 'settings'].includes(S.mode) && !Ext.ui.edit) { S.mode = 'settings'; S.setSec = l.kind + 's'; render(); }
  }
  renderPanel();
  return Ext.takeLink(); // one that arrived during the install was left waiting
}

Ext.linkHtml = () => {
  const l = Ext.ui.link, m = l.manifest || l.entry, e = l.entry || (l.review && { ...m, kind: 'plugin' }), st = l.entry && entryState(e);
  const can = l.review ? needsPolicy(l.review) : l.ready && !l.error && st.action && !st.why;
  const policy = l.manifest?.dataPolicy && (l.review || can), asks = policy && can;
  const note = (text, warn) => `<p class="note ${warn ? 'ext-warn' : ''}">${esc(text)}</p>`;
  return `<div class="island ask" role="dialog" aria-modal="true" aria-labelledby="ov-title" tabindex="-1">
    <h2 id="ov-title">${esc(xt(l.review ? 'policy' : { plugin: 'linkPlugin', theme: 'linkTheme', lang: 'linkLang' }[l.kind]))}</h2>
    <div class="island-body">
      ${!l.ready ? note(xt('loading')) : ''}
      ${l.error ? note(l.error, true) : ''}
      ${l.ready && e ? `<div class="ext">
        <div class="ext-h">${entryIcon(e)}<b>${esc(str(m.name) || e.name)}</b></div>
        ${m.description ? `<p class="ext-d">${esc(str(m.description, 600))}</p>` : ''}
        ${metaLine(m)}
        ${l.manifest ? permsLine(l.manifest) : ''}
      </div>
      ${l.error || l.review ? '' : !st.action ? note(xt('linkHave', e.name, st.have)) : st.why ? note(st.why, true)
        : note([l.official && xt('linkOfficial'), st.mine && xt('linkReplaces', `${e.name} ${st.have}`), l.kind === 'plugin' && !st.mine && xt('linkOn')].filter(Boolean).join(' '))}` : ''}
      ${l.official ? '' : `<div class="ask-warn" role="alert">${svg('warn')}<div><b>${esc(xt('linkThird'))}</b><p>${esc(xt('linkThirdText', l.url))}</p><p>${esc(xt('linkAdds'))}</p></div></div>`}
      ${can && !l.review && l.kind === 'plugin' && getsHistory(l.id, l.url) ? note(xt('linkHistory', e.name), true) : ''}
      ${policy ? policyHtml(l.manifest) : ''}
    </div>
    ${asks ? `<label class="check ask-accept"><input type="checkbox" id="ext-accept" ${l.accept ? 'checked' : ''} ${l.busy ? 'disabled' : ''}> ${esc(xt('policyAccept'))}</label>` : ''}
    <div class="island-acts"><button class="btn" data-act="ext-link-close" ${l.busy ? 'disabled' : ''}>${esc(xt(can ? 'cancel' : 'close'))}</button>
      ${can ? `<button class="btn ${l.official ? 'primary' : 'danger'}" data-act="ext-link-install" ${l.busy || (asks && !l.accept) ? 'disabled' : ''}>${esc(xt(l.review ? 'acceptBtn' : l.official ? 'install' : 'linkAnyway'))}</button>` : ''}</div>
  </div>`;
};

// Writes a theme or language pack to the user folder and applies it if it is in use.
async function saveFile(kind, data) {
  await api.user.write(FILES[kind].dir, `${data.id}.json`, JSON.stringify(data, null, 2));
  if (kind === 'theme') { await loadThemes(); if ((S.settings.theme || 'dark') === data.id) applyTheme(); }
  else { await loadLangs(); applyLangs(); render(); }
}

// Results from plugins are cached per session; a plugin change means scanning again.
function invalidateScans() {
  S.gen++; S.scan = null; S.emus = null; S.apps.list = null;
  Object.assign(S.store, { owned: null, trending: null, popular: null, wishlist: null, search: null });
  Stats.reset(); Db.reset();
  if (S.main !== 'library') refreshStore();
  if (S.main !== 'apps') { if (Ext.hasApps()) loadApps(); else renderSide(); }
  loadOwnedPlats();
}

/* ---------- editor ---------- */
const NEW_PLUGIN_CODE = `// A library plugin for lwnchr. See the default gallery's README for the full API.
/* global lwnchr */

lwnchr.register({
  // Installed games: [{ name, path, platform?, steamAppId? }]. path is a program, file or URI (steam://, heroic://…).
  async scan(ctx) {
    const dir = ctx.config.folder;
    if (!dir) return [];
    return (await ctx.fs.list(dir)).map(f => ({ name: f.replace(/\\.[^.]+$/, ''), path: ctx.join(dir, f), platform: 'local' }));
  },
});
`;

const uniqueId = (base, list = [...Ext.plugins, ...Ext.themes]) => { let id = base, n = 2; while (list.some(x => x.id === id)) id = `${base}-${n++}`; return id; };

async function openEditor(kind, id, copy) {
  let files;
  if (kind === 'plugin') {
    const p = Ext.plugins.find(x => x.id === id);
    if (p?.manifest) {
      const manifest = copy ? { ...p.manifest, id: uniqueId(`${p.id}-copy`), name: `${p.manifest.name} (copy)` } : p.manifest;
      files = [['plugin.json', JSON.stringify(manifest, null, 2)], [manifest.entry, await pluginCode(p)]];
    } else {
      const manifest = {
        id: uniqueId('my-plugin'), name: 'My plugin', version: '0.1.0', author: '', description: 'Lists the files in a folder as games.', license: 'MIT', repository: '',
        type: 'library', platform: 'local', platforms: ['linux', 'windows', 'macos'], entry: 'main.js', permissions: ['fs'], hosts: [],
        settings: [{ key: 'folder', label: 'Folder to scan', type: 'text', placeholder: '/path/to/games' }], minAppVersion: '1.0.0',
      };
      files = [['plugin.json', JSON.stringify(manifest, null, 2)], ['main.js', NEW_PLUGIN_CODE]];
      copy = true;
    }
  } else if (kind === 'theme') {
    const src = (Ext.themes.find(x => x.id === id) || currentTheme()).theme;
    const theme = copy ? { ...src, id: uniqueId('my-theme'), name: `${src.name || 'Theme'} (copy)`, author: '', repository: '' } : src;
    files = [[`${theme.id}.json`, JSON.stringify(theme, null, 2)]];
  } else {
    // A new language starts as a full copy of English, so every string is there to translate.
    const src = (Ext.langs.find(x => x.id === (id || 'en'))).lang;
    const lang = copy ? { ...src, id: id ? freeLangId(src.id.split('-')[0], 'copy') : freeLangId('xx', 'new'), name: id ? `${src.name} (copy)` : 'New language', version: '1.0.0', author: '', repository: '', description: '' } : src;
    files = [[`${lang.id}.json`, JSON.stringify(lang, null, 2)]];
  }
  Ext.ui.edit = { kind, id: copy ? null : id, files: files.map(([name, text]) => ({ name, text })), error: '' };
  renderPanel();
}

// A language id no pack has yet that LANG_ID accepts: en-copy, en-copy2… (or xx, xx-new, xx-new2… for a new one).
function freeLangId(base, tag) {
  for (let n = 0; ; n++) {
    const id = n === 0 && tag === 'new' ? base : `${base}-${tag}${n > 1 ? n : ''}`;
    if (!Ext.langs.some(x => x.id === id)) return id;
  }
}

async function saveEditor() {
  const ed = Ext.ui.edit;
  try {
    const data = JSON.parse(ed.files[0].text);
    const err = ed.kind === 'plugin' ? manifestError(data) : FILES[ed.kind].check(data);
    if (err) throw new Error(err);
    if (ed.id && data.id !== ed.id) throw new Error(xt('idChanged'));
    const builtin = (ed.kind === 'plugin' ? Ext.plugins : FILES[ed.kind].list()).find(x => x.id === data.id);
    if (!ed.id && builtin) throw new Error(xt('idTaken', data.id));
    if (ed.kind === 'plugin') {
      // The code file follows the manifest's entry name.
      await api.user.write('plugins', `${data.id}/${data.entry}`, ed.files[1].text);
      await api.user.write('plugins', `${data.id}/plugin.json`, JSON.stringify(data, null, 2));
      await loadPlugins();
      invalidateScans();
    } else await saveFile(ed.kind, data);
    Ext.ui.edit = null;
    flash(esc(xt('saved', data.name) + (ed.kind === 'plugin' ? await checkSummary(data.id) : '')));
  } catch (e) {
    ed.error = String(e?.message || e);
  }
  renderPanel();
}

async function removeItem(kind, id) {
  const rec = (kind === 'plugin' ? Ext.plugins : FILES[kind].list()).find(x => x.id === id);
  // Already being removed or replaced: a second removal would not wait for the first one's save.
  if (!rec || rec.source !== 'user' || (kind === 'plugin' && replacing.has(id))) return;
  // Reset to built-in: the built-in may call public what this copy kept secret, and it doesn't come from this copy's
  // gallery. Both changes are saved before the copy is deleted, so a restart can't load the built-in with them undone.
  // What the plugin recorded goes first too: once its card is gone, nothing could delete it.
  const st = kind === 'plugin' && S.settings.plugins?.[id];
  // Nothing of it runs while it goes: a run that finished late would save its history again.
  if (kind === 'plugin') { replacing.add(id); codeGen[id] = (codeGen[id] || 0) + 1; stopRuns(); }
  if (st && (rec.overrides || st.data)) {
    const before = JSON.parse(JSON.stringify(st));
    if (rec.overrides) {
      if (st.config) for (const k of secretOf(rec.manifest, st.config)) delete st.config[k];
      delete st.gallery;
    }
    forgetData(id);
    try { await persist(); } catch (e) { S.settings.plugins[id] = before; replacing.delete(id); return flash(esc(t('saveFail', e?.message || e)), true); }
  }
  try {
    await api.user.remove(kind === 'plugin' ? 'plugins' : FILES[kind].dir, kind === 'plugin' ? id : `${id}.json`);
    if (kind === 'plugin') { forgetData(id); await loadPlugins(); }
  } finally { if (kind === 'plugin') replacing.delete(id); }
  if (kind === 'plugin') invalidateScans();
  else if (kind === 'theme') { await loadThemes(); if (!Ext.themes.some(x => x.id === S.settings.theme)) S.settings.theme = 'dark'; applyTheme(); }
  else { await loadLangs(); applyLangs(); render(); }
  save(); flash(esc(xt('removed', rec.manifest?.name || rec[kind]?.name || id))); renderPanel();
}

// Deletes what a plugin recorded and takes back the acceptance of its policy.
function forgetData(id) {
  for (const k of ['data', 'gathered', 'seen', 'policy']) delete pluginState(id)[k];
}

/* ---------- page ---------- */
const metaLine = (m, extra = '') => `<div class="ext-meta">${[
  m.version && `v${esc(m.version)}`, m.author && esc(xt('by', m.author)), m.license && esc(m.license),
  httpsOnly(m.repository) && `<a href="${esc(m.repository)}">${esc(xt('repository'))}</a>`, extra,
].filter(Boolean).join(' · ')}</div>`;
const permsLine = m => {
  const p = m.permissions || [];
  const parts = [m.type === 'apps' && xt('permApps'), m.type === 'emulators' && xt('permEmulators'), p.includes('fs') && xt('permFs'), p.includes('registry') && xt('permRegistry'), p.includes('network') && xt('permNetwork', (m.hosts || []).join(', ') || '—'), p.includes('library') && xt('permLibrary')].filter(Boolean);
  return `<div class="ext-perms">${svg('legal')}${esc(parts.length ? parts.join(' · ') : xt('noPerms'))}</div>`;
};
// The gallery an item updates from: for a plugin, the one it was installed from while that gallery still lists it.
// Built-ins update only from the default gallery: another one that lists the same id can be installed from the Gallery or a link.
const updateSource = (kind, id) => {
  const mine = (kind === 'plugin' ? Ext.plugins : FILES[kind].list()).find(x => x.id === id);
  const from = mine?.source === 'builtin' ? [DEFAULT_GALLERY] : [kind === 'plugin' && pluginState(id).gallery, ...galleries()];
  return from.find(u => u && Ext.galleries[u]?.[kind + 's']?.some(x => x.id === id));
};
const galleryVersion = (kind, id) => { const u = updateSource(kind, id); return u && Ext.galleries[u][kind + 's'].find(e => e.id === id); };
// The gallery entry with a newer version of a plugin that can run here, if any.
const pluginUpdate = p => { const e = p.manifest && galleryVersion('plugin', p.id); return e && LW.isNewer(e.version, p.manifest.version) && !entryState(e).why ? e : null; };
// Plugins with an update, for the notice in the sidebar.
Ext.updates = () => Ext.plugins.filter(pluginUpdate);
// Reads the galleries again, to see which plugins have updates.
Ext.checkUpdates = () => Promise.all(galleries().map(u => loadGallery(u, true)));

function configForm(p) {
  const cfg = pluginConfig(p);
  return `<div class="ext-config">${(p.manifest.settings || []).map((f, i) => {
    const key = str(f.key, 60), id = `ext-cfg-${i}`, v = cfg[key];
    const field = f.type === 'bool' ? `<input type="checkbox" class="switch" id="${id}" data-ext-cfg="${esc(key)}" ${v ? 'checked' : ''}>`
      : f.type === 'select' ? `<select class="input" id="${id}" data-ext-cfg="${esc(key)}">${(f.options || []).map(o => `<option ${String(o) === String(v) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : f.type === 'range' ? `<div class="field"><input type="range" id="${id}" data-ext-cfg="${esc(key)}" min="${+f.min}" max="${+f.max}" step="${+f.step || 1}" value="${+v}"><output for="${id}">${+v}</output>${esc(str(f.unit, 10))}</div>`
      : f.multiline ? `<textarea class="input mono" rows="3" id="${id}" data-ext-cfg="${esc(key)}" placeholder="${esc(str(f.placeholder))}">${esc(v)}</textarea>`
      : `<input class="input" type="${f.secret ? 'password' : 'text'}" id="${id}" data-ext-cfg="${esc(key)}" value="${esc(v)}" placeholder="${esc(str(f.placeholder))}" autocomplete="off">`;
    return setOpt(str(f.label) || key, field, id);
  }).join('')}</div>${['library', 'achievements'].includes(p.manifest.type) ? `<p class="note">${esc(xt('reloadNote'))}</p>` : ''}`;
}

// A plugin's own section of settings, open in its card.
const cardSettings = p => `<section class="ext-own" aria-label="${esc(xt('optionsOf', p.manifest?.name || p.id))}">${p.manifest?.settings?.length ? configForm(p) : `<p class="note">${esc(xt('noOptions'))}</p>`}</section>`;
const TYPE_ICON = { offers: 'gift', pages: 'list', achievements: 'trophy', emulators: 'gamepad', stats: 'stats', database: 'database' };
function pluginCard(p) {
  const m = p.manifest || { name: p.name || p.id };
  const on = pluginEnabled(p), blocked = pluginBlocked(p), open = Ext.ui.open === p.id;
  const tag = p.source === 'builtin' ? xt('builtin') : p.overrides ? xt('overrides') : xt('userItem');
  const newer = pluginUpdate(p);
  return `<div class="ext ${on && !blocked ? '' : 'off'}" data-ext-id="${esc(p.id)}">
    <div class="ext-h">${platIcon(m.platform) || svg(TYPE_ICON[m.type] || 'plugins')}<b>${esc(m.name)}</b><span class="tag">${esc(tag)}</span>${p.error ? `<span class="tag bad">${esc(xt('unsupported'))}</span>` : ''}${m.type !== 'library' && TYPES.includes(m.type) ? `<span class="tag">${esc(xt(m.type + 'Tag'))}</span>` : ''}
      <input type="checkbox" class="switch" data-ext-toggle="${esc(p.id)}" ${on ? 'checked' : ''} aria-label="${esc(m.name)}"></div>
    ${m.description ? `<p class="ext-d">${esc(m.description)}</p>` : ''}
    ${metaLine(m)}
    ${p.manifest ? permsLine(m) : ''}
    ${blocked ? `<p class="note ext-warn">${esc(blocked)}</p>` : ''}
    ${Ext.ui.offer?.id === p.id ? offerHtml(Ext.ui.offer) : ''}
    ${Ext.ui.wipe?.id === p.id ? `<div class="note ext-warn ext-offer"><span>${esc(xt('dataDeleteAsk'))}</span>
      <div class="ext-actions"><button class="btn danger sm" data-act="ext-wipe-yes">${esc(xt(Ext.ui.wipe.remove ? 'dataDeleteRemove' : 'dataDeleteOff'))}</button>
      <button class="btn sm" data-act="ext-wipe-no">${esc(xt('cancel'))}</button></div></div>` : ''}
    ${p.manifest ? issuesHtml(p) : ''}
    <div class="ext-actions">
      ${newer ? `<button class="btn primary" data-act="ext-update" data-kind="plugin" data-id="${esc(p.id)}">${svg('fetch')}${esc(xt('update', newer.version))}</button>` : ''}
      <button class="btn" data-act="ext-config" data-id="${esc(p.id)}" aria-expanded="${open}">${svg('settings')}${esc(xt('configure'))}</button>
      ${p.manifest?.dataPolicy ? `<button class="btn ${needsPolicy(p) ? 'primary' : ''}" data-act="ext-policy" data-id="${esc(p.id)}">${svg('legal')}${esc(xt(needsPolicy(p) ? 'policyReview' : 'policy'))}</button>` : ''}
      ${pluginState(p.id).data ? `<button class="btn" data-act="ext-wipe" data-id="${esc(p.id)}">${svg('deleting')}${esc(xt('dataDelete'))}</button>` : ''}
      ${p.manifest ? `<button class="btn" data-act="ext-check" data-id="${esc(p.id)}">${svg('refresh')}${esc(xt('check'))}</button>` : ''}
      ${p.manifest ? `<button class="btn" data-act="ext-edit" data-kind="plugin" data-id="${esc(p.id)}">${svg('edit')}${esc(xt('edit'))}</button>
        <button class="btn" data-act="ext-dup" data-kind="plugin" data-id="${esc(p.id)}">${svg('copy')}${esc(xt('duplicate'))}</button>` : ''}
      ${p.source === 'user' ? `<button class="btn" data-act="ext-remove" data-kind="plugin" data-id="${esc(p.id)}">${svg('deleting')}${esc(p.overrides ? xt('reset') : xt('remove'))}</button>` : ''}
    </div>
    ${open ? cardSettings(p) : ''}
  </div>`;
}

// Compact plugin rows for the setup page: a switch, what it does, its access and Configure.
Ext.setupList = type => Ext.plugins.filter(p => p.manifest?.type === type).map(p => {
  const m = p.manifest, on = pluginEnabled(p), blocked = pluginBlocked(p), open = Ext.ui.open === p.id;
  return `<div class="ext ${on && !blocked ? '' : 'off'}" data-ext-id="${esc(p.id)}">
    <div class="ext-h">${platIcon(m.platform) || svg('plugins')}<b>${esc(m.name)}</b>
      <input type="checkbox" class="switch" data-ext-toggle="${esc(p.id)}" ${on ? 'checked' : ''} aria-label="${esc(m.name)}"></div>
    ${m.description ? `<p class="ext-d">${esc(m.description)}</p>` : ''}
    ${permsLine(m)}
    ${blocked ? `<p class="note ext-warn">${esc(blocked)}</p>` : ''}
    ${Ext.ui.offer?.id === p.id ? offerHtml(Ext.ui.offer) : ''}
    ${m.settings?.length ? `<div class="ext-actions"><button class="btn" data-act="ext-config" data-id="${esc(p.id)}" aria-expanded="${open}">${svg('settings')}${esc(xt('configure'))}</button></div>${open ? configForm(p) : ''}` : ''}
  </div>`;
}).join('');

// The main window in miniature, in a theme's own colors, corners and layout. Colors the theme leaves out are Dark's.
function themeShot(th) {
  const dark = Ext.themes.find(x => x.id === 'dark')?.theme.colors;
  const st = LW.themeStyle({ ...th, colors: { ...dark, ...th.colors } }), size = v => v.replace(/var\(--(side|panel)-(w|h)\)/g, (_, a) => a === 'side' ? '24%' : '34%');
  const css = [...Object.entries(st.vars).filter(([k]) => !k.startsWith('--font')), ['grid-template-areas', st.grid.areas], ['grid-template-columns', size(st.grid.columns)], ['grid-template-rows', size(st.grid.rows)]];
  if (st.wallpaper) css.push(['background-image', st.wallpaper.image], ['background-size', 'cover'], ['--shot-glass', st.wallpaper.vars['--glass']]);
  return `<span class="shot" aria-hidden="true" style="${esc(css.map(([k, v]) => `${k}:${v}`).join(';'))}">
    <span class="shot-side"${st.attrs.sidebar === 'hidden' ? ' hidden' : ''}><i></i><i class="on"></i><i></i></span><span class="shot-nav"${st.attrs.sidebar === 'hidden' ? '' : ' hidden'}><i class="on"></i><i></i><i></i></span><span class="shot-list"><i></i><i class="on"></i><i></i></span><span class="shot-panel"><i></i><i></i><b></b></span></span>`;
}
// Theme choices for setup.
Ext.themePicks = () => `<div class="theme-picks">${Ext.themes.map(x => `<button class="theme-pick ${currentTheme().id === x.id ? 'on' : ''}" data-act="ext-use" data-id="${esc(x.id)}" aria-pressed="${currentTheme().id === x.id}">${themeShot(x.theme)}<span>${esc(x.theme.name)}</span></button>`).join('')}</div>`;

function themeCard(x) {
  const th = x.theme, active = currentTheme().id === x.id;
  const tag = x.source === 'builtin' ? xt('builtin') : x.overrides ? xt('overrides') : xt('userItem');
  const newer = galleryVersion('theme', x.id);
  return `<div class="ext ${active ? 'active' : ''}">
    ${themeShot(th)}
    <div class="ext-h"><b>${esc(th.name)}</b><span class="tag">${esc(tag)}</span>
      ${active ? `<span class="tag on">${esc(xt('inUse'))}</span>` : `<button class="btn sm" data-act="ext-use" data-id="${esc(x.id)}">${esc(xt('use'))}</button>`}</div>
    ${th.description ? `<p class="ext-d">${esc(th.description)}</p>` : ''}
    ${metaLine(th)}
    <div class="ext-actions">
      <button class="btn" data-act="ext-edit" data-kind="theme" data-id="${esc(x.id)}">${svg('edit')}${esc(xt('edit'))}</button>
      <button class="btn" data-act="ext-dup" data-kind="theme" data-id="${esc(x.id)}">${svg('copy')}${esc(xt('duplicate'))}</button>
      ${newer && LW.isNewer(newer.version, th.version) ? `<button class="btn primary" data-act="ext-update" data-kind="theme" data-id="${esc(x.id)}">${esc(xt('update', newer.version))}</button>` : ''}
      ${x.source === 'user' ? `<button class="btn" data-act="ext-remove" data-kind="theme" data-id="${esc(x.id)}">${svg('deleting')}${esc(x.overrides ? xt('reset') : xt('remove'))}</button>` : ''}
    </div>
  </div>`;
}

function langCard(x) {
  const l = x.lang, active = S.settings.lang === x.id;
  const tag = x.source === 'builtin' ? xt('builtin') : x.overrides ? xt('overrides') : xt('userItem');
  const newer = galleryVersion('lang', x.id);
  return `<div class="ext ${active ? 'active' : ''}">
    <div class="ext-h">${svg('globe')}<b>${esc(l.name)}</b><span class="tag">${esc(x.id)}</span><span class="tag">${esc(tag)}</span>
      ${active ? `<span class="tag on">${esc(xt('inUse'))}</span>` : `<button class="btn sm" data-act="ext-use" data-kind="lang" data-id="${esc(x.id)}">${esc(xt('use'))}</button>`}</div>
    ${l.description ? `<p class="ext-d">${esc(l.description)}</p>` : ''}
    ${metaLine(l, esc(xt('coverage', coverage(x))))}
    <div class="ext-actions">
      <button class="btn" data-act="ext-edit" data-kind="lang" data-id="${esc(x.id)}">${svg('edit')}${esc(xt('edit'))}</button>
      <button class="btn" data-act="ext-dup" data-kind="lang" data-id="${esc(x.id)}">${svg('copy')}${esc(xt('duplicate'))}</button>
      ${newer && LW.isNewer(newer.version, l.version) ? `<button class="btn primary" data-act="ext-update" data-kind="lang" data-id="${esc(x.id)}">${esc(xt('update', newer.version))}</button>` : ''}
      ${x.source === 'user' ? `<button class="btn" data-act="ext-remove" data-kind="lang" data-id="${esc(x.id)}">${svg('deleting')}${esc(x.overrides ? xt('reset') : xt('remove'))}</button>` : ''}
    </div>
  </div>`;
}

const entryIcon = e => e.kind === 'plugin' ? platIcon(e.platform) || svg(TYPE_ICON[e.type] || 'plugins') : svg(e.kind === 'lang' ? 'globe' : 'palette');
// How a gallery entry compares with what is here. action: 'install', 'update' or '' (nothing newer); why: what keeps a
// plugin from running on this lwnchr or system.
function entryState(e) {
  const mine = (e.kind === 'plugin' ? Ext.plugins : FILES[e.kind].list()).find(x => x.id === e.id);
  const have = mine?.manifest?.version || mine?.[e.kind]?.version;
  const why = e.kind === 'plugin' && (e.minAppVersion && LW.isNewer(e.minAppVersion, S.info.version) ? xt('needsApp', e.minAppVersion)
    : Array.isArray(e.platforms) && !e.platforms.includes(S.info.platform) ? xt('notOnSystem') : '');
  // A built-in at the same version needs no install; a newer gallery copy installs over it.
  return { mine, have, why, action: !mine ? 'install' : LW.isNewer(e.version, have) ? 'update' : '' };
}

// The added repositories: name, address, what each one lists, and Remove for all but the default one.
const reposHtml = () => `<ul class="repos">${galleries().map(url => {
  const g = Ext.galleries[url];
  const has = !g || g.loading ? xt('loading') : g.error ? xt('galleryError', g.error) : xt('repoCounts', g.plugins.length, g.themes.length, g.langs.length);
  return `<li>${svg('github')}<div><b>${esc(g?.name || url)}</b><a href="${esc(url)}">${esc(url.replace(/^https:\/\//, ''))}</a><span class="note ${g?.error ? 'ext-warn' : ''}">${esc(has)}</span></div>
    ${url === DEFAULT_GALLERY ? `<span class="tag">${esc(xt('builtin'))}</span>` : `<button class="icon-btn" data-act="ext-gal-remove" data-url="${esc(url)}" title="${esc(xt('remove'))}" aria-label="${esc(`${xt('remove')}: ${g?.name || url}`)}">${svg('deleting')}</button>`}</li>`;
}).join('')}</ul>`;

// One gallery's plugins, themes or languages (Ext.ui.gal).
function galleryHtml(url) {
  const g = Ext.galleries[url];
  const head = `<div class="gal-h">${svg('github')}<a href="${esc(url)}">${esc(g?.name || url)}</a></div>`;
  if (!g || g.loading) return `<div class="gal">${head}<p class="note">${esc(xt('loading'))}</p></div>`;
  if (g.error) return `<div class="gal">${head}<p class="note ext-warn">${esc(xt('galleryError', g.error))}</p></div>`;
  const items = g[Ext.ui.gal];
  const row = e => {
    const { mine, why, action } = entryState(e);
    const needs = (Array.isArray(e.requires) ? e.requires : []).filter(r => !Ext.plugins.some(p => p.manifest && p.id === String(r).split(/\s*>=/)[0]));
    // A plugin this lwnchr or system can't run isn't offered; its requirements are listed.
    const btn = why && action ? `<span class="tag bad">${esc(why)}</span>`
      : action ? `<button class="btn primary sm" data-act="ext-install" data-url="${esc(url)}" data-kind="${e.kind}" data-id="${esc(e.id)}">${esc(xt(action, e.version))}</button>`
      : `<span class="tag">${esc(xt(mine.source === 'builtin' ? 'builtin' : 'installed'))}</span>`;
    return `<div class="ext">
      <div class="ext-h">${entryIcon(e)}<b>${esc(e.name)}</b>${btn}</div>
      ${e.description ? `<p class="ext-d">${esc(str(e.description, 600))}</p>` : ''}
      ${metaLine(e)}
      ${e.kind === 'plugin' && Array.isArray(e.permissions) ? permsLine(e) : ''}
      ${needs.length ? `<p class="note">${esc(xt('galRequires', needs.join(', ')))}</p>` : ''}
    </div>`;
  };
  return `<div class="gal">${head}${g.description ? `<p class="note">${esc(g.description)}</p>` : ''}${items.length ? `<div class="gal-grid">${items.map(row).join('')}</div>` : `<p class="note">${esc(xt('galleryEmpty'))}</p>`}</div>`;
}

function editorHtml(ed) {
  const name = ed.id ? (ed.kind === 'plugin' ? Ext.plugins.find(p => p.id === ed.id)?.manifest?.name : FILES[ed.kind].list().find(x => x.id === ed.id)?.[ed.kind]?.name) || ed.id
    : xt({ plugin: 'newPlugin', theme: 'newTheme', lang: 'newLang' }[ed.kind]);
  return setPage(ed.id ? xt('editTitle', name) : name, `${ed.files.map((f, i) => setting(f.name,
      `<textarea class="input mono code" id="ext-f${i}" data-ext-file="${i}" spellcheck="false" autocomplete="off">${esc(f.text)}</textarea>`, { id: `ext-f${i}` })).join('')}
    ${ed.error ? `<p class="note ext-warn">${esc(ed.error)}</p>` : ''}
    <div class="actions"><button class="btn" data-act="ext-edit-cancel">${esc(xt('cancel'))}</button><button class="btn primary" data-act="ext-edit-save">${esc(xt('save'))}</button></div>`);
}

// "New plugin", "New theme" or "New language", shown beside that list's title.
Ext.newButton = tab => {
  const n = { plugins: ['plugin', 'newPlugin'], themes: ['theme', 'newTheme'], langs: ['lang', 'newLang'] }[tab];
  return n ? `<button class="btn" data-act="ext-new" data-kind="${n[0]}">${svg('new')}${esc(xt(n[1]))}</button>` : '';
};
// One plugins, themes, languages or gallery section of the Settings page (or the editor, while it is open).
Ext.section = tab => {
  if (Ext.ui.edit) return editorHtml(Ext.ui.edit);
  if (tab === 'gallery' || (tab === 'plugins' && updateChannel() !== 'off')) galleries().forEach(u => loadGallery(u));
  const repos = Ext.ui.repos;
  if (tab === 'plugins') setTimeout(checkAll);
  const disclaimer = `<p class="note warn disclaimer">${svg('warn')}<span>${esc(xt('disclaimer'))}</span></p>`;
  return tab === 'plugins' ? `<p class="set-intro">${esc(xt('sandboxNote'))}</p>${disclaimer}${[...Ext.plugins].sort((a, b) => !!pluginUpdate(b) - !!pluginUpdate(a)).map(pluginCard).join('')}`
    : tab === 'themes' ? setting(xt('themes'), `<p class="note">${esc(xt('themeNote'))}</p><div class="theme-grid">${Ext.themes.map(themeCard).join('')}</div>`, { acts: Ext.newButton('themes') })
    : tab === 'langs' ? `<p class="set-intro">${esc(xt('langNote'))}</p>${languages().map(l => langCard(Ext.langs.find(x => x.id === l.id))).join('')}`
    : tab === 'data' ? dataHtml()
    : disclaimer + setting(xt('galleries'), `${reposHtml()}
      <div class="field"><textarea class="input ${repos.bad ? 'bad' : ''}" id="ext-gal-url" rows="2" placeholder="${esc(xt('galleryPh'))}" spellcheck="false" aria-describedby="ext-gal-note">${esc(repos.text)}</textarea>
        <button class="btn" data-act="ext-gal-add">${svg('new')}${esc(xt('addGallery'))}</button></div>
      <p class="note ${repos.bad ? 'ext-warn' : ''}" id="ext-gal-note" aria-live="polite">${repos.bad ? esc(xt('badGallery')) : `${esc(xt('galleryNote'))} <a href="${GALLERY_SITE}">${esc(xt('browseSite'))}</a>`}</p>`, { id: 'ext-gal-url' })
      + `<div class="chips gal-tabs">${['plugins', 'themes', 'langs'].map(k => chipBtn('ext-gal-tab', k, Ext.ui.gal, xt(k))).join('')}</div>
      ${galleries().map(galleryHtml).join('')}`;
};

// "Turn off X?" after turning on a plugin that conflicts with plugins that are on.
function offerHtml(o) {
  const names = o.others.map(id => Ext.plugins.find(p => p.id === id)?.manifest?.name || id).join(', ');
  return `<div class="note ext-warn ext-offer"><span>${esc(xt('offerNote', names))}</span>
    <div class="ext-actions"><button class="btn primary sm" data-act="ext-offer-off">${esc(xt('offerOff', names))}</button>
    <button class="btn sm" data-act="ext-offer-keep">${esc(xt('offerKeep'))}</button></div></div>`;
}

/* ---------- export and import ---------- */
// Saved settings of a plugin that may be secret: those its manifest marks secret, and any it doesn't declare (left
// by a removed override or an older version). Without a manifest, all of them.
const secretOf = (manifest, config) => Object.keys(config || {}).filter(k => { const fs = (manifest?.settings || []).filter(x => x?.key === k); return !fs.length || fs.some(f => f.secret); });
// Secret plugin settings by plugin: { id: [keys] }.
const secretKeys = () => Object.fromEntries(Object.entries(S.settings.plugins || {}).filter(([, st]) => st?.config)
  .map(([id, st]) => [id, secretOf(Ext.plugins.find(p => p.id === id)?.manifest, st.config)]));

// The user's own plugins, themes and language packs: { plugins|themes|langs: { relative path: text } }.
async function userFiles() {
  const files = {};
  for (const kind of ['plugins', 'themes', 'langs']) {
    for (const name of await api.user.list(kind)) {
      const paths = kind === 'plugins' ? (await api.user.list(kind, name)).map(f => `${name}/${f}`) : [name];
      for (const path of paths) {
        const text = path.endsWith('.tmp') ? null : await api.user.read(kind, path).catch(() => null); // binary or unreadable: not exported
        if (text != null) (files[kind] ||= {})[path] = text;
      }
    }
  }
  return files;
}

async function exportData() {
  const path = await api.saveFile(`lwnchr-${new Date().toISOString().slice(0, 10)}.json`);
  if (!path) return;
  try {
    const b = LW.makeBackup({ games: S.games, settings: S.settings, files: await userFiles(), app: S.info.version, secretKeys: secretKeys(), secrets: !!Ext.ui.secrets });
    await api.writeJson(path, JSON.stringify(b, null, 2));
    flash(esc(xt('exported', path)));
  } catch (e) {
    flash(esc(xt('exportFailed', e?.message || e)), true);
  }
}

async function pickImport() {
  const path = await api.pick('json');
  if (!path) return;
  const r = LW.readBackup(await api.fs.read(path) || '');
  Ext.ui.import = r.error ? { error: xt({ notJson: 'importNotJson', notBackup: 'importNotBackup', newer: 'importNewer' }[r.error]) } : { backup: r.backup };
  renderPanel();
}

// Applies the picked backup, then reloads so plugins, themes and the language start from the imported state.
async function applyImport(mode) {
  const b = Ext.ui.import?.backup;
  if (!b) return;
  // What a failed import puts back: the library as it was, and each file as it was (or gone, if it is new).
  const before = { games: S.games, settings: S.settings }, undo = [];
  try {
    if (mode === 'replace') {
      const sep = S.info.platform === 'windows' ? '\\' : '/';
      await api.writeJson(`${S.info.data_dir}${sep}library-before-import.json`, JSON.stringify({ games: S.games, settings: S.settings }, null, 2));
    }
    // Plugins the backup overwrites don't get this computer's keys: their code comes from the file.
    const keys = secretKeys();
    for (const id of LW.backupIds(b.files, 'plugins')) delete keys[id];
    const have = {};
    for (const kind of ['plugins', 'themes', 'langs']) have[kind] = new Set(await api.user.list(kind));
    // Merge installs a plugin only where none is installed. Settings left behind by a removed plugin of that id
    // (its keys too) belong to other code, so the backup's settings for it are used instead.
    const settingsHere = { ...S.settings, plugins: { ...S.settings.plugins } };
    if (mode === 'merge') for (const id of LW.backupIds(b.files, 'plugins')) if (!have.plugins.has(id)) delete settingsHere.plugins[id];
    // A plugin whose code here is the user's own copy, and whose files this import doesn't write, keeps its own
    // settings: the backup's for that id were made for other code (usually the built-in one).
    const imported = LW.backupIds(b.files, 'plugins').filter(id => mode === 'replace' || !have.plugins.has(id));
    const from = { ...b, settings: JSON.parse(JSON.stringify(b.settings || {})) };
    for (const p of Ext.plugins) {
      const st = p.source === 'user' && !imported.includes(p.id) && from.settings.plugins?.[p.id];
      if (!st) continue;
      const mine = S.settings.plugins?.[p.id]?.config;
      if (mine) st.config = JSON.parse(JSON.stringify(mine)); else delete st.config;
    }
    // Whoever imports accepts the plugins' data usage policies themselves.
    for (const st of Object.values(from.settings.plugins || {})) delete st?.policy;
    // Where a plugin came from goes with its files: without them, this computer's record stays, so a later Update
    // can't treat another gallery's code as the source of the keys saved here.
    for (const [id, st] of Object.entries(from.settings.plugins || {})) {
      if (imported.includes(id) || !st || typeof st !== 'object') continue;
      const here = S.settings.plugins?.[id]?.gallery;
      if (here) st.gallery = here; else delete st.gallery;
    }
    // Settings first, so a plugin the backup turns off is off before its files exist.
    const r = LW.applyBackup({ games: S.games, settings: settingsHere }, from, mode, keys);
    // Until their files are written, plugins whose code comes from the backup are off: a restart in between can't
    // hand the backup's settings (keys too) to the code that was here.
    const staged = { ...r.settings, plugins: { ...r.settings.plugins } };
    for (const id of LW.backupIds(b.files, 'plugins')) if (mode === 'replace' || !have.plugins.has(id)) staged.plugins[id] = { ...staged.plugins[id], enabled: false };
    S.games = r.games;
    S.settings = staged;
    await persist();
    for (const kind of ['plugins', 'themes', 'langs']) {
      // plugin.json goes last, so a plugin cut short has no manifest and doesn't run.
      const files = Object.entries(b.files[kind] || {}).sort(([a], [z]) => a.endsWith('/plugin.json') - z.endsWith('/plugin.json'));
      for (const [path, text] of files) {
        const top = kind === 'plugins' ? path.split('/')[0] : path;
        if (mode === 'merge' && have[kind].has(top)) continue;
        if (!have[kind].has(top)) { if (!undo.some(u => u.kind === kind && u.remove === top)) undo.push({ kind, remove: top }); }
        else { const text = await api.user.read(kind, path); undo.push(text == null ? { kind, remove: path } : { kind, path, text }); }
        await api.user.write(kind, path, text);
      }
    }
    S.settings = r.settings;
    await persist();
    location.reload();
  } catch (e) {
    for (const u of undo.reverse()) {
      try { if (u.remove) await api.user.remove(u.kind, u.remove); else if (u.text != null) await api.user.write(u.kind, u.path, u.text); } catch { /* best effort */ }
    }
    S.games = before.games; S.settings = before.settings;
    await persist().catch(() => {});
    Ext.ui.import = { ...Ext.ui.import, failed: String(e?.message || e) };
    renderPanel();
  }
}

function dataHtml() {
  const imp = Ext.ui.import, b = imp?.backup;
  const count = kind => b ? LW.backupIds(b.files, kind).length : 0;
  const summary = b && xt('importSummary', b.games.length, count('plugins'), count('themes'), count('langs'),
    b.exported ? new Date(b.exported).toLocaleDateString(S.settings.lang, { dateStyle: 'medium' }) : '?', b.app || '?');
  return `<p class="set-intro">${esc(xt('dataNote'))}</p>
    ${setting(xt('exportTitle'), `<label class="check"><input type="checkbox" id="ext-secrets" ${Ext.ui.secrets ? 'checked' : ''}> ${esc(xt('includeSecrets'))}</label>
      ${Ext.ui.secrets ? `<p class="note warn">${svg('warn')}<span>${esc(xt('secretsWarn'))}</span></p>` : ''}
      <div class="field"><button class="btn primary" data-act="ext-export">${svg('external')}${esc(xt('exportBtn'))}</button></div>`)}
    ${setting(xt('importTitle'), `<div class="field"><button class="btn" data-act="ext-import">${svg('folder')}${esc(xt('importBtn'))}</button></div>
      ${imp?.error ? `<p class="note ext-warn">${esc(imp.error)}</p>` : ''}
      ${b ? `<div class="import-box">
        <p>${esc(summary)}</p>
        ${b.secrets ? '' : `<p class="note">${esc(xt('importNoSecrets'))}</p>`}
        <p class="note">${esc(xt('importMergeNote'))}</p>
        <p class="note">${esc(xt('importReplaceNote'))}</p>
        ${imp.failed ? `<p class="note ext-warn">${esc(xt('importFailed', imp.failed))}</p>` : ''}
        <div class="ext-actions"><button class="btn" data-act="ext-import-cancel">${esc(xt('cancel'))}</button>
          <button class="btn" data-act="ext-import-apply" data-mode="merge">${esc(xt('importMerge'))}</button>
          <button class="btn primary" data-act="ext-import-apply" data-mode="replace">${esc(xt('importReplace'))}</button></div>
      </div>` : ''}`)}`;
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act^="ext-"]');
  if (!b) return;
  const { act, id, kind, url } = b.dataset;
  switch (act) {
    case 'ext-offer-off': for (const o of Ext.ui.offer?.others || []) pluginState(o).enabled = false; Ext.ui.offer = null; stopRuns(); invalidateScans(); save(); return renderPanel();
    case 'ext-offer-keep': Ext.ui.offer = null; return renderPanel();
    case 'ext-export': return exportData();
    case 'ext-import': return pickImport();
    case 'ext-import-cancel': Ext.ui.import = null; return renderPanel();
    case 'ext-import-apply': return applyImport(b.dataset.mode);
    case 'ext-config': Ext.ui.open = Ext.ui.open === id ? null : id; return renderPanel();
    // From the page a plugin fills: its card in Settings, with its settings open.
    case 'ext-settings':
      Object.assign(S, { mode: 'settings', setSec: 'plugins', draft: null });
      Object.assign(Ext.ui, { edit: null, open: id });
      render();
      return settingsCard()?.scrollIntoView({ block: 'center' });
    case 'ext-edit': return openEditor(kind, id, false);
    case 'ext-dup': return openEditor(kind, id, true);
    case 'ext-new': return openEditor(kind, null, true);
    case 'ext-edit-cancel': Ext.ui.edit = null; return renderPanel();
    case 'ext-edit-save': return saveEditor();
    case 'ext-check': delete Ext.runtime[id]; await checkPlugin(Ext.plugins.find(p => p.id === id)); return refreshPlugins();
    case 'ext-policy': return openPolicy(Ext.plugins.find(p => p.id === id));
    case 'ext-wipe': Ext.ui.wipe = { id }; return renderPanel();
    case 'ext-wipe-no': Ext.ui.wipe = null; return renderPanel();
    case 'ext-wipe-yes': {
      const w = Ext.ui.wipe;
      Ext.ui.wipe = null;
      if (w.remove) return removeItem('plugin', w.id);
      pluginState(w.id).enabled = false;
      forgetData(w.id);
      stopRuns(); invalidateScans(); renderPanel();
      // Said only once it is on disk: until then a restart would bring the data back.
      try { await persist(); } catch (x) { return flash(esc(t('saveFail', x?.message || x)), true); }
      return flash(esc(xt('dataDeleted', Ext.plugins.find(p => p.id === w.id)?.manifest?.name || w.id)));
    }
    case 'ext-remove':
      if (kind === 'plugin' && pluginState(id).data) { Ext.ui.wipe = { id, remove: true }; return renderPanel(); }
      return removeItem(kind, id);
    case 'ext-wp-pick': { const p = await api.pick('image'); if (p) { setWallpaper({ image: p }); renderPanel(); } return; }
    case 'ext-use': return kind === 'lang' ? setLang(id) : setTheme(id);
    case 'ext-install': return install(url, kind, id);
    case 'ext-link-close': closeLink(); return renderPanel();
    case 'ext-link-install': return Ext.ui.link.review ? acceptPolicy() : installLink();
    case 'ext-gal-tab': Ext.ui.gal = b.dataset.v; return renderPanel();
    case 'ext-update': {
      const src = updateSource(kind, id);
      return src && install(src, kind, id);
    }
    case 'ext-gal-add': addRepos(Ext.ui.repos.text); save(); return renderPanel(); // which loads the new ones
    case 'ext-gal-remove': S.settings.galleries = galleries().filter(u => u !== url); delete Ext.galleries[url]; save(); return renderPanel();
  }
});

document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.extFile && Ext.ui.edit) Ext.ui.edit.files[+el.dataset.extFile].text = el.value;
  if (el.id === 'ext-gal-url') { Ext.ui.repos = { text: el.value, bad: false }; el.classList.remove('bad'); }
  if (el.dataset.extCfg) {
    const id = el.closest('[data-ext-id]').dataset.extId, st = pluginState(id);
    (st.config ??= {})[el.dataset.extCfg] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
    if (el.type === 'range') el.nextElementSibling.textContent = el.value;
    // The size of the apps' tiles only changes how they are drawn, so nothing is scanned again.
    if (el.dataset.extCfg === 'tileSize' && Ext.appTiler()?.id === id) Ext.sizeAppTiles(); else invalidateScans();
    saveSoon();
  }
});

document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.extToggle) {
    const p = Ext.plugins.find(x => x.id === el.dataset.extToggle);
    if (replacing.has(p.id)) return renderPanel(); // its files are changing: turning it on now could outlive a half-written update
    pluginState(p.id).enabled = el.checked;
    const others = el.checked && p.manifest ? conflictsWith(p) : [];
    Ext.ui.offer = others.length ? { id: p.id, others: others.map(q => q.id) } : null;
    stopRuns(); invalidateScans(); save(); renderPanel();
    if (el.checked && needsPolicy(p)) openPolicy(p);
  }
  if (el.id === 'ext-accept' && Ext.ui.link) { Ext.ui.link.accept = el.checked; renderPanel(); }
  if (el.id === 'ext-secrets') { Ext.ui.secrets = el.checked; renderPanel(); }
  if (el.id === 's-lang') setLang(el.value);
});

document.addEventListener('keydown', e => {
  // Escape hatch for a theme that makes the window unusable.
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') { e.preventDefault(); setTheme('dark'); }
  // Tab inserts two spaces in the code editor instead of leaving it.
  if (e.key === 'Tab' && e.target.dataset?.extFile && !e.shiftKey) {
    e.preventDefault();
    const el = e.target, at = el.selectionStart;
    el.setRangeText('  ', at, el.selectionEnd, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

Ext.init = async () => {
  await Promise.all([loadPlugins().catch(() => {}), loadThemes().catch(() => {}), loadLangs().catch(e => console.error(e))]);
  // lwnchr no longer has the PlayStation Network plugin, so the sign-in token it kept goes, unless a copy still uses it.
  if (S.settings.plugins?.psn && Ext.plugins.length && !Ext.plugins.some(p => p.id === 'psn')) { delete S.settings.plugins.psn; save(); }
  if (BASE) applyLangs();
  applyTheme();
  api.onLink(Ext.takeLink);
};
