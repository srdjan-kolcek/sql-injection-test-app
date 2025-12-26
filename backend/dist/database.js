"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDatabase = initializeDatabase;
exports.vulnerableLogin = vulnerableLogin;
exports.secureLogin = secureLogin;
exports.vulnerableGetUserData = vulnerableGetUserData;
exports.secureGetUserData = secureGetUserData;
exports.getPool = getPool;
const mysql = require("mysql2/promise");
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'rootpassword',
    database: process.env.DB_NAME || 'security_demo',
    port: parseInt(process.env.DB_PORT || '3306'),
};
let pool;
async function initializeDatabase() {
    try {
        pool = mysql.createPool(dbConfig);
        console.log('✅ Database connection pool initialized');
        const connection = await pool.getConnection();
        console.log('✅ Database connection successful');
        connection.release();
        await setupDatabase();
    }
    catch (error) {
        console.error('❌ Database initialization failed:', error);
        throw error;
    }
}
async function setupDatabase() {
    const connection = await pool.getConnection();
    try {
        await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(100),
        role VARCHAR(20) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        await connection.query(`
      CREATE TABLE IF NOT EXISTS sensitive_data (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        credit_card VARCHAR(16),
        ssn VARCHAR(11),
        secret_notes TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);
        const users = [
            ['admin', 'admin123', 'admin@example.com', 'admin'],
            ['john_doe', 'password123', 'john@example.com', 'user'],
            ['jane_smith', 'secure456', 'jane@example.com', 'user'],
            ['attacker', 'hacker123', 'attacker@evil.com', 'user']
        ];
        for (const [username, password, email, role] of users) {
            await connection.query('INSERT IGNORE INTO users (username, password, email, role) VALUES (?, ?, ?, ?)', [username, password, email, role]);
        }
        await connection.query(`
      INSERT IGNORE INTO sensitive_data (user_id, credit_card, ssn, secret_notes)
      SELECT id, '4532123456789012', '123-45-6789', 'Tajni pristupni kod: ALPHA-BRAVO-123'
      FROM users WHERE username = 'admin'
    `);
        await connection.query(`
      INSERT IGNORE INTO sensitive_data (user_id, credit_card, ssn, secret_notes)
      SELECT id, '5412345678901234', '987-65-4321', 'Lozinka za banku: SecureBank2024'
      FROM users WHERE username = 'john_doe'
    `);
        console.log('✅ Database tables and test data initialized');
    }
    catch (error) {
        console.error('❌ Database setup failed:', error);
        throw error;
    }
    finally {
        connection.release();
    }
}
async function vulnerableLogin(username, password) {
    const connection = await pool.getConnection();
    try {
        const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
        console.log('🔓 RANJIVI QUERY:', query);
        const [rows] = await connection.query(query);
        return rows[0] || null;
    }
    catch (error) {
        console.error('Vulnerable login error:', error);
        throw error;
    }
    finally {
        connection.release();
    }
}
async function secureLogin(username, password) {
    const connection = await pool.getConnection();
    try {
        const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
        console.log('🔒 SIGURNI QUERY:', query);
        console.log('🔒 PARAMETRI:', [username, password]);
        const [rows] = await connection.query(query, [username, password]);
        return rows[0] || null;
    }
    catch (error) {
        console.error('Secure login error:', error);
        throw error;
    }
    finally {
        connection.release();
    }
}
async function vulnerableGetUserData(userId) {
    const connection = await pool.getConnection();
    try {
        const query = `SELECT username, email FROM users WHERE id = ${userId}`;
        console.log('🔓 RANJIVI QUERY:', query);
        const [rows] = await connection.query(query);
        return rows;
    }
    catch (error) {
        console.error('Vulnerable get user data error:', error);
        throw error;
    }
    finally {
        connection.release();
    }
}
async function secureGetUserData(userId) {
    const connection = await pool.getConnection();
    try {
        if (!Number.isInteger(userId) || userId < 1) {
            throw new Error('Invalid user ID');
        }
        const query = 'SELECT username, email FROM users WHERE id = ?';
        console.log('🔒 SIGURNI QUERY:', query);
        const [rows] = await connection.query(query, [userId]);
        return rows;
    }
    catch (error) {
        console.error('Secure get user data error:', error);
        throw error;
    }
    finally {
        connection.release();
    }
}
function getPool() {
    return pool;
}
//# sourceMappingURL=database.js.map