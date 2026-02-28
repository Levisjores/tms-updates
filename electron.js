const { app, BrowserWindow, net, dialog } = require('electron')
const path = require('path')

// the electron-updater module (must be added as dependency)
const { autoUpdater } = require('electron-updater')

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname, 'build/icon.ico')
  })

  const indexPath = path.join(__dirname, 'dist', 'index.html')

  console.log("Loading:", indexPath)

  win.loadFile(indexPath)

 // win.webContents.openDevTools() // IMPORTANT pour voir les erreurs
}

// helper that resolves when we have an internet connection or times out
function waitForInternet(timeout = 5000) {
  return new Promise((resolve) => {
    const request = net.request('https://www.google.com')
    let finished = false
    request.on('response', () => {
      if (!finished) {
        finished = true
        resolve(true)
      }
    })
    request.on('error', () => {
      if (!finished) {
        finished = true
        resolve(false)
      }
    })
    request.end()
    setTimeout(() => {
      if (!finished) {
        finished = true
        resolve(false)
      }
    }, timeout)
  })
}

app.whenReady().then(async () => {
  createWindow()

  // only attempt update check if machine is online
  const online = await waitForInternet()
  if (online) {
    // configure autoUpdater feed if using GitHub or a custom URL
    // by default electron-updater will read from package.json 'build.publish'
    // for GitHub releases, ensure the repo/owner are set there.

    autoUpdater.checkForUpdatesAndNotify()

    autoUpdater.on('update-available', info => {
      console.log('Update available', info)
    })
    autoUpdater.on('update-downloaded', info => {
      // prompt user to quit and install
      const result = dialog.showMessageBoxSync({
        type: 'info',
        buttons: ['Restart', 'Later'],
        title: 'Update ready',
        message: 'A new version has been downloaded. Restart the application to apply the updates.'
      })
      if (result === 0) {
        autoUpdater.quitAndInstall()
      }
    })
    autoUpdater.on('error', err => {
      console.error('Update error', err)
    })
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})