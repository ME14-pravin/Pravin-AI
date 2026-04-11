import { Router } from 'express';
import {
  syncPrinters,
  getPrinters,
  postStatus,
  patchAssign,
  patchActive,
} from '../controllers/printerController.js';

const r = Router();

r.post('/sync', syncPrinters);
r.get('/', getPrinters);
r.post('/status', postStatus);
r.patch('/:printer_id/assign', patchAssign);
r.patch('/:printer_id/active', patchActive);

export default r;
