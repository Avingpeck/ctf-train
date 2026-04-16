// db.js - Подключение к MySQL
const mysql = require('mysql2');
require('dotenv').config();

// Создаем пул соединений (рекомендуемый способ)
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'ctf_platform',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Преобразуем в промисы для удобства
const promisePool = pool.promise();

// Функция для проверки подключения
async function testConnection() {
    try {
        const [rows] = await promisePool.query('SELECT 1 + 1 AS result');
        console.log('✅ MySQL подключен успешно!');
        return true;
    } catch (error) {
        console.error('❌ Ошибка подключения к MySQL:', error.message);
        return false;
    }
}

// Функция для инициализации таблиц
async function initDatabase() {
    try {
        // Создаем таблицу users
        await promisePool.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                username VARCHAR(100) UNIQUE NOT NULL,
                is_admin BOOLEAN DEFAULT 0,
                is_active BOOLEAN DEFAULT 1,
                total_points INT DEFAULT 0,
                solved_count INT DEFAULT 0,
                avatar_url TEXT,
                bio TEXT,
                country VARCHAR(100),
                team VARCHAR(100),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_login DATETIME,
                last_active DATETIME,
                theme VARCHAR(20) DEFAULT 'dark',
                notifications_enabled BOOLEAN DEFAULT 1,
                INDEX idx_email (email),
                INDEX idx_username (username),
                INDEX idx_points (total_points DESC)
            )
        `);

        // Создаем таблицу categories
        await promisePool.execute(`
            CREATE TABLE IF NOT EXISTS categories (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(50) UNIQUE NOT NULL,
                description TEXT,
                color VARCHAR(20),
                sort_order INT DEFAULT 0,
                is_active BOOLEAN DEFAULT 1
            )
        `);

        // Вставляем категории если их нет
        await promisePool.execute(`
            INSERT IGNORE INTO categories (name, description, sort_order) VALUES 
                ('Web', 'Веб-уязвимости', 1),
                ('Pwn', 'Эксплуатация бинарных файлов', 2),
                ('Reverse', 'Реверс-инжиниринг', 3),
                ('Crypto', 'Криптография', 4),
                ('Forensics', 'Компьютерная криминалистика', 5),
                ('OSINT', 'Открытые источники данных', 6),
                ('Stegano', 'Стеганография', 7),
                ('Misc', 'Разное', 8)
        `);

        // Создаем таблицу challenges
        await promisePool.execute(`
            CREATE TABLE IF NOT EXISTS challenges (
                id INT PRIMARY KEY AUTO_INCREMENT,
                title VARCHAR(200) NOT NULL,
                description TEXT NOT NULL,
                category_id INT NOT NULL,
                points INT NOT NULL,
                flag VARCHAR(255) NOT NULL,
                files TEXT,
                hint TEXT,
                author VARCHAR(100),
                difficulty ENUM('easy', 'medium', 'hard', 'insane') DEFAULT 'medium',
                link TEXT,
                is_active BOOLEAN DEFAULT 1,
                is_archived BOOLEAN DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
                INDEX idx_category (category_id),
                INDEX idx_active (is_active)
            )
        `);

        // Создаем таблицу solved_challenges
        await promisePool.execute(`
            CREATE TABLE IF NOT EXISTS solved_challenges (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                challenge_id INT NOT NULL,
                flag_submitted VARCHAR(255),
                points_awarded INT NOT NULL,
                submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                ip_address VARCHAR(45),
                user_agent TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (challenge_id) REFERENCES challenges(id) ON DELETE CASCADE,
                UNIQUE KEY unique_solve (user_id, challenge_id),
                INDEX idx_user (user_id),
                INDEX idx_challenge (challenge_id),
                INDEX idx_date (submitted_at DESC)
            )
        `);

        console.log('✅ Все таблицы созданы/проверены');
        return true;
    } catch (error) {
        console.error('❌ Ошибка инициализации БД:', error);
        return false;
    }
}

module.exports = { pool: promisePool, testConnection, initDatabase };