CREATE TABLE IF NOT EXISTS printers (
    printer_id INT AUTO_INCREMENT PRIMARY KEY,
    printer_name VARCHAR(255) NOT NULL,
    machine_id VARCHAR(255) NOT NULL COMMENT 'Machine where the printer is connected',
    status ENUM('online', 'offline') NOT NULL DEFAULT 'offline',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    assigned_department ENUM('dm', 'confectionery', 'design') DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE INDEX idx_printer_machine (printer_name, machine_id),
    INDEX idx_assigned_department (assigned_department),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
