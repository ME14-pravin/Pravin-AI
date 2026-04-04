import React, { useState, useCallback } from 'react';
import { mockPrinters, mockDepartments } from '../../utils/mockData';
import './SettingsPage.css';

function SettingsPage() {
  const [printers, setPrinters] = useState(mockPrinters);
  const [departments] = useState(mockDepartments);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPrinter, setEditingPrinter] = useState(null);
  const [testingPrinter, setTestingPrinter] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    ipAddress: '',
    port: '9100',
    department: ''
  });

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleAddPrinter = useCallback(() => {
    setFormData({
      name: '',
      ipAddress: '',
      port: '9100',
      department: ''
    });
    setEditingPrinter(null);
    setShowAddModal(true);
  }, []);

  const handleEditPrinter = useCallback((printer) => {
    setFormData({
      name: printer.name,
      ipAddress: printer.ipAddress,
      port: printer.port.toString(),
      department: printer.department
    });
    setEditingPrinter(printer);
    setShowAddModal(true);
  }, []);

  const handleDeletePrinter = useCallback((printerId) => {
    if (window.confirm('Are you sure you want to delete this printer?')) {
      setPrinters(prev => prev.filter(p => p.id !== printerId));
    }
  }, []);

  const handleTestConnection = useCallback(async (printer) => {
    setTestingPrinter(printer.id);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setTestingPrinter(null);
    alert(`Connection test ${printer.status === 'online' ? 'successful' : 'failed'} for ${printer.name}`);
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    
    if (editingPrinter) {
      setPrinters(prev => prev.map(p => {
        if (p.id === editingPrinter.id) {
          return {
            ...p,
            name: formData.name,
            ipAddress: formData.ipAddress,
            port: parseInt(formData.port, 10),
            department: formData.department
          };
        }
        return p;
      }));
    } else {
      const newPrinter = {
        id: `printer-${Date.now()}`,
        name: formData.name,
        ipAddress: formData.ipAddress,
        port: parseInt(formData.port, 10),
        department: formData.department,
        status: 'offline',
        lastSeen: null
      };
      setPrinters(prev => [...prev, newPrinter]);
    }

    setShowAddModal(false);
    setEditingPrinter(null);
    setFormData({
      name: '',
      ipAddress: '',
      port: '9100',
      department: ''
    });
  }, [editingPrinter, formData]);

  const handleCloseModal = useCallback(() => {
    setShowAddModal(false);
    setEditingPrinter(null);
    setFormData({
      name: '',
      ipAddress: '',
      port: '9100',
      department: ''
    });
  }, []);

  const getDepartmentName = (deptId) => {
    const dept = departments.find(d => d.id === deptId);
    return dept ? dept.name : deptId;
  };

  const getDepartmentColor = (deptId) => {
    const dept = departments.find(d => d.id === deptId);
    return dept ? dept.color : '#64748b';
  };

  return (
    <div className="settings-page">
      <div className="settings-page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Configure printers and department assignments</p>
        </div>
      </div>

      <div className="settings-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Printers</h2>
            <p className="section-description">Manage printer connections for KOT printing</p>
          </div>
          <button className="add-printer-btn" onClick={handleAddPrinter}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            Add Printer
          </button>
        </div>

        <div className="printers-grid">
          {printers.map((printer) => (
            <div key={printer.id} className="printer-card">
              <div className="printer-card-header">
                <div className="printer-status-wrapper">
                  <span className={`printer-status-indicator ${printer.status}`}></span>
                  <span className="printer-status-text">{printer.status}</span>
                </div>
                <div className="printer-actions">
                  <button 
                    className="printer-action-btn"
                    onClick={() => handleEditPrinter(printer)}
                    title="Edit printer"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M11.5 2.5L13.5 4.5M2 14L2.5 11.5L11 3L13 5L4.5 13.5L2 14Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  <button 
                    className="printer-action-btn delete"
                    onClick={() => handleDeletePrinter(printer.id)}
                    title="Delete printer"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M2 4H14M5 4V2H11V4M6 7V12M10 7V12M3 4L4 14H12L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div className="printer-card-body">
                <div className="printer-icon">
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M8 12V4H24V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8 24H4V16H28V24H24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8 20H24V28H8V20Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="printer-name">{printer.name}</h3>
                <p className="printer-address">{printer.ipAddress}:{printer.port}</p>
                
                <div 
                  className="printer-department"
                  style={{ 
                    backgroundColor: `${getDepartmentColor(printer.department)}15`,
                    color: getDepartmentColor(printer.department)
                  }}
                >
                  {getDepartmentName(printer.department)}
                </div>
              </div>

              <div className="printer-card-footer">
                <button 
                  className={`test-connection-btn ${testingPrinter === printer.id ? 'testing' : ''}`}
                  onClick={() => handleTestConnection(printer)}
                  disabled={testingPrinter === printer.id}
                >
                  {testingPrinter === printer.id ? (
                    <>
                      <span className="test-spinner"></span>
                      Testing...
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M8 5V8L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      Test Connection
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}

          {printers.length === 0 && (
            <div className="no-printers">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <path d="M12 18V6H36V18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 36H6V24H42V36H36" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 30H36V42H12V30Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <h3>No printers configured</h3>
              <p>Add a printer to start printing KOTs</p>
            </div>
          )}
        </div>
      </div>

      <div className="settings-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Departments</h2>
            <p className="section-description">View department configurations and assigned printers</p>
          </div>
        </div>

        <div className="departments-list">
          {departments.map((dept) => {
            const assignedPrinter = printers.find(p => p.department === dept.id);
            return (
              <div key={dept.id} className="department-item">
                <div className="department-info">
                  <span 
                    className="department-color"
                    style={{ backgroundColor: dept.color }}
                  ></span>
                  <span className="department-name">{dept.name}</span>
                </div>
                <div className="department-printer">
                  {assignedPrinter ? (
                    <span className={`assigned-printer ${assignedPrinter.status}`}>
                      <span className="printer-dot"></span>
                      {assignedPrinter.name}
                    </span>
                  ) : (
                    <span className="no-printer">No printer assigned</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingPrinter ? 'Edit Printer' : 'Add Printer'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="name">Printer Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Kitchen Printer"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="ipAddress">IP Address</label>
                    <input
                      type="text"
                      id="ipAddress"
                      name="ipAddress"
                      value={formData.ipAddress}
                      onChange={handleInputChange}
                      placeholder="192.168.1.100"
                      pattern="^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="port">Port</label>
                    <input
                      type="number"
                      id="port"
                      name="port"
                      value={formData.port}
                      onChange={handleInputChange}
                      placeholder="9100"
                      min="1"
                      max="65535"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="department">Department</label>
                  <select
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select a department</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  {editingPrinter ? 'Save Changes' : 'Add Printer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsPage;
