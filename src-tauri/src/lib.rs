//! Privileged side of lwnchr. The webview does the app logic (src/*.js); this file only does
//! what a webview cannot: keep the library file, start programs, open links, read launcher
//! files and answer two fixed Windows queries.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::Instant;
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_deep_link::DeepLinkExt;

fn data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

/// Writes to a temp file, then renames it, so a crash or a power cut never leaves half a file.
fn write_file(tmp: &Path, file: &Path, text: &str) -> Result<(), String> {
    use std::io::Write;
    fs::File::create(tmp)
        .and_then(|mut f| f.write_all(text.as_bytes()).and_then(|()| f.sync_all()))
        .and_then(|()| fs::rename(tmp, file))
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn store_load(app: AppHandle) -> Result<Option<String>, String> {
    let file = data_dir(&app)?.join("library.json");
    if !file.exists() {
        // One-time move from the Electron builds, which kept it in <config>/lwnchr.
        if let Ok(old) = app.path().config_dir().map(|d| d.join("lwnchr").join("library.json")) {
            if old.exists() {
                let _ = fs::copy(&old, &file);
            }
        }
    }
    read_library(&file)
}

/// The library JSON, or None for a first run. A corrupt file is kept as library.json.bak (or library.<time>.json.bak).
fn read_library(file: &Path) -> Result<Option<String>, String> {
    match fs::read(file).map(String::from_utf8) {
        Ok(Ok(text)) if serde_json::from_str::<serde_json::Value>(&text).is_ok() => Ok(Some(text)),
        Ok(_) => {
            // Never replace an earlier backup: the first corrupt copy may be the only recoverable one.
            let mut bak = file.with_extension("json.bak");
            if bak.exists() {
                let secs = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs());
                bak = file.with_extension(format!("{secs}.json.bak"));
            }
            // An error here must stop the start: the next save would replace the only copy.
            fs::rename(file, bak).map_err(|e| e.to_string())?;
            Ok(None)
        }
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

#[tauri::command]
fn store_save(app: AppHandle, data: String) -> Result<(), String> {
    serde_json::from_str::<serde_json::Value>(&data).map_err(|e| e.to_string())?;
    // One save at a time: they share library.json.tmp.
    static SAVING: std::sync::Mutex<()> = std::sync::Mutex::new(());
    let _one = SAVING.lock().unwrap_or_else(|e| e.into_inner());
    let dir = data_dir(&app)?;
    write_file(&dir.join("library.json.tmp"), &dir.join("library.json"), &data)
}

/// Writes an export to a .json file the user picked in the save dialog (or the pre-import copy of the library).
#[tauri::command]
fn export_write(path: String, text: String) -> Result<(), String> {
    let file = PathBuf::from(&path);
    if !file.is_absolute() || !path.to_ascii_lowercase().ends_with(".json") {
        return Err("Exports are saved as .json files".into());
    }
    serde_json::from_str::<serde_json::Value>(&text).map_err(|e| e.to_string())?;
    write_file(&file.with_extension("json.tmp"), &file, &text)
}

/// Path of a file in the user's plugins, themes, bigthemes or langs folder. Names are plain segments: no `..`, no absolute paths.
fn user_path(app: &AppHandle, kind: &str, rel: &str) -> Result<PathBuf, String> {
    if !matches!(kind, "plugins" | "themes" | "bigthemes" | "langs") {
        return Err("Unknown folder".into());
    }
    let ok = rel.is_empty()
        || rel.split('/').all(|s| {
            !s.is_empty() && s != "." && s != ".." && s.chars().all(|c| c.is_ascii_alphanumeric() || "._-".contains(c))
        });
    if !ok {
        return Err(format!("Invalid file name: {rel}"));
    }
    Ok(data_dir(app)?.join(kind).join(rel))
}

/// Names in the plugins, themes, bigthemes or langs folder (or one of its subfolders).
#[tauri::command(async)]
fn user_list(app: AppHandle, kind: String, path: Option<String>) -> Result<Vec<String>, String> {
    let dir = user_path(&app, &kind, path.as_deref().unwrap_or(""))?;
    Ok(fs::read_dir(dir)
        .map(|r| r.filter_map(|e| e.ok()?.file_name().into_string().ok()).collect())
        .unwrap_or_default())
}

#[tauri::command(async)]
fn user_read(app: AppHandle, kind: String, path: String) -> Result<Option<String>, String> {
    // Only a missing file is None: callers treat None as "nothing to restore" and may delete the path.
    match fs::read_to_string(user_path(&app, &kind, &path)?) {
        Ok(text) => Ok(Some(text)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

/// Writes a plugin, theme or language file (at most 1 MiB), creating its folder.
#[tauri::command]
fn user_write(app: AppHandle, kind: String, path: String, text: String) -> Result<(), String> {
    if path.is_empty() || text.len() > 1 << 20 {
        return Err("File is empty or larger than 1 MiB".into());
    }
    let file = user_path(&app, &kind, &path)?;
    if let Some(dir) = file.parent() {
        fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    }
    write_file(&file.with_extension("tmp"), &file, &text)
}

/// Deletes one plugin folder or theme file.
#[tauri::command]
fn user_remove(app: AppHandle, kind: String, name: String) -> Result<(), String> {
    // A folder or file name, or a file inside a plugin folder (user_path checks each part).
    if name.is_empty() {
        return Err("Invalid name".into());
    }
    let p = user_path(&app, &kind, &name)?;
    if p.is_dir() { fs::remove_dir_all(p) } else { fs::remove_file(p) }.map_err(|e| e.to_string())
}

#[derive(Serialize)]
struct Info {
    platform: &'static str,
    arch: &'static str,
    home: String,
    appdata: String,
    programdata: String,
    data_dir: String,
    library: String,
    webview: String,
}

#[tauri::command]
fn sys_info(app: AppHandle) -> Result<Info, String> {
    let s = |p: Option<PathBuf>| p.map(|p| p.to_string_lossy().into_owned()).unwrap_or_default();
    let data = data_dir(&app)?;
    Ok(Info {
        platform: std::env::consts::OS,
        arch: std::env::consts::ARCH,
        home: s(app.path().home_dir().ok()),
        appdata: s(app.path().config_dir().ok()),
        programdata: std::env::var("ProgramData").unwrap_or_else(|_| "C:\\ProgramData".into()),
        library: s(Some(data.join("library.json"))),
        data_dir: s(Some(data)),
        webview: tauri::webview_version().unwrap_or_default(),
    })
}

// Read-only helpers for the library scanners (Steam manifests, Heroic and Epic JSON). They run off the UI thread, so a slow
// disk or network folder can't freeze the window.

/// A text file. Only regular files: reading a pipe or a device could wait or go on forever.
#[tauri::command(async)]
fn fs_read(path: String) -> Option<String> {
    fs::metadata(&path).ok().filter(|m| m.is_file())?;
    fs::read_to_string(path).ok()
}

/// A binary file (Steam's achievement cache, RPCS3 trophy data), up to 16 MiB.
/// It is sent as raw bytes, which the page gets as an ArrayBuffer, or as null when it can't be read.
#[tauri::command(async)]
fn fs_read_bytes(path: String) -> tauri::ipc::Response {
    // Checked first: reading a pipe could wait forever, and a big file would fill the memory.
    let small = fs::metadata(&path).is_ok_and(|m| m.is_file() && m.len() <= 16 << 20);
    match small.then(|| fs::read(path)) {
        Some(Ok(bytes)) => tauri::ipc::Response::new(bytes),
        _ => tauri::ipc::Response::new("null".to_string()),
    }
}

#[tauri::command(async)]
fn fs_list(path: String) -> Vec<String> {
    fs::read_dir(path)
        .map(|r| r.filter_map(|e| e.ok()?.file_name().into_string().ok()).collect())
        .unwrap_or_default()
}

#[tauri::command(async)]
fn fs_exists(path: String) -> bool {
    Path::new(&path).exists()
}

#[tauri::command(async)]
fn fs_realpath(path: String) -> String {
    fs::canonicalize(&path).map(|p| p.to_string_lossy().into_owned()).unwrap_or(path)
}

fn is_executable(p: &Path) -> bool {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        p.metadata().map(|m| m.is_file() && m.permissions().mode() & 0o111 != 0).unwrap_or(false)
    }
    #[cfg(not(unix))]
    {
        p.is_file()
    }
}

#[tauri::command(async)]
fn which(cmd: String) -> Option<String> {
    let path = std::env::var_os("PATH")?;
    std::env::split_paths(&path)
        .map(|d| d.join(&cmd))
        .find(|f| is_executable(f))
        .map(|f| f.to_string_lossy().into_owned())
}

#[cfg(windows)]
fn hidden(cmd: &mut Command) -> &mut Command {
    use std::os::windows::process::CommandExt;
    cmd.creation_flags(0x0800_0000) // CREATE_NO_WINDOW
}

/// Windows-only queries with fixed programs: `reg query <key> [/v value] [/s]`, the installed packages, or the icons of
/// shortcuts and programs (`icons`, paths in args). Async so PowerShell (several seconds) runs off the UI thread.
#[tauri::command]
async fn win_query(kind: String, args: Vec<String>) -> String {
    #[cfg(windows)]
    {
        // Start menu names resolve the ms-resource: names most packages use. Which packages are games is up to the plugin.
        const PACKAGES_PS: &str = r#"
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$start = @{}
try { Get-StartApps -ErrorAction Stop | Where-Object { $_.AppID -like '*!*' } | ForEach-Object { $start[$_.AppID] = $_.Name } } catch {}
$packages = @(Get-AppxPackage | Where-Object { $_.InstallLocation -and -not $_.IsFramework } | ForEach-Object {
  [pscustomobject]@{ name = $_.Name; pfn = $_.PackageFamilyName; dir = $_.InstallLocation }
})
@{ packages = $packages; start = $start } | ConvertTo-Json -Compress -Depth 3"#;
        // shortcut: only for copies of the Xbox plugin before 1.2.0, which the user may have installed; delete it once those are gone.
        // GDK games ship MicrosoftGame.config; older UWP games with Xbox services ship xboxservices.config.
        // Start menu names resolve the ms-resource: names most UWP manifests use.
        const XBOX_PS: &str = r#"
$start = @{}
try { Get-StartApps -ErrorAction Stop | ForEach-Object { $start[$_.AppID] = $_.Name } } catch {}
Get-AppxPackage | Where-Object { $_.InstallLocation -and -not $_.IsFramework -and ((Test-Path (Join-Path $_.InstallLocation 'MicrosoftGame.config')) -or (Test-Path (Join-Path $_.InstallLocation 'xboxservices.config'))) } | ForEach-Object {
  $m = Get-AppxPackageManifest $_
  $app = @($m.Package.Applications.Application)[0].Id
  $gdk = Join-Path $_.InstallLocation 'MicrosoftGame.config'
  $n = $null
  if (Test-Path $gdk) { $n = ([xml](Get-Content -Raw $gdk)).Game.ShellVisuals.DefaultDisplayName }
  if (-not $n -or $n -like 'ms-resource:*') { $n = $start["$($_.PackageFamilyName)!$app"] }
  if (-not $n -or $n -like 'ms-resource:*') { $n = $m.Package.Properties.DisplayName }
  if (-not $n -or $n -like 'ms-resource:*') { $n = $_.Name }
  [pscustomobject]@{ name = $n; pfn = $_.PackageFamilyName; app = $app }
} | ConvertTo-Json -Compress"#;
        // Paths come on stdin as JSON, never in the script. A shortcut's icon is its target's when the target is a file.
        const ICONS_PS: &str = r#"
[Console]::InputEncoding = [Text.Encoding]::UTF8
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName System.Drawing
$sh = New-Object -ComObject WScript.Shell
$out = @{}
foreach ($p in ([Console]::In.ReadToEnd() | ConvertFrom-Json)) {
  $target = ''
  if ($p -like '*.lnk') { try { $target = $sh.CreateShortcut($p).TargetPath } catch {} }
  $src = if ($target -and (Test-Path -LiteralPath $target -PathType Leaf)) { $target } else { $p }
  $png = ''
  try {
    $ms = New-Object IO.MemoryStream
    [System.Drawing.Icon]::ExtractAssociatedIcon($src).ToBitmap().Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $png = [Convert]::ToBase64String($ms.ToArray())
  } catch {}
  $out[$p] = @{ target = $target; png = $png }
}
$out | ConvertTo-Json -Compress"#;
        let mut input = None;
        let mut cmd = match kind.as_str() {
            // Only `reg query` with a key and the /v or /s switches: never reg add/delete.
            "reg" if args.len() <= 4 && args.iter().skip(1).all(|a| a == "/s" || a == "/v" || !a.starts_with('/')) => {
                let mut c = Command::new("reg");
                c.arg("query").args(&args);
                c
            }
            "packages" | "xbox" => {
                let mut c = Command::new("powershell.exe");
                c.args(["-NoProfile", "-NonInteractive", "-Command", if kind == "packages" { PACKAGES_PS } else { XBOX_PS }]);
                c
            }
            // Only shortcuts and programs, and a bounded list.
            "icons" if args.len() <= 2000 && args.iter().all(|a| a.len() < 1024 && [".lnk", ".exe"].iter().any(|x| a.to_ascii_lowercase().ends_with(x))) => {
                input = serde_json::to_string(&args).ok();
                let mut c = Command::new("powershell.exe");
                c.args(["-NoProfile", "-NonInteractive", "-Command", ICONS_PS]);
                c
            }
            _ => return String::new(),
        };
        hidden(&mut cmd).stdin(if input.is_some() { Stdio::piped() } else { Stdio::null() }).stdout(Stdio::piped()).stderr(Stdio::null());
        let Ok(mut child) = cmd.spawn() else { return String::new() };
        if let (Some(text), Some(mut stdin)) = (input, child.stdin.take()) {
            use std::io::Write;
            let _ = stdin.write_all(text.as_bytes()); // dropped here, which closes stdin
        }
        child
            .wait_with_output()
            .ok()
            .filter(|o| o.status.success())
            .map(|o| String::from_utf8_lossy(&o.stdout).into_owned())
            .unwrap_or_default()
    }
    #[cfg(not(windows))]
    {
        let _ = (kind, args);
        String::new()
    }
}

/// Linux desktop facts a plugin can't read from files: the desktop's name, the XDG data folders, and the icon theme
/// GNOME, Cinnamon and MATE keep in GSettings (`gsettings get <schema> icon-theme`, fixed arguments). Empty elsewhere.
#[tauri::command]
async fn desktop_query() -> HashMap<String, String> {
    let mut out = HashMap::new();
    #[cfg(target_os = "linux")]
    {
        let var = |k: &str| std::env::var(k).unwrap_or_default();
        out.insert("desktop".into(), var("XDG_CURRENT_DESKTOP"));
        out.insert("dataHome".into(), var("XDG_DATA_HOME"));
        // Inside an AppImage, its own folders aren't the user's.
        let appdir = std::env::var_os("APPDIR").filter(|_| std::env::var_os("APPIMAGE").is_some());
        let all = var("XDG_DATA_DIRS");
        let dirs: Vec<&str> = all.split(':')
            .filter(|d| !d.is_empty() && appdir.as_ref().is_none_or(|a| !Path::new(d).starts_with(a)))
            .collect();
        out.insert("dataDirs".into(), dirs.join(":"));
        for (key, schema) in [("gnome", "org.gnome.desktop.interface"), ("cinnamon", "org.cinnamon.desktop.interface"), ("mate", "org.mate.interface")] {
            let mut cmd = Command::new("gsettings");
            cmd.args(["get", schema, "icon-theme"]).stdin(Stdio::null());
            clean_env(&mut cmd);
            if let Some(o) = cmd.output().ok().filter(|o| o.status.success()) {
                out.insert(key.into(), String::from_utf8_lossy(&o.stdout).trim().trim_matches('\'').to_string());
            }
        }
    }
    out
}

/// The AppImage bundles Ubuntu's WebKitGTK, which Ubuntu patches to draw everything on the CPU when the NVIDIA driver is
/// loaded: big screen drops to 25 frames a second. This turns the GPU back on, handing frames over in shared memory,
/// because NVIDIA's own buffers can end the Wayland connection. A value the user set wins. Call it before any thread starts.
#[cfg(target_os = "linux")]
fn nvidia_rendering() {
    let user_set = ["WEBKIT_FORCE_DMABUF_RENDERER", "WEBKIT_DMABUF_RENDERER_FORCE_SHM", "WEBKIT_DISABLE_DMABUF_RENDERER"]
        .iter().any(|k| std::env::var_os(k).is_some());
    if std::env::var_os("APPIMAGE").is_some() && Path::new("/proc/driver/nvidia").exists() && !user_set {
        std::env::set_var("WEBKIT_FORCE_DMABUF_RENDERER", "1");
        std::env::set_var("WEBKIT_DMABUF_RENDERER_FORCE_SHM", "1");
    }
}

/// Inside an AppImage, AppRun points GTK, GIO and XDG paths at lwnchr's bundled libraries.
/// Programs lwnchr starts must not inherit that, or they load the wrong modules.
fn clean_env(cmd: &mut Command) {
    let Some(appdir) = std::env::var_os("APPDIR").filter(|_| std::env::var_os("APPIMAGE").is_some()) else {
        return;
    };
    for k in [
        "APPDIR", "APPIMAGE", "ARGV0", "OWD", "GDK_BACKEND", "GDK_PIXBUF_MODULE_FILE", "GIO_MODULE_DIR",
        "GIO_EXTRA_MODULES", "GI_TYPELIB_PATH", "GSETTINGS_SCHEMA_DIR", "GTK_DATA_PREFIX", "GTK_EXE_PREFIX",
        "GTK_IM_MODULE_FILE", "GTK_PATH", "GTK_THEME", "GST_PLUGIN_SYSTEM_PATH", "GST_PLUGIN_SYSTEM_PATH_1_0",
        "GST_PLUGIN_SCANNER", "GST_PLUGIN_SCANNER_1_0", "PYTHONHOME", "PYTHONPATH", "PERLLIB", "QT_PLUGIN_PATH",
        "WEBKIT_FORCE_DMABUF_RENDERER", "WEBKIT_DMABUF_RENDERER_FORCE_SHM",
    ] {
        cmd.env_remove(k);
    }
    // Path lists keep the user's own entries and drop the AppImage's.
    for k in ["PATH", "XDG_DATA_DIRS", "LD_LIBRARY_PATH"] {
        let Some(v) = std::env::var_os(k) else { continue };
        let kept: Vec<PathBuf> = std::env::split_paths(&v).filter(|p| !p.starts_with(&appdir)).collect();
        match std::env::join_paths(kept) {
            Ok(j) if !j.is_empty() => cmd.env(k, j),
            _ => cmd.env_remove(k),
        };
    }
}

/// Hands a URI or file to the system handler. In an AppImage it runs xdg-open with a clean environment.
fn open_external(target: &str) -> Result<(), String> {
    #[cfg(target_os = "linux")]
    if std::env::var_os("APPIMAGE").is_some() {
        let mut cmd = Command::new("xdg-open");
        cmd.arg(target).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
        clean_env(&mut cmd);
        let mut child = cmd.spawn().map_err(|e| e.to_string())?;
        std::thread::spawn(move || child.wait());
        return Ok(());
    }
    tauri_plugin_opener::open_url(target, None::<&str>).map_err(|e| e.to_string())
}

/// Opens a URI with the system handler: steam://, heroic://, com.epicgames.launcher://, https://,
/// and shell:AppsFolder\… for Xbox games on Windows.
#[tauri::command]
fn open_uri(uri: String) -> Result<(), String> {
    open_external(&uri)
}

/// Opens a web link from the UI. Only https:// leaves the app.
#[tauri::command]
fn open_link(url: String) -> Result<(), String> {
    if !url.starts_with("https://") {
        return Err("Only https links can be opened".into());
    }
    open_uri(url)
}

#[derive(Deserialize)]
struct LaunchReq {
    id: String,
    cmd: String,
    args: Vec<String>,
    env: HashMap<String, String>,
    /// Folder to start in. Defaults to the program's own folder.
    cwd: Option<String>,
    /// Wine prefix to create first, for Wine/Proton launches.
    prefix: Option<String>,
    /// If the program can't be started, hand the file to the OS instead (documents, .lnk, .desktop).
    open_fallback: bool,
}

#[derive(Serialize, Clone)]
struct Exited {
    id: String,
    ms: u128,
}

/// Starts a program detached from lwnchr, and emits `game-exited` with the playtime when it ends.
/// Returns true when playtime is tracked, false when the OS opened the file instead.
#[tauri::command]
fn launch(app: AppHandle, req: LaunchReq) -> Result<bool, String> {
    if req.cmd.is_empty() {
        return Err("No path set".into());
    }
    if let Some(prefix) = &req.prefix {
        fs::create_dir_all(prefix).map_err(|e| e.to_string())?;
    }
    let mut cmd = Command::new(&req.cmd);
    clean_env(&mut cmd);
    cmd.args(&req.args).envs(&req.env).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    let program = Path::new(&req.cmd);
    let dir = req.cwd.as_deref().map(Path::new).or_else(|| program.is_absolute().then(|| program.parent()).flatten());
    if let Some(dir) = dir.filter(|d| d.is_dir()) {
        cmd.current_dir(dir);
    }
    // Own process group / detached process, so closing lwnchr never takes the game down.
    #[cfg(unix)]
    {
        use std::os::unix::process::CommandExt;
        cmd.process_group(0);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0000_0008 | 0x0000_0200); // DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
    }
    match cmd.spawn() {
        Ok(mut child) => {
            let start = Instant::now();
            let id = req.id;
            std::thread::spawn(move || {
                let _ = child.wait();
                let _ = app.emit("game-exited", Exited { id, ms: start.elapsed().as_millis() });
            });
            Ok(true)
        }
        Err(_) if req.open_fallback => {
            open_external(&req.cmd)?;
            Ok(false)
        }
        Err(e) => Err(e.to_string()),
    }
}

/// The last lwnchr:// link that opened the app, until the page takes it (see Ext.takeLink in extensions.js).
#[derive(Default)]
struct Link(std::sync::Mutex<Option<String>>);

fn keep_link(app: &AppHandle, url: Option<String>) {
    if url.is_some() {
        *app.state::<Link>().0.lock().unwrap() = url;
        let _ = app.emit("link", ());
    }
}

fn show_window(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

#[tauri::command]
fn link_take(link: tauri::State<Link>) -> Option<String> {
    link.0.lock().unwrap().take()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "linux")]
    nvidia_rendering();
    tauri::Builder::default()
        // First, so a second start hands its lwnchr:// link to the running window and exits.
        .plugin(tauri_plugin_single_instance::init(|app, _, _| show_window(app)))
        .plugin(tauri_plugin_deep_link::init())
        .manage(Link::default())
        .setup(|app| {
            let handle = app.handle().clone();
            app.deep_link().on_open_url(move |event| {
                keep_link(&handle, event.urls().first().map(|u| u.to_string()));
                show_window(&handle);
            });
            keep_link(app.handle(), app.deep_link().get_current()?.and_then(|u| u.first().map(|u| u.to_string())));
            // Installers register the scheme; an AppImage has none, so it registers itself. Links are optional: ignore errors.
            #[cfg(target_os = "linux")]
            if std::env::var_os("APPIMAGE").is_some() {
                let _ = app.deep_link().register_all();
            }
            Ok(())
        })
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            store_load, store_save,
            export_write, sys_info, fs_read,
            fs_read_bytes, fs_list, fs_exists, fs_realpath, which, win_query, desktop_query,
            open_uri, open_link, launch, link_take, user_list, user_read, user_write, user_remove
        ])
        .run(tauri::generate_context!())
        .expect("error while running lwnchr");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_corrupt_library_is_set_aside_and_a_good_one_is_read_back() {
        let dir = std::env::temp_dir().join(format!("lwnchr-test-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let file = dir.join("library.json");
        assert_eq!(read_library(&file), Ok(None));
        write_file(&dir.join("library.json.tmp"), &file, "{}").unwrap();
        assert_eq!(read_library(&file), Ok(Some("{}".into())));
        // Not even text: what a bad disk or a power cut leaves.
        fs::write(&file, [0xff, 0xfe, 0]).unwrap();
        assert_eq!(read_library(&file), Ok(None));
        assert_eq!(fs::read(dir.join("library.json.bak")).unwrap(), [0xff, 0xfe, 0]);
        assert!(!file.exists());
        fs::remove_dir_all(dir).unwrap();
    }
}
