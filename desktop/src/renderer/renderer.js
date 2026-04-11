const pill = document.getElementById('pill');
const logEl = document.getElementById('log');

window.oma?.onStatus?.(({ online }) => {
  pill.textContent = online ? 'connected' : 'disconnected';
  pill.className = `pill ${online ? 'ok' : 'bad'}`;
});

window.oma?.onLog?.((entries) => {
  logEl.textContent = entries.map((e) => `${e.ts} [${e.type}] ${e.message}`).join('\n');
});
