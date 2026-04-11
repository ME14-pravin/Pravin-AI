const { BrowserWindow } = require('electron');

let probeWindow = null;

async function getLocalPrinters() {
  if (!probeWindow || probeWindow.isDestroyed()) {
    probeWindow = new BrowserWindow({
      show: false,
      webPreferences: { sandbox: true },
    });
  }
  try {
    const wc = probeWindow.webContents;
    if (typeof wc.getPrintersAsync === 'function') {
      const list = await wc.getPrintersAsync();
      return mapPrinters(list);
    }
    const list = wc.getPrinters();
    return mapPrinters(list || []);
  } catch {
    return [];
  }
}

function mapPrinters(list) {
  return (list || []).map((p) => ({
    printer_name: p.name || p.deviceName || 'Unknown',
    is_default: !!p.isDefault,
    status: 'online',
  }));
}

module.exports = { getLocalPrinters };
