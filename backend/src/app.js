const express = require('express');
const cors = require('cors');
const path = require('path');
const env = require('./config/env');
const { errorHandler } = require('./middleware/errorHandler');

function parseShopifyWebhookBody(req, res, next) {
  req.rawBody = req.body;
  try {
    const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body);
    req.body = JSON.parse(raw);
  } catch {
    return res.status(422).json({ success: false, message: 'Invalid JSON body' });
  }
  next();
}

function createApp() {
  const app = express();

  app.use(
    cors({
      origin: [env.socketCorsOrigin, /^http:\/\/127\.0\.0\.1:\d+$/, /^http:\/\/localhost:\d+$/],
      credentials: true,
    })
  );

  app.use(
    '/api/webhooks',
    express.raw({ type: 'application/json', limit: '10mb' }),
    parseShopifyWebhookBody,
    require('./routes/webhookRoutes')
  );

  app.use(express.json({ limit: '5mb' }));

  app.use('/api/orders', require('./routes/orderRoutes'));
  app.use('/api/printers', require('./routes/printerRoutes'));
  app.use('/api/print-job', require('./routes/printJobRoutes'));

  app.use('/pdfs', express.static(path.resolve(env.pdfStoragePath)));

  app.get('/health', (req, res) => {
    res.json({ ok: true });
  });

  app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Not found' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
