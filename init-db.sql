-- =========================================
-- SQL INJECTION DEMO - Database Setup
-- =========================================
-- NAPOMENA: Ova baza sadrži test podatke za edukativne svrhe
-- NE KORISTITI U PRODUKCIJI!

USE security_demo;

-- =========================================
-- Kreiranje tabela
-- =========================================

-- Tabela korisnika
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabela osjetljivih podataka
CREATE TABLE IF NOT EXISTS sensitive_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    credit_card VARCHAR(16),
    ssn VARCHAR(11),
    secret_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabela logova (za demonstraciju)
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100),
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================
-- Unos test podataka
-- =========================================

-- Korisnici
INSERT INTO users (username, password, email, role) VALUES
    ('admin', 'admin123', 'admin@example.com', 'admin'),
    ('john_doe', 'password123', 'john@example.com', 'user'),
    ('jane_smith', 'secure456', 'jane@example.com', 'user'),
    ('attacker', 'hacker123', 'attacker@evil.com', 'user'),
    ('test_user', 'test123', 'test@example.com', 'user')
ON DUPLICATE KEY UPDATE username=username;

-- Osjetljivi podaci (za demonstraciju UNION napada)
INSERT INTO sensitive_data (user_id, credit_card, ssn, secret_notes)
SELECT 
    u.id,
    '4532123456789012',
    '123-45-6789',
    'Tajni pristupni kod: ALPHA-BRAVO-123. Pristup sefu: 4-8-15-16-23-42'
FROM users u WHERE u.username = 'admin'
ON DUPLICATE KEY UPDATE user_id=user_id;

INSERT INTO sensitive_data (user_id, credit_card, ssn, secret_notes)
SELECT 
    u.id,
    '5412345678901234',
    '987-65-4321',
    'Lozinka za banku: SecureBank2024. PIN: 9876'
FROM users u WHERE u.username = 'john_doe'
ON DUPLICATE KEY UPDATE user_id=user_id;

INSERT INTO sensitive_data (user_id, credit_card, ssn, secret_notes)
SELECT 
    u.id,
    '6011123456789012',
    '555-55-5555',
    'VPN pristup: vpn.company.com user: jsmith pass: Jane@2024'
FROM users u WHERE u.username = 'jane_smith'
ON DUPLICATE KEY UPDATE user_id=user_id;

-- =========================================
-- Kreiranje dodatnih database korisnika
-- (Demonstracija principa najmanjih privilegija)
-- =========================================

-- Read-only korisnik
CREATE USER IF NOT EXISTS 'readonly_user'@'%' IDENTIFIED BY 'readonly_pass';
GRANT SELECT ON security_demo.users TO 'readonly_user'@'%';
FLUSH PRIVILEGES;

-- Limited korisnik (samo osnovne operacije)
CREATE USER IF NOT EXISTS 'app_user'@'%' IDENTIFIED BY 'app_pass';
GRANT SELECT, INSERT, UPDATE ON security_demo.users TO 'app_user'@'%';
GRANT SELECT ON security_demo.audit_logs TO 'app_user'@'%';
-- NAMERNO NE DAJEMO pristup sensitive_data tabeli!
FLUSH PRIVILEGES;

-- =========================================
-- Test upiti za demonstraciju
-- =========================================

-- Normalan upit
-- SELECT * FROM users WHERE username = 'admin' AND password = 'admin123';

-- SQL Injection - OR bypass
-- SELECT * FROM users WHERE username = 'admin' OR '1'='1' AND password = 'bilo šta';

-- SQL Injection - Comment bypass
-- SELECT * FROM users WHERE username = 'admin'--' AND password = 'bilo šta';

-- SQL Injection - UNION attack
-- SELECT username, email FROM users WHERE id = 1 
-- UNION SELECT credit_card, ssn FROM sensitive_data;

-- =========================================
-- View-ovi za reporting (opciono)
-- =========================================

CREATE OR REPLACE VIEW user_summary AS
SELECT 
    u.id,
    u.username,
    u.email,
    u.role,
    COUNT(al.id) as login_count
FROM users u
LEFT JOIN audit_logs al ON u.id = al.user_id AND al.action = 'login'
GROUP BY u.id, u.username, u.email, u.role;

-- =========================================
-- Informacije o bazi
-- =========================================

SELECT 
    'Database initialized successfully!' as Status,
    COUNT(*) as Total_Users
FROM users;

SELECT 
    'Sensitive data records:' as Info,
    COUNT(*) as Count
FROM sensitive_data;

-- Prikaz strukture
SHOW TABLES;

-- =========================================
-- Kraj
-- =========================================
