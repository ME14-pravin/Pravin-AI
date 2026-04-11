import crypto from 'crypto';
import { env } from '../config/env.js';

export function verifyShopifyWebhook(req, res, next) {
  const hmacHeader = req.get('X-Shopify-Hmac-Sha256');

  if (!env.shopifyWebhookSecret) {
    if (!hmacHeader || String(hmacHeader).trim() === '') {
      return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
    }
    return next();
  }

  if (env.nodeEnv !== 'production' && env.shopifySkipWebhookVerify) {
    return next();
  }

  const rawBody = req.rawBody;
  if (!rawBody) {
    return res.status(400).json({ success: false, message: 'Missing raw body' });
  }

  const hash = crypto.createHmac('sha256', env.shopifyWebhookSecret).update(rawBody).digest('base64');
  if (hash !== hmacHeader) {
    return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
  }
  return next();
}
