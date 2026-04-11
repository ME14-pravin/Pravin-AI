import { Router } from 'express';
import { shopifyOrderCreate, shopifyOrderCancelled } from '../controllers/webhookController.js';
import { verifyShopifyWebhook } from '../middleware/shopifyAuth.js';

const r = Router();
r.post('/shopify/orders/create', verifyShopifyWebhook, shopifyOrderCreate);
r.post('/shopify/orders/cancelled', verifyShopifyWebhook, shopifyOrderCancelled);

export default r;
