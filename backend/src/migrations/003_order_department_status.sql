CREATE TABLE IF NOT EXISTS order_department_status (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL UNIQUE,
    dm_status ENUM('NA', 'PENDING', 'IN-PROGRESS', 'SUCCESS', 'FAILED') NOT NULL DEFAULT 'PENDING',
    confectionery_status ENUM('NA', 'PENDING', 'IN-PROGRESS', 'SUCCESS', 'FAILED') NOT NULL DEFAULT 'PENDING',
    design_status ENUM('NA', 'PENDING', 'IN-PROGRESS', 'SUCCESS', 'FAILED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_dm_status (dm_status),
    INDEX idx_confectionery_status (confectionery_status),
    INDEX idx_design_status (design_status),
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
