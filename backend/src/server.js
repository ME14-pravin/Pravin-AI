const http = require('http');
const app = require('./app');
const config = require('./config/env');
const { initSocket } = require('./config/socket');
const { testConnection } = require('./config/db');
const { setupSocketHandlers } = require('./socket/socketHandler');

const server = http.createServer(app);

const io = initSocket(server);
setupSocketHandlers(io);

async function startServer() {
  const dbConnected = await testConnection();
  if (!dbConnected) {
    console.warn('Warning: Database connection failed. Some features may not work.');
  }

  server.listen(config.port, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   OMA Backend Server                                       ║
║   ─────────────────                                        ║
║                                                            ║
║   Environment: ${config.nodeEnv.padEnd(40)}║
║   Port: ${String(config.port).padEnd(47)}║
║   Database: ${config.db.database.padEnd(43)}║
║                                                            ║
║   API: http://localhost:${config.port}/api                       ║
║   Health: http://localhost:${config.port}/api/health                ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
  });
}

startServer().catch(console.error);

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
