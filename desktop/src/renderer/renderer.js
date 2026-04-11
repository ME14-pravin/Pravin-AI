const logEl = document.getElementById('log');
const connEl = document.getElementById('conn');
const lines = [];

function push(line) {
  lines.push(`[${new Date().toISOString()}] ${line}`);
  if (lines.length > 40) lines.shift();
  logEl.textContent = lines.join('\n');
}

window.oma?.onStatus?.(({ connected }) => {
  connEl.textContent = connected ? 'connected' : 'disconnected';
  connEl.className = `pill ${connected ? 'ok' : 'bad'}`;
});

window.oma?.onLog?.((entry) => {
  try {
    push(JSON.stringify(entry));
  } catch {
    push(String(entry));
  }
});

push('Started');
