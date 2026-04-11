const http = require('http');
const { Server } = require('socket.io');
const env = require('./config/env');
const { createApp } = require('./app');
const { registerSocketHandlers } = require('./socket/socketHandler');

const app = createApp();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [env.socketCorsOrigin, /^http:\/\/127\.0\.0\.1:\d+$/, /^http:\/\/localhost:\d+$/],
    credentials: true,
  },
});

const frontendNs = io.of('/frontend');
const electronNs = io.of('/electron');

registerSocketHandlers(io, frontendNs, electronNs, app);

server.listen(env.port, () => {
  console.log(`OMA backend listening on http://localhost:${env.port}`);
});
