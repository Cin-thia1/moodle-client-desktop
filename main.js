const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron')
const path = require('path')
const fs = require('fs')
const { spawn, exec } = require('child_process')

let mainWindow
let phpProcess = null
let mysqlProcess = null

// Fichier de config pour retenir le dossier d'installation choisi
const configPath = path.join(app.getPath('userData'), 'config.json')

function loadConfig() {
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf-8'))
  }
  return null
}

function saveConfig(data) {
  fs.writeFileSync(configPath, JSON.stringify(data, null, 2))
}

function createWindow() {
  Menu.setApplicationMenu(null) // supprime la barre File/Edit/View...
  mainWindow = new BrowserWindow({
    width: 500,
    height: 350,
    resizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  })
  mainWindow.loadFile(path.join(__dirname, 'ui', 'index.html'))
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  stopAll()
  app.quit()
})

// ─── IPC : vérifier si déjà installé ─────────────────────────────────────
ipcMain.handle('check-installed', () => {
  const config = loadConfig()
  return !!(config && config.installDir)
})

// ─── IPC : choisir le dossier d'installation ───────────────────────────────
ipcMain.handle('choose-install-dir', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Choisir le dossier d\'installation'
  })
  if (result.canceled) return null
  return result.filePaths[0]
})

// ─── IPC : lancer l'installation ──────────────────────────────────────────
ipcMain.handle('install', async (event, installDir) => {
  try {
    saveConfig({ installDir })

    // TODO: Copier le code source Laravel dans installDir/app
    // Exemple : fs.cpSync('./laravel-source', path.join(installDir, 'app'), { recursive: true })
    // Pour l'instant on crée juste le dossier
    const appDir = path.join(installDir, 'app')
    if (!fs.existsSync(appDir)) fs.mkdirSync(appDir, { recursive: true })

    // TODO: Vérifier que PHP est installé sur la machine (ou embarquer un PHP portable)
    // TODO: Vérifier que MySQL/MariaDB est installé (ou embarquer MySQL portable)
    // TODO: Lancer "composer install" dans appDir
    // TODO: Copier .env.example -> .env et configurer DB_DATABASE, DB_USERNAME, DB_PASSWORD
    // TODO: Lancer "php artisan key:generate"
    // TODO: Lancer "php artisan migrate --seed"

    return { success: true, message: 'Installation terminée. Complétez les TODO dans main.js pour finaliser.' }
  } catch (err) {
    return { success: false, message: err.message }
  }
})

// ─── IPC : démarrer l'application ─────────────────────────────────────────
ipcMain.handle('start-app', async () => {
  const config = loadConfig()
  if (!config) return { success: false, message: 'Application non installée.' }

  const appDir = path.join(config.installDir, 'app')

  // TODO: Démarrer MySQL si tu utilises un MySQL portable embarqué
  // mysqlProcess = spawn('path/to/mysqld', ['--defaults-file=my.ini'], { cwd: appDir })

  // Démarrer PHP artisan serve
  // TODO: Remplacer 'php' par le chemin vers ton PHP portable si nécessaire
  phpProcess = spawn('php', ['artisan', 'serve', '--port=8000'], {
    cwd: appDir,
    shell: true
  })

  phpProcess.stdout.on('data', (data) => console.log(`[PHP] ${data}`))
  phpProcess.stderr.on('data', (data) => console.error(`[PHP ERR] ${data}`))

  // Attendre 2s puis ouvrir le navigateur intégré
  await new Promise(r => setTimeout(r, 2000))

  const appWindow = new BrowserWindow({ width: 1200, height: 800 })
  appWindow.loadURL('http://127.0.0.1:8000')

  return { success: true }
})

// ─── IPC : arrêter l'application ──────────────────────────────────────────
ipcMain.handle('stop-app', () => {
  stopAll()
  return { success: true }
})

function stopAll() {
  if (phpProcess) { phpProcess.kill(); phpProcess = null }
  if (mysqlProcess) { mysqlProcess.kill(); mysqlProcess = null }
}
