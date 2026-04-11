CREATE TABLE IF NOT EXISTS order_line_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    shopify_line_item_id VARCHAR(50) DEFAULT NULL,
    title VARCHAR(500) NOT NULL,
    variant_title VARCHAR(255) DEFAULT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    sku VARCHAR(100) DEFAULT NULL,
    product_id VARCHAR(50) DEFAULT NULL,
    variant_id VARCHAR(50) DEFAULT NULL,
    image_url TEXT DEFAULT NULL,
    properties JSON DEFAULT NULL COMMENT 'Line item properties (delivery date, time, etc.)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_order_id (order_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
