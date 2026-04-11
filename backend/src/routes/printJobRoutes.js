const express = require('express');

const router = express.Router();

router.post('/', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Print jobs are dispatched via WebSocket (print_job event to Electron clients)',
  });
});

module.exports = router;
