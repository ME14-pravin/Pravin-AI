const fs = require('fs/promises');
const path = require('path');
const os = require('os');
const axios = require('axios');

async function loadPdfToPrinter() {
  try {
    return require('pdf-to-printer');
  } catch {
    return null;
  }
}

async function executePrint({ backendUrl, pdf_url, printer_name }) {
  const url = pdf_url.startsWith('http') ? pdf_url : `${backendUrl}${pdf_url}`;
  const res = await axios.get(url, { responseType: 'arraybuffer' });
  const tmp = path.join(os.tmpdir(), `oma-${Date.now()}.pdf`);
  await fs.writeFile(tmp, res.data);

  const mod = await loadPdfToPrinter();
  if (mod && typeof mod.print === 'function') {
    await mod.print(tmp, { printer: printer_name });
  } else {
    throw new Error('pdf-to-printer not available — install optional dependency on Windows');
  }

  await fs.unlink(tmp).catch(() => {});
}

module.exports = { executePrint };
