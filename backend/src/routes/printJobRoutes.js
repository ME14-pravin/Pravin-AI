const express = require('express');
const router = express.Router();
const printJobController = require('../controllers/printJobController');

router.post('/', printJobController.handlePrintStatusUpdate);

module.exports = router;
