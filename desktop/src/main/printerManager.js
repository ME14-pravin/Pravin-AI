async function loadPdfToPrinter() {
  try {
    return require('pdf-to-printer');
  } catch {
    return null;
  }
}

async function listPrintersInternal() {
  const mod = await loadPdfToPrinter();
  if (!mod || typeof mod.getPrinters !== 'function') {
    return [{ name: 'Mock Printer (install pdf-to-printer on Windows for real devices)' }];
  }
  const list = await mod.getPrinters();
  return Array.isArray(list) ? list : [];
}

function normalize(printers, machineId) {
  return printers.map((p, i) => ({
    printer_name: p.name || p.printer_name || `Printer-${i}`,
    is_default: Boolean(p.isDefault || p.is_default || i === 0),
    status: 'online',
  }));
}

module.exports = {
  async getPrintersForSync(machineId) {
    const raw = await listPrintersInternal();
    return normalize(raw, machineId);
  },
};
