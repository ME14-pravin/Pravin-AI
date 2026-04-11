import os from 'os';

export const config = {
  backendUrl: process.env.OMA_BACKEND_URL || 'http://localhost:8000',
  printerCheckInterval: 30000,
  reconnectInterval: 5000,
  machineId: os.hostname(),
};
