import { Router } from 'express';
import {
  postSync,
  listPrinters,
  postStatus,
  assignPrinter,
  toggleActive,
} from '../controllers/printerController.js';

const r = Router();
r.post('/sync', postSync);
r.get('/', listPrinters);
r.post('/status', postStatus);
r.patch('/:printer_id/assign', assignPrinter);
r.patch('/:printer_id/active', toggleActive);

export default r;
