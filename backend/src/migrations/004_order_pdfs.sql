CREATE TABLE IF NOT EXISTS order_pdfs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    department ENUM('dm', 'confectionery', 'design') NOT NULL,
    template_type ENUM('standard', 'reprint', 'reprint-cancellation') NOT NULL DEFAULT 'standard',
    pdf_path VARCHAR(500) NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE INDEX idx_order_dept_template (order_id, department, template_type),
    INDEX idx_order_id (order_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
