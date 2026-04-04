const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config/env');
const errorHandler = require('./middleware/errorHandler');

const webhookRoutes = require('./routes/webhookRoutes');
const orderRoutes = require('./routes/orderRoutes');
const printerRoutes = require('./routes/printerRoutes');
const printJobRoutes = require('./routes/printJobRoutes');

const app = express();

app.use(cors({
  origin: config.socket.corsOrigin.split(','),
  credentials: true
}));

app.use('/api/webhooks', express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/generated-pdfs', express.static(path.resolve(config.pdf.storagePath)));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/webhooks', webhookRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/printers', printerRoutes);
app.use('/api/print-job', printJobRoutes);

app.use(errorHandler);

module.exports = app;
