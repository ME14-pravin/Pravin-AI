const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const https = require('https');
const { BrowserWindow } = require('electron');

function fetchBuffer(urlStr) {
  return new Promise((resolve, reject) => {
    const lib = urlStr.startsWith('https') ? https : http;
    lib
      .get(urlStr, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          fetchBuffer(new URL(res.headers.location, urlStr).href).then(resolve).catch(reject);
          return;
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
        res.on('error', reject);
      })
      .on('error', reject);
  });
}

let printWindow = null;

function getPrintWindow() {
  if (!printWindow || printWindow.isDestroyed()) {
    printWindow = new BrowserWindow({
      show: false,
      webPreferences: { sandbox: false },
    });
  }
  return printWindow;
}

async function printPdfFromUrl({ pdfUrl, printerName, backendUrl }) {
  const fullUrl = pdfUrl.startsWith('http') ? pdfUrl : `${backendUrl.replace(/\/$/, '')}${pdfUrl}`;
  const buf = await fetchBuffer(fullUrl);
  const tmp = path.join(os.tmpdir(), `oma-print-${Date.now()}.pdf`);
  await fs.promises.writeFile(tmp, buf);

  const win = getPrintWindow();
  await win.loadFile(tmp);

  const opts = {
    silent: true,
    printBackground: true,
  };
  if (printerName) {
    opts.deviceName = printerName;
  }

  try {
    if (win.webContents.print.length >= 2) {
      await new Promise((resolve, reject) => {
        win.webContents.print(opts, (success, failureReason) => {
          if (success) resolve();
          else reject(new Error(failureReason || 'Print failed'));
        });
      });
    } else {
      await win.webContents.print(opts);
    }
  } finally {
    await fs.promises.unlink(tmp).catch(() => {});
  }
}

module.exports = { printPdfFromUrl };
