import fs from 'fs';
import os from 'os';
import path from 'path';
import axios from 'axios';
import { print } from 'pdf-to-printer';

export async function executePrintJob({ backendUrl, pdf_url, printer_name }) {
  const absolute = pdf_url.startsWith('http') ? pdf_url : `${backendUrl.replace(/\/$/, '')}${pdf_url}`;
  const res = await axios.get(absolute, { responseType: 'arraybuffer', timeout: 120000 });
  const tmp = path.join(os.tmpdir(), `oma-${Date.now()}.pdf`);
  await fs.promises.writeFile(tmp, res.data);
  try {
    if (process.platform !== 'win32') {
      throw new Error('Printing is configured for Windows (pdf-to-printer). Use Windows for production printing.');
    }
    await print(tmp, { printer: printer_name, silent: true });
  } finally {
    await fs.promises.unlink(tmp).catch(() => {});
  }
}
