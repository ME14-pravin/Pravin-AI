const express = require('express');
const {
  syncPrinters,
  getPrinters,
  postStatus,
  assignPrinter,
  patchActive,
} = require('../controllers/printerController');

const router = express.Router();

router.post('/sync', syncPrinters);
router.post('/status', postStatus);
router.get('/', getPrinters);
router.patch('/:printer_id/assign', assignPrinter);
router.patch('/:printer_id/active', patchActive);

module.exports = router;
