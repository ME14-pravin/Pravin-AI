import { Router } from 'express';
import { verifyShopifyWebhook } from '../middleware/shopifyAuth.js';
import { orderCreate, orderCancelled } from '../controllers/webhookController.js';

const r = Router();

r.post('/orders/create', verifyShopifyWebhook, orderCreate);
r.post('/orders/cancelled', verifyShopifyWebhook, orderCancelled);

export default r;
