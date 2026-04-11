import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import webhookRoutes from './routes/webhookRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import printerRoutes from './routes/printerRoutes.js';
import { attachSockets } from './socket/socketHandler.js';

export function createApp() {
  const app = express();

  app.use(
    express.json({
      verify: (req, res, buf) => {
        req.rawBody = buf;
      },
    }),
  );

  app.use(cors({ origin: env.socketCorsOrigin, credentials: true }));

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.use('/api/webhooks', webhookRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/printers', printerRoutes);

  app.use(errorHandler);

  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: env.socketCorsOrigin, methods: ['GET', 'POST'] },
  });
  attachSockets(io);

  return { app, httpServer, io };
}
