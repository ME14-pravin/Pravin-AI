import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { registerSocket } from './socket/socketHandler.js';

const app = createApp();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: env.socketCorsOrigin, methods: ['GET', 'POST'] },
});
registerSocket(io);

server.listen(env.port, () => {
  console.log(`OMA backend listening on http://localhost:${env.port}`);
});
