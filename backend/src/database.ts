import * as mysql from 'mysql2/promise';

/**
 * DATABASE KONFIGURACIJA
 * Ovaj modul sadrži dve verzije database operacija:
 * 1. RANJIVA verzija - direktna konkatenacija SQL-a (NE KORISTITI U PRODUKCIJI!)
 * 2. SIGURNA verzija - prepared statements (PREPORUČENO)
 */

// Konfiguracija konekcije
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpassword',
  database: process.env.DB_NAME || 'security_demo',
  port: parseInt(process.env.DB_PORT || '3306'),
};

// Pool konekcija za bolje performanse
let pool: mysql.Pool;

export async function initializeDatabase() {
  try {
    // Kreiranje pool-a konekcija
    pool = mysql.createPool(dbConfig);
    
    console.log('✅ Database connection pool initialized');
    
    // Testiranje konekcije
    const connection = await pool.getConnection();
    console.log('✅ Database connection successful');
    connection.release();
    
    // Kreiranje tabela i inicijalizacija podataka
    await setupDatabase();
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

async function setupDatabase() {
  const connection = await pool.getConnection();
  
  try {
    // Kreiranje tabele korisnika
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
    
    // Kreiranje tabele osjetljivih podataka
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
    
    // Unos test podataka
    const users = [
      ['admin', 'admin123', 'admin@example.com', 'admin'],
      ['john_doe', 'password123', 'john@example.com', 'user'],
      ['jane_smith', 'secure456', 'jane@example.com', 'user'],
      ['attacker', 'hacker123', 'attacker@evil.com', 'user']
    ];
    
    for (const [username, password, email, role] of users) {
      await connection.query(
        'INSERT IGNORE INTO users (username, password, email, role) VALUES (?, ?, ?, ?)',
        [username, password, email, role]
      );
    }
    
    // Unos osjetljivih podataka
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
    
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * ⚠️ RANJIVA FUNKCIJA - SQL INJECTION ⚠️
 * 
 * PROBLEM: Direktna konkatenacija korisničkog inputa u SQL query
 * RANJIVOST: Napadač može injektovati proizvoljan SQL kod
 * 
 * PRIMER NAPADA:
 * username: admin' OR '1'='1
 * password: bilo šta
 * 
 * REZULTUJUĆI SQL:
 * SELECT * FROM users WHERE username = 'admin' OR '1'='1' AND password = 'bilo šta'
 * 
 * OBJAŠNJENJE:
 * - '1'='1' je uvek TRUE
 * - OR operator vraća TRUE ako je bilo koji uslov TRUE
 * - Napadač zaobilazi autentifikaciju bez potrebe za lozinkom
 */
export async function vulnerableLogin(username: string, password: string) {
  const connection = await pool.getConnection();
  
  try {
    // ⚠️ OPASNO: Direktna string konkatenacija
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    console.log('🔓 RANJIVI QUERY:', query);
    
    const [rows] = await connection.query(query);
    
    return rows[0] || null;
    
  } catch (error) {
    console.error('Vulnerable login error:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * ✅ SIGURNA FUNKCIJA - PREPARED STATEMENTS ✅
 * 
 * ZAŠTITA: Koristi prepared statements (parametrizovane upite)
 * KAKO RADI:
 * 1. SQL query i podaci se šalju odvojeno
 * 2. Database server tretira parametre kao PODATKE, ne kao kod
 * 3. Specijalni karakteri se automatski escape-uju
 * 
 * PRIMER:
 * username: admin' OR '1'='1
 * password: bilo šta
 * 
 * REZULTAT:
 * Username se tretira kao literal string "admin' OR '1'='1"
 * Nema izvršavanja injektovanog SQL koda
 * Login neuspešan (osim ako postoji korisnik sa tim tačnim username-om)
 */
export async function secureLogin(username: string, password: string) {
  const connection = await pool.getConnection();
  
  try {
    // ✅ SIGURNO: Koristi placeholders (?)
    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    
    console.log('🔒 SIGURNI QUERY:', query);
    console.log('🔒 PARAMETRI:', [username, password]);
    
    const [rows] = await connection.query(query, [username, password]);
    
    return rows[0] || null;
    
  } catch (error) {
    console.error('Secure login error:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * ⚠️ RANJIVA FUNKCIJA - PREUZIMANJE OSJETLJIVIH PODATAKA
 * Demonstrira kako napadač može izvući dodatne podatke pomoću UNION napada
 */
export async function vulnerableGetUserData(userId: string) {
  const connection = await pool.getConnection();
  
  try {
    // ⚠️ OPASNO: Nije validiran input
    const query = `SELECT username, email FROM users WHERE id = ${userId}`;
    
    console.log('🔓 RANJIVI QUERY:', query);
    
    const [rows] = await connection.query(query);
    return rows;
    
  } catch (error) {
    console.error('Vulnerable get user data error:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * ✅ SIGURNA FUNKCIJA - PREUZIMANJE PODATAKA
 */
export async function secureGetUserData(userId: number) {
  const connection = await pool.getConnection();
  
  try {
    // ✅ SIGURNO: Input validation + prepared statement
    if (!Number.isInteger(userId) || userId < 1) {
      throw new Error('Invalid user ID');
    }
    
    const query = 'SELECT username, email FROM users WHERE id = ?';
    
    console.log('🔒 SIGURNI QUERY:', query);
    
    const [rows] = await connection.query(query, [userId]);
    return rows;
    
  } catch (error) {
    console.error('Secure get user data error:', error);
    throw error;
  } finally {
    connection.release();
  }
}

export function getPool() {
  return pool;
}
