-- InventraXX MySQL Database Schema

CREATE DATABASE IF NOT EXISTS inventraxx;
USE inventraxx;

-- 1. Suppliers Table
CREATE TABLE IF NOT EXISTS suppliers (
    supplier_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    status ENUM('Active', 'Inactive') DEFAULT 'Active'
);

-- 2. Products Table
CREATE TABLE IF NOT EXISTS products (
    product_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    supplier_id VARCHAR(50),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id) ON DELETE SET NULL
);

-- 3. Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
    alert_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(50),
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    order_id VARCHAR(50) PRIMARY KEY,
    product_id VARCHAR(50),
    customer_name VARCHAR(255),
    quantity INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Pending', 'Processing', 'Completed') DEFAULT 'Pending',
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE SET NULL
);

-- 5. Trigger: Low Stock Alert
-- When a product is inserted or updated and stock < 10, insert an alert.
DELIMITER //

DROP TRIGGER IF EXISTS after_product_update //
CREATE TRIGGER after_product_update
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
    IF NEW.stock_quantity < 10 AND OLD.stock_quantity >= 10 THEN
        INSERT INTO alerts (product_id, message) 
        VALUES (NEW.product_id, CONCAT('Low stock alert: Only ', NEW.stock_quantity, ' remaining for ', NEW.name));
    END IF;
    
    IF NEW.stock_quantity = 0 AND OLD.stock_quantity > 0 THEN
        INSERT INTO alerts (product_id, message) 
        VALUES (NEW.product_id, CONCAT('CRITICAL: Out of stock for ', NEW.name));
    END IF;
END //

DROP TRIGGER IF EXISTS after_product_insert //
CREATE TRIGGER after_product_insert
AFTER INSERT ON products
FOR EACH ROW
BEGIN
    IF NEW.stock_quantity < 10 THEN
        INSERT INTO alerts (product_id, message) 
        VALUES (NEW.product_id, CONCAT('Low stock alert: Only ', NEW.stock_quantity, ' inserted for ', NEW.name));
    END IF;
END //

-- 6. Stored Procedure: Restock Product
DROP PROCEDURE IF EXISTS Restock_Product //
CREATE PROCEDURE Restock_Product(IN p_id VARCHAR(50), IN add_amount INT)
BEGIN
    UPDATE products 
    SET stock_quantity = stock_quantity + add_amount 
    WHERE product_id = p_id;
END //

DELIMITER ;

-- Insert Dummy Data for Demo (So UI isn't completely empty initially)
INSERT IGNORE INTO suppliers (supplier_id, name, contact, email, phone, status) VALUES 
('SUP-01', 'TechVision Inc.', 'Sarah Connor', 'sarah@techvision.com', '+1 555-0101', 'Active'),
('SUP-02', 'KeyTronix', 'John Smith', 'john@keytronix.co', '+1 555-0102', 'Active');

INSERT IGNORE INTO products (product_id, name, category, price, stock_quantity, supplier_id) VALUES 
('PRD-001', 'Nexus VR Headset', 'Electronics', 299.99, 45, 'SUP-01'),
('PRD-002', 'Quantum Mechanical Keyboard', 'Accessories', 149.50, 8, 'SUP-02'),
('PRD-003', 'Neural Link Hub', 'Electronics', 129.99, 0, 'SUP-01');

INSERT IGNORE INTO orders (order_id, product_id, customer_name, quantity, total_price, status) VALUES 
('ORD-1001', 'PRD-001', 'Acme Corp', 4, 1199.96, 'Completed'),
('ORD-1002', 'PRD-002', 'Stark Industries', 3, 448.50, 'Processing');
