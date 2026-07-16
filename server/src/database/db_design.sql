CREATE DATABASE lab360;

use lab360;

CREATE TABLE users (
    user_id         INT AUTO_INCREMENT PRIMARY KEY,
    username        VARCHAR(50)  UNIQUE NOT NULL,
    name            VARCHAR(100) NOT NULL,
    password        VARCHAR(255) NOT NULL,
    role            ENUM('admin','receptionist','lab_technician','doctor') NOT NULL,
    is_active       BOOLEAN DEFAULT TRUE,
    last_login      TIMESTAMP NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE patients (
    patient_id      INT AUTO_INCREMENT PRIMARY KEY,
    mr_number       VARCHAR(20) UNIQUE NOT NULL COMMENT 'CURRENT_TIMESTAMP + Mobile number = MR Number',
    contact_number  VARCHAR(20) DEFAULT NULL,
    name            VARCHAR(100) NOT NULL,
    age             INT NOT NULL,
    gender          ENUM('M','F','O') DEFAULT 'O',
    password        VARCHAR(255) NOT NULL COMMENT 'Computed from last 5 digits reversed',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE lab_categories (
    category_id     INT AUTO_INCREMENT PRIMARY KEY,
    category_name   VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE lab_tests (
    test_id         INT AUTO_INCREMENT PRIMARY KEY,
    test_name       VARCHAR(150) NOT NULL,
    category_id     INT NOT NULL,
    price           DECIMAL(10,2) DEFAULT 0.00,
    description     TEXT,
    FOREIGN KEY (category_id) REFERENCES lab_categories(category_id) ON DELETE RESTRICT
);

CREATE TABLE lab_test_parameters (
    parameter_id        INT AUTO_INCREMENT PRIMARY KEY,
    test_id             INT NOT NULL,
    parameter_key       VARCHAR(50)  NOT NULL COMMENT 'e.g. hemoglobin, rbc_count',
    parameter_label     VARCHAR(100) NOT NULL COMMENT 'Display name for form/PDF',
    data_type           ENUM('text','number','select','boolean') NOT NULL,
    unit                VARCHAR(30),
    reference_range     VARCHAR(100) COMMENT 'e.g. 13.0-17.0 g/dL',
    min_value           DECIMAL(10,2),
    max_value           DECIMAL(10,2),
    options             TEXT COMMENT 'JSON array for select dropdowns',
    is_required         BOOLEAN DEFAULT TRUE,
    display_order       INT DEFAULT 0,
    
    UNIQUE KEY uk_test_param (test_id, parameter_key),
    FOREIGN KEY (test_id) REFERENCES lab_tests(test_id) ON DELETE CASCADE
);

CREATE TABLE referring_doctors (
    doctor_id       INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    qualification   VARCHAR(100),
    phone           VARCHAR(20),
    email           VARCHAR(100),
    address         TEXT,
    commission_rate DECIMAL(5,2) DEFAULT 0.00 COMMENT 'Percentage',
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE lab_orders (
    order_id        INT AUTO_INCREMENT PRIMARY KEY,
    patient_id      INT NOT NULL,
    created_by      INT NOT NULL,
    order_date      DATETIME DEFAULT CURRENT_TIMESTAMP,
    status          ENUM('pending','completed','cancelled') DEFAULT 'pending',
    total_amount    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    discount_amount     DECIMAL(10,2) DEFAULT 0.00,
    paid_amount         DECIMAL(10,2) DEFAULT 0.00,
    payment_status      ENUM('pending','partial','paid','refunded') DEFAULT 'pending',
    notes           TEXT,
    referring_doctor INT NOT NULL,
    
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
    FOREIGN KEY (referring_doctor) REFERENCES referring_doctors(doctor_id),
    FOREIGN KEY (created_by) REFERENCES users(user_id)
);

CREATE TABLE lab_order_tests (
    order_test_id   INT AUTO_INCREMENT PRIMARY KEY,
    order_id        INT NOT NULL,
    test_id         INT NOT NULL,
    status          ENUM('pending','completed') DEFAULT 'pending',
    
    UNIQUE KEY uk_order_test (order_id, test_id),
    FOREIGN KEY (order_id) REFERENCES lab_orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (test_id) REFERENCES lab_tests(test_id)
);

CREATE TABLE lab_test_results (
    result_id       INT AUTO_INCREMENT PRIMARY KEY,
    order_test_id   INT NOT NULL,
    parameter_id        INT NOT NULL,
    value           VARCHAR(255) NOT NULL,
    notes           TEXT,
    entered_by      INT NOT NULL,
    entered_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY uk_result (order_test_id, parameter_id),
    FOREIGN KEY (order_test_id) REFERENCES lab_order_tests(order_test_id) ON DELETE CASCADE,
    FOREIGN KEY (parameter_id) REFERENCES lab_test_parameters(parameter_id),
    FOREIGN KEY (entered_by) REFERENCES users(user_id)
);

CREATE TABLE server_logs (
    log_id          INT AUTO_INCREMENT PRIMARY KEY,
    timestamp       DATETIME DEFAULT CURRENT_TIMESTAMP,
    endpoint        VARCHAR(255) NOT NULL,
    http_method     VARCHAR(10) NOT NULL,
    ip_address      VARCHAR(45) NOT NULL,
    user_agent      VARCHAR(500) COMMENT 'Contains device, browser, OS info',
    user_id         INT NULL,
    request_data    TEXT COMMENT 'Optional JSON of request body',
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_timestamp (timestamp),
    INDEX idx_ip (ip_address),
    INDEX idx_user (user_id)
);
