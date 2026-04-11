import crypto from 'crypto';
import { env } from '../config/env.js';

export function verifyShopifyWebhook(req, res, next) {
  const skip =
    env.shopifySkipWebhookVerify && env.nodeEnv !== 'production';
  const noSecret = !env.shopifyWebhookSecret;

  if (skip || noSecret) {
    return next();
  }

  const hmacHeader = req.get('X-Shopify-Hmac-Sha256');
  const rawBody = req.rawBody;
  if (!rawBody || !Buffer.isBuffer(rawBody)) {
    return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
  }
  if (!hmacHeader) {
    return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
  }

  const hash = crypto
    .createHmac('sha256', env.shopifyWebhookSecret)
    .update(rawBody)
    .digest('base64');

  const a = Buffer.from(hash, 'utf8');
  const b = Buffer.from(hmacHeader, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
  }

  return next();
}
