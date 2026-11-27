const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')

// ── Config ─────────────────────────────────────────────────────────────
// Path to your Unity project's ItemDatas.json.
// Update this to match the location on your machine.
const CONFIG_PATH = path.join(__dirname, 'config.json')

function getConfig() {
  if (fs.existsSync(CONFIG_PATH)) {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'))
  }
  return {}
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2))
}

// ── Window ─────────────────────────────────────────────────────────────
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })
  win.loadFile('index.html')
}

app.whenReady().then(createWindow)

// ── IPC: Get items ─────────────────────────────────────────────────────
ipcMain.handle('get-items', () => {
  const config = getConfig()

  if (!config.dataPath || !fs.existsSync(config.dataPath)) {
    return { error: 'NO_PATH' }
  }

  const raw  = fs.readFileSync(config.dataPath, 'utf-8')
  const data = JSON.parse(raw)

  const types = ['character', 'wheel', 'kartSkin', 'kartTopper', 'hat']

  return {
    items: types.flatMap(type =>
      Object.values(data[type] || {}).map(item => ({
        ...item,
        image: `images/${item.itemId}.png`
      }))
    )
  }
})

// ── IPC: Get config ────────────────────────────────────────────────────
ipcMain.handle('get-config', () => {
  return getConfig()
})

// ── IPC: Browse for file ───────────────────────────────────────────────
ipcMain.handle('browse-for-file', async () => {
  const result = await dialog.showOpenDialog({
    title: 'Select ItemDatas.json',
    filters: [{ name: 'JSON Files', extensions: ['json'] }],
    properties: ['openFile']
  })

  if (result.canceled || !result.filePaths.length) return null

  const selectedPath = result.filePaths[0]
  const config = getConfig()
  config.dataPath = selectedPath
  saveConfig(config)

  return selectedPath
})
