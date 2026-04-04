const { BrowserWindow } = require('electron');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const os = require('os');
const config = require('./config');

const activeJobs = new Map();

async function downloadPdf(pdfUrl) {
  const fullUrl = `${config.backendUrl}${pdfUrl}`;
  console.log(`Downloading PDF from: ${fullUrl}`);
  
  const response = await axios.get(fullUrl, {
    responseType: 'arraybuffer'
  });
  
  const tempDir = path.join(os.tmpdir(), 'oma-prints');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  const filename = `print_${Date.now()}.pdf`;
  const filePath = path.join(tempDir, filename);
  
  fs.writeFileSync(filePath, response.data);
  console.log(`PDF saved to: ${filePath}`);
  
  return filePath;
}

async function executePrint(job, onStatusUpdate) {
  const { job_id, printer_name, pdf_url } = job;
  
  console.log(`Starting print job ${job_id} on printer ${printer_name}`);
  
  activeJobs.set(job_id, { status: 'IN-PROGRESS', cancelled: false });
  
  try {
    if (activeJobs.get(job_id)?.cancelled) {
      throw new Error('Job cancelled');
    }

    const pdfPath = await downloadPdf(pdf_url);
    
    if (activeJobs.get(job_id)?.cancelled) {
      fs.unlinkSync(pdfPath);
      throw new Error('Job cancelled');
    }

    const win = BrowserWindow.getAllWindows()[0];
    if (!win) {
      throw new Error('No window available for printing');
    }

    const printWindow = new BrowserWindow({
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true
      }
    });

    await printWindow.loadFile(pdfPath);

    const printResult = await new Promise((resolve, reject) => {
      printWindow.webContents.print(
        {
          silent: true,
          printBackground: true,
          deviceName: printer_name
        },
        (success, failureReason) => {
          printWindow.close();
          
          if (success) {
            resolve({ success: true });
          } else {
            reject(new Error(failureReason || 'Print failed'));
          }
        }
      );
    });

    fs.unlinkSync(pdfPath);

    activeJobs.delete(job_id);
    
    onStatusUpdate({
      job_id,
      status: 'SUCCESS',
      message: 'Printed successfully',
      timestamp: new Date().toISOString()
    });

    console.log(`Print job ${job_id} completed successfully`);

  } catch (error) {
    console.error(`Print job ${job_id} failed:`, error.message);
    
    activeJobs.delete(job_id);
    
    const status = error.message === 'Job cancelled' ? 'CANCELLED' : 'FAILED';
    
    onStatusUpdate({
      job_id,
      status,
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

function cancelJob(jobId) {
  const job = activeJobs.get(jobId);
  if (job) {
    job.cancelled = true;
    console.log(`Job ${jobId} marked for cancellation`);
  }
}

function getActiveJobs() {
  return Array.from(activeJobs.entries()).map(([id, data]) => ({
    job_id: id,
    ...data
  }));
}

module.exports = {
  executePrint,
  cancelJob,
  getActiveJobs
};
