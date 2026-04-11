const os = require('os');
require('dotenv').config();

const backendUrl = process.env.OMA_BACKEND_URL || 'http://localhost:8000';

module.exports = {
  backendUrl,
  printerCheckInterval: 30000,
  reconnectBaseMs: 5000,
  maxReconnectAttempts: Infinity,
  machineId: os.hostname(),
};
