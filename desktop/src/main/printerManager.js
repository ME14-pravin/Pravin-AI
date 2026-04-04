const { BrowserWindow } = require('electron');

let cachedPrinters = [];

async function detectPrinters() {
  try {
    const win = BrowserWindow.getAllWindows()[0];
    if (!win) {
      console.log('No window available for printer detection');
      return cachedPrinters;
    }

    const printers = await win.webContents.getPrintersAsync();
    
    cachedPrinters = printers.map(printer => ({
      printer_name: printer.name,
      is_default: printer.isDefault,
      status: printer.status === 0 ? 'online' : 'offline'
    }));

    console.log(`Detected ${cachedPrinters.length} printers`);
    return cachedPrinters;
  } catch (error) {
    console.error('Failed to detect printers:', error);
    return cachedPrinters;
  }
}

function getCachedPrinters() {
  return cachedPrinters;
}

function findPrinter(printerName) {
  return cachedPrinters.find(p => p.printer_name === printerName);
}

function isPrinterOnline(printerName) {
  const printer = findPrinter(printerName);
  return printer && printer.status === 'online';
}

module.exports = {
  detectPrinters,
  getCachedPrinters,
  findPrinter,
  isPrinterOnline
};
