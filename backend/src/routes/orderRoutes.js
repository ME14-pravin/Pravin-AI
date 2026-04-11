import { Router } from 'express';
import {
  listOrders,
  getOrderDetail,
  toggleIgnore,
  getTimeline,
  departmentPrint,
  departmentRetry,
  downloadPdf,
} from '../controllers/orderController.js';

const r = Router();

r.get('/action-required', listOrders);
r.get('/', listOrders);
r.get('/:order_id/timeline', getTimeline);
r.get('/:order_id/departments/:department/download-pdf', downloadPdf);
r.post('/:order_id/departments/:department/print', departmentPrint);
r.post('/:order_id/departments/:department/retry', departmentRetry);
r.patch('/:order_id/ignore', toggleIgnore);
r.get('/:order_id', getOrderDetail);

export default r;
