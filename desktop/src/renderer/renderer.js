const statusBadge = document.getElementById('connection-status');
const machineIdEl = document.getElementById('machine-id');
const backendUrlEl = document.getElementById('backend-url');
const printerListEl = document.getElementById('printer-list');
const syncBtn = document.getElementById('sync-btn');
const logContainer = document.getElementById('log-container');

const logs = [];
const MAX_LOGS = 50;

function addLog(message) {
  const time = new Date().toLocaleTimeString();
  logs.unshift({ time, message });
  
  if (logs.length > MAX_LOGS) {
    logs.pop();
  }
  
  renderLogs();
}

function renderLogs() {
  if (logs.length === 0) {
    logContainer.innerHTML = '<div class="empty-state">No recent activity</div>';
    return;
  }
  
  logContainer.innerHTML = logs.map(log => `
    <div class="log-entry">
      <span class="log-time">${log.time}</span>
      <span>${log.message}</span>
    </div>
  `).join('');
}

function updateConnectionStatus(status) {
  statusBadge.className = `status-badge status-badge--${status}`;
  
  const labels = {
    connected: 'Connected',
    disconnected: 'Disconnected',
    connecting: 'Connecting...',
    error: 'Connection Error'
  };
  
  statusBadge.innerHTML = `
    <span class="status-dot"></span>
    <span>${labels[status] || status}</span>
  `;
  
  addLog(`Connection status: ${labels[status] || status}`);
}

function renderPrinters(printers) {
  if (!printers || printers.length === 0) {
    printerListEl.innerHTML = '<li class="empty-state">No printers detected</li>';
    return;
  }
  
  printerListEl.innerHTML = printers.map(printer => `
    <li class="printer-item">
      <span class="printer-name">${printer.printer_name}${printer.is_default ? ' (Default)' : ''}</span>
      <span class="printer-status printer-status--${printer.status}">${printer.status}</span>
    </li>
  `).join('');
}

async function loadStatus() {
  try {
    const status = await window.electronAPI.getStatus();
    machineIdEl.textContent = status.machineId;
    backendUrlEl.textContent = status.backendUrl;
    updateConnectionStatus(status.connected ? 'connected' : 'disconnected');
  } catch (error) {
    console.error('Failed to load status:', error);
  }
}

async function loadPrinters() {
  try {
    const printers = await window.electronAPI.getPrinters();
    renderPrinters(printers);
  } catch (error) {
    console.error('Failed to load printers:', error);
    printerListEl.innerHTML = '<li class="empty-state">Failed to load printers</li>';
  }
}

async function syncPrinters() {
  syncBtn.disabled = true;
  addLog('Syncing printers...');
  
  try {
    const printers = await window.electronAPI.syncPrinters();
    renderPrinters(printers);
    addLog(`Synced ${printers.length} printers`);
  } catch (error) {
    console.error('Failed to sync printers:', error);
    addLog('Failed to sync printers');
  } finally {
    syncBtn.disabled = false;
  }
}

syncBtn.addEventListener('click', syncPrinters);

window.electronAPI.onConnectionStatus((status) => {
  updateConnectionStatus(status);
});

window.electronAPI.onPrintersUpdated((printers) => {
  renderPrinters(printers);
  addLog('Printers updated');
});

loadStatus();
loadPrinters();
addLog('OMA Print Agent started');
