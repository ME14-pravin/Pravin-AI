CREATE TABLE IF NOT EXISTS order_timeline (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    event_type ENUM(
        'WEBHOOK_RECEIVED',
        'RULE_EVALUATED',
        'PDF_GENERATED',
        'PRINT_TRIGGERED',
        'PRINT_RESULT',
        'ORDER_IGNORED',
        'ORDER_UNIGNORED',
        'ORDER_CANCELLED',
        'PRINT_CANCELLED',
        'PRINTER_VALIDATION_FAILED',
        'MANUAL_PRINT_TRIGGERED'
    ) NOT NULL,
    department ENUM('dm', 'confectionery', 'design') DEFAULT NULL,
    status VARCHAR(20) DEFAULT NULL,
    message TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_order_id (order_id),
    INDEX idx_event_type (event_type),
    INDEX idx_timestamp (timestamp),
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
