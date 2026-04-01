'use strict';
const fs = require('fs');
const path = require('path');

class Settings {
  constructor(filePath) {
    this._path = filePath;
    this._data = {};
    this._ensureDir();
    this._load();
  }

  _ensureDir() {
    const dir = path.dirname(this._path);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, {recursive: true});
    }
  }

  _load() {
    try {
      if (fs.existsSync(this._path)) {
        this._data = JSON.parse(fs.readFileSync(this._path, 'utf8'));
      }
    } catch (_) {
      this._data = {};
    }
  }

  _save() {
    try {
      fs.writeFileSync(this._path, JSON.stringify(this._data, null, 2));
    } catch (error) {
      console.log(error);
    }
  }

  get(keyPath, defaultValue) {
    const keys = keyPath.split('.');
    let current = this._data;
    for (const key of keys) {
      if (current == null || typeof current !== 'object') {
        return defaultValue;
      }

      current = current[key];
    }

    return current !== undefined ? current : defaultValue;
  }

  set(keyPath, value) {
    const keys = keyPath.split('.');
    if (keys.length === 1) {
      this._data[keys[0]] = value;
    } else {
      let current = this._data;
      for (let i = 0; i < keys.length - 1; i++) {
        if (current[keys[i]] == null || typeof current[keys[i]] !== 'object') {
          current[keys[i]] = {};
        }

        current = current[keys[i]];
      }

      current[keys[keys.length - 1]] = value;
    }

    this._save();
  }

  setAll(obj) {
    Object.assign(this._data, obj);
    this._save();
  }

  file() {
    return this._path;
  }
}

function getSettingsPath() {
  try {
    const {app} = require('electron');
    if (app && typeof app.getPath === 'function') {
      return path.join(app.getPath('userData'), 'Settings');
    }
  } catch (_) {}

  if (process.env.AO_USER_DATA) {
    return path.join(process.env.AO_USER_DATA, 'Settings');
  }

  const home = require('os').homedir();
  const appName = 'ao';
  let userDataDir;

  switch (process.platform) {
    case 'win32':
      userDataDir = path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), appName);
      break;
    case 'darwin':
      userDataDir = path.join(home, 'Library', 'Application Support', appName);
      break;
    default:
      userDataDir = path.join(process.env.XDG_CONFIG_HOME || path.join(home, '.config'), appName);
  }

  return path.join(userDataDir, 'Settings');
}

const settings = new Settings(getSettingsPath());

settings.setAll({
  alwaysOnTop: settings.get('alwaysOnTop', false),
  autoLaunch: settings.get('autoLaunch', false),
  autoNightMode: settings.get('autoNightMode', false),
  disableAutoUpdateCheck: settings.get('disableAutoUpdateCheck', false),
  hideTray: settings.get('hideTray', false),
  lastWindowState: {
    x: settings.get('lastWindowState.x'),
    y: settings.get('lastWindowState.y'),
    width: settings.get('lastWindowState.width'),
    height: settings.get('lastWindowState.height')
  },
  launchMinimized: settings.get('launchMinimized', false),
  menuBarHidden: settings.get('menuBarHidden', false),
  mode: {
    black: settings.get('mode.black', false),
    dark: settings.get('mode.dark', false),
    sepia: settings.get('mode.sepia', false)
  },
  requestExitConfirmation: settings.get('requestExitConfirmation', true),
  sideBarHidden: settings.get('sideBarHidden', false),
  updateCheckPeriod: settings.get('updateCheckPeriod', '4'),
  useGlobalShortcuts: settings.get('useGlobalShortcuts', false),
  zoomFactor: settings.get('zoomFactor', 1)
});

module.exports = settings;
