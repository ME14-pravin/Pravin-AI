const printService = require('../services/printService');

async function handlePrintStatusUpdate(req, res) {
  try {
    const { job_id, status, message, timestamp } = req.body;

    if (!job_id || !status) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request: job_id and status required'
      });
    }

    const validStatuses = ['SUCCESS', 'FAILED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status: must be SUCCESS or FAILED'
      });
    }

    await printService.handlePrintResult(job_id, status, message);

    res.json({
      success: true,
      message: 'Print status updated'
    });
  } catch (error) {
    console.error('Print status update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update print status',
      error: error.message
    });
  }
}

module.exports = {
  handlePrintStatusUpdate
};
