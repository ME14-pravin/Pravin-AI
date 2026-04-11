import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import webhookRoutes from './routes/webhookRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import printerRoutes from './routes/printerRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: env.socketCorsOrigin, credentials: true }));

  app.use(
    '/api/webhooks/shopify',
    express.json({
      verify: (req, res, buf) => {
        req.rawBody = buf;
      },
    }),
    webhookRoutes,
  );

  app.use(express.json());
  app.use('/api/orders', orderRoutes);
  app.use('/api/printers', printerRoutes);
  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use(errorHandler);
  return app;
}
