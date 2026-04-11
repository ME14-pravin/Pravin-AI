const express = require('express');
const { verifyShopifyWebhook } = require('../middleware/shopifyAuth');
const { orderCreate, orderCancelled } = require('../controllers/webhookController');

const router = express.Router();

router.post('/shopify/orders/create', verifyShopifyWebhook, orderCreate);
router.post('/shopify/orders/cancelled', verifyShopifyWebhook, orderCancelled);

module.exports = router;
