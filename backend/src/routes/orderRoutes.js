import { Router } from 'express';
import {
  actionRequired,
  allOrders,
  getOrderDetail,
  patchIgnore,
  getTimelineApi,
  postPrint,
  postRetry,
  downloadPdf,
} from '../controllers/orderController.js';

const r = Router();

r.get('/action-required', actionRequired);
r.get('/', allOrders);
r.get('/:order_id/timeline', getTimelineApi);
r.get('/:order_id/departments/:department/download-pdf', downloadPdf);
r.post('/:order_id/departments/:department/print', postPrint);
r.post('/:order_id/departments/:department/retry', postRetry);
r.patch('/:order_id/ignore', patchIgnore);
r.get('/:order_id', getOrderDetail);

export default r;
