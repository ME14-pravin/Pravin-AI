const Printer = require('../models/Printer');
const printService = require('../services/printService');

async function syncPrinters(req, res) {
  try {
    const { machine_id, printers } = req.body;

    if (!machine_id || !Array.isArray(printers)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request: machine_id and printers array required'
      });
    }

    const result = await Printer.syncPrinters(machine_id, printers);

    printService.notifyFrontend('printers_updated', {
      machine_id,
      synced: result.synced
    });

    res.json({
      success: true,
      message: 'Printers synced successfully',
      data: result
    });
  } catch (error) {
    console.error('Sync printers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync printers',
      error: error.message
    });
  }
}

async function getPrinters(req, res) {
  try {
    const printers = await Printer.findAll();

    res.json({
      success: true,
      data: printers
    });
  } catch (error) {
    console.error('Get printers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch printers',
      error: error.message
    });
  }
}

async function updatePrinterStatus(req, res) {
  try {
    const { machine_id, printer_name, status } = req.body;

    if (!machine_id || !printer_name || !status) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request: machine_id, printer_name, and status required'
      });
    }

    const validStatuses = ['online', 'offline'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status: must be online or offline'
      });
    }

    await Printer.updateStatus(printer_name, machine_id, status);

    printService.notifyFrontend('printers_updated', {
      machine_id,
      printer_name,
      status
    });

    res.json({
      success: true,
      message: 'Printer status updated'
    });
  } catch (error) {
    console.error('Update printer status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update printer status',
      error: error.message
    });
  }
}

async function assignPrinterToDepartment(req, res) {
  try {
    const { printer_id } = req.params;
    const { department } = req.body;

    const validDepartments = ['dm', 'confectionery', 'design', null];
    if (!validDepartments.includes(department)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department'
      });
    }

    const printer = await Printer.findById(printer_id);
    if (!printer) {
      return res.status(404).json({
        success: false,
        message: 'Printer not found'
      });
    }

    await Printer.assignDepartment(printer_id, department);

    printService.notifyFrontend('printers_updated', {
      printer_id,
      assigned_department: department
    });

    res.json({
      success: true,
      message: department ? `Printer assigned to ${department} department` : 'Printer unassigned',
      data: {
        printer_id: parseInt(printer_id, 10),
        printer_name: printer.printer_name,
        assigned_department: department
      }
    });
  } catch (error) {
    console.error('Assign printer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign printer',
      error: error.message
    });
  }
}

async function togglePrinterActive(req, res) {
  try {
    const { printer_id } = req.params;
    const { is_active } = req.body;

    if (typeof is_active !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Invalid request: is_active must be a boolean'
      });
    }

    const printer = await Printer.findById(printer_id);
    if (!printer) {
      return res.status(404).json({
        success: false,
        message: 'Printer not found'
      });
    }

    await Printer.setActive(printer_id, is_active);

    printService.notifyFrontend('printers_updated', {
      printer_id,
      is_active
    });

    res.json({
      success: true,
      message: is_active ? 'Printer activated' : 'Printer deactivated',
      data: {
        printer_id: parseInt(printer_id, 10),
        is_active
      }
    });
  } catch (error) {
    console.error('Toggle printer active error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update printer status',
      error: error.message
    });
  }
}

module.exports = {
  syncPrinters,
  getPrinters,
  updatePrinterStatus,
  assignPrinterToDepartment,
  togglePrinterActive
};
