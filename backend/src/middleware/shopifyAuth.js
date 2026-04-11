const crypto = require('crypto');
const env = require('../config/env');

function verifyShopifyWebhook(req, res, next) {
  const hmacHeader = req.get('X-Shopify-Hmac-Sha256');
  const rawBody = req.rawBody;

  if (!Buffer.isBuffer(rawBody)) {
    return res.status(400).json({ success: false, message: 'Invalid body' });
  }

  if (env.nodeEnv !== 'production' && env.shopifySkipWebhookVerify) {
    return next();
  }

  if (!hmacHeader || hmacHeader.trim() === '') {
    return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
  }

  if (!env.shopifyWebhookSecret) {
    return next();
  }

  const hash = crypto.createHmac('sha256', env.shopifyWebhookSecret).update(rawBody).digest('base64');

  if (hash !== hmacHeader) {
    return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
  }

  return next();
}

module.exports = { verifyShopifyWebhook };
