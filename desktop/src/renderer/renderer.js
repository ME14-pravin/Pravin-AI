const be = document.getElementById('be');
const conn = document.getElementById('conn');
const logEl = document.getElementById('log');

be.textContent = 'http://localhost:8000 (set OMA_BACKEND_URL to override)';

window.oma?.onLog?.((entries) => {
  logEl.innerHTML = '';
  for (const e of entries || []) {
    const li = document.createElement('li');
    li.textContent = `${e.at || ''} ${e.type || ''} ${e.job_id || ''} ${e.status || ''} ${e.message || ''}`;
    logEl.appendChild(li);
  }
});

conn.textContent = 'Running — see tray menu';
conn.className = 'pill ok';
