const express = require('express');
const {
  listOrders,
  listActionRequired,
  getOrderDetail,
  patchIgnore,
  getTimeline,
  downloadPdf,
  triggerPrint,
  retryPrint,
} = require('../controllers/orderController');

const router = express.Router();

router.get('/action-required', listActionRequired);
router.get('/:order_id/timeline', getTimeline);
router.patch('/:order_id/ignore', patchIgnore);
router.get('/:order_id/departments/:department/download-pdf', downloadPdf);
router.post('/:order_id/departments/:department/print', triggerPrint);
router.post('/:order_id/departments/:department/retry', retryPrint);
router.get('/:order_id', getOrderDetail);
router.get('/', listOrders);

module.exports = router;
