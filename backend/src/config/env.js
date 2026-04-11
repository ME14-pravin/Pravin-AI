require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT || '8000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'oma',
  },
  shopifyWebhookSecret: process.env.SHOPIFY_WEBHOOK_SECRET || '',
  shopifySkipWebhookVerify: process.env.SHOPIFY_SKIP_WEBHOOK_VERIFY === 'true',
  pdfStoragePath: process.env.PDF_STORAGE_PATH || './generated-pdfs',
  socketCorsOrigin: process.env.SOCKET_CORS_ORIGIN || 'http://localhost:3000',
};
