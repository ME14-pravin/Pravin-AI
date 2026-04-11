import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileP = promisify(execFile);

function safeJsonParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

export async function detectPrinters() {
  if (process.platform !== 'win32') {
    return [
      {
        printer_name: 'Mock Printer (non-Windows)',
        is_default: true,
        status: 'online',
      },
    ];
  }

  try {
    const ps =
      'Get-CimInstance Win32_Printer | Select-Object Name,Default,WorkOffline | ConvertTo-Json -Compress';
    const { stdout } = await execFileP('powershell.exe', ['-NoProfile', '-Command', ps], {
      maxBuffer: 1024 * 1024,
    });
    const parsed = safeJsonParse(stdout.trim());
    const rows = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
    return rows.map((r) => ({
      printer_name: r.Name,
      is_default: !!r.Default,
      status: r.WorkOffline ? 'offline' : 'online',
    }));
  } catch {
    return [];
  }
}
