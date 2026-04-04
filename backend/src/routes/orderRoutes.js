const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.get('/action-required', orderController.getActionRequiredOrders);
router.get('/', orderController.getAllOrders);
router.get('/:order_id', orderController.getOrderDetail);
router.patch('/:order_id/ignore', orderController.toggleIgnoreOrder);
router.get('/:order_id/timeline', orderController.getOrderTimeline);

router.post('/:order_id/departments/:department/print', orderController.triggerDepartmentPrint);
router.post('/:order_id/departments/:department/retry', orderController.retryDepartmentPrint);
router.get('/:order_id/departments/:department/download-pdf', orderController.downloadDepartmentPdf);

module.exports = router;
