const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const app = express();
const PORT = 3000;
const JWT_SECRET = 'ctf_secret_2024';

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Подключение к MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'ctf_platform',
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.error('❌ MySQL connection error:', err);
        console.log('\n⚠️  Проверьте:');
        console.log('1. MAMP запущен');
        console.log('2. База данных "ctf_platform" существует');
        return;
    }
    console.log('✅ Connected to MySQL');
    
    // Проверяем, есть ли демо-задания
    checkAndAddDemoChallenges();
});

// Функция для проверки и добавления демо-заданий
function checkAndAddDemoChallenges() {
    db.query(`SELECT COUNT(*) as count FROM challenges`, (err, result) => {
        if (err) {
            console.error('❌ Ошибка проверки заданий:', err);
            startServer();
            return;
        }
        
        // result[0] существует? Проверяем
        if (result && result[0] && result[0].count === 0) {
            console.log('📚 Добавляем демо-задания...');
            
            // Получаем ID категорий
            db.query(`SELECT id, name FROM categories`, (err, categories) => {
                if (err || !categories) {
                    console.error('❌ Ошибка получения категорий');
                    startServer();
                    return;
                }
                
                const catMap = {};
                categories.forEach(cat => {
                    catMap[cat.name] = cat.id;
                });
                
                const challenges = [
                    ['SQL Injection 101', 'Найдите флаг через SQL инъекцию. Подсказка: \' OR 1=1 --', catMap['Web'], 100, 'flag{sql_injection_is_easy}', '', 'admin', 'easy'],
                    ['Buffer Overflow', 'Переполните буфер. nc ctf.local 1337', catMap['PWN'], 200, 'flag{buffer_overflow_master}', 'exploit.py', 'admin', 'hard'],
                    ['RSA Crack', 'Расшифруйте: n=323, e=17, c=123', catMap['Crypto'], 150, 'flag{rsa_is_fun}', '', 'admin', 'medium'],
                    ['Hidden Metadata', 'Найдите флаг в метаданных', catMap['Forensics'], 120, 'flag{metadata_hunter}', 'image.jpg', 'admin', 'medium'],
                    ['Stegano Secret', 'Флаг в LSB изображения', catMap['Stegano'], 130, 'flag{steganography_rocks}', 'secret.png', 'admin', 'easy']
                ];
                
                let inserted = 0;
                challenges.forEach(ch => {
                    if (ch[2]) { // Проверяем, что категория найдена
                        db.query(`
                            INSERT INTO challenges 
                            (title, description, category_id, points, flag, files, author, difficulty) 
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                        `, ch, (err) => {
                            if (err) console.error('Ошибка добавления задания:', err);
                            else inserted++;
                            
                            if (inserted === challenges.length) {
                                console.log('✅ Демо-задания добавлены');
                                startServer();
                            }
                        });
                    } else {
                        inserted++;
                        if (inserted === challenges.length) {
                            startServer();
                        }
                    }
                });
                
                if (challenges.length === 0) {
                    startServer();
                }
            });
        } else {
            console.log(`📚 В базе уже есть ${result[0].count} заданий`);
            startServer();
        }
    });
}

// ==================== MIDDLEWARE ====================
function authenticateToken(req, res, next) {
    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch(e) {
        res.status(401).json({ error: 'Недействительный токен' });
    }
}

function isAdmin(req, res, next) {
    if (!req.user.isAdmin) {
        return res.status(403).json({ error: 'Доступ запрещен. Требуются права администратора' });
    }
    next();
}

// ==================== API ENDPOINTS ====================

// Регистрация
// Регистрация - обновленная версия с username
app.post('/api/register', (req, res) => {
    const { email, password, username } = req.body;
    
    console.log('📝 Регистрация:', { email, username });
    
    // Проверка обязательных полей
    if (!email || !password || !username) {
        return res.status(400).json({ error: 'Все поля обязательны: email, пароль и никнейм' });
    }
    
    if (password.length < 4) {
        return res.status(400).json({ error: 'Пароль должен быть минимум 4 символа' });
    }
    
    if (username.length < 3) {
        return res.status(400).json({ error: 'Никнейм должен быть минимум 3 символа' });
    }
    
    // Проверка на допустимые символы в username
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return res.status(400).json({ error: 'Никнейм может содержать только буквы, цифры и underscore' });
    }
    
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    // Проверяем, не заняты ли email или username
    db.query(
        `SELECT id FROM users WHERE email = ? OR username = ?`,
        [email, username],
        (err, existing) => {
            if (err) {
                console.error('DB error:', err);
                return res.status(500).json({ error: 'Ошибка базы данных' });
            }
            
            if (existing && existing.length > 0) {
                const isEmailTaken = existing.some(u => u.email === email);
                if (isEmailTaken) {
                    return res.status(400).json({ error: 'Email уже зарегистрирован' });
                }
                return res.status(400).json({ error: 'Никнейм уже занят' });
            }
            
            // Создаем пользователя
            db.query(
                `INSERT INTO users (email, password_hash, username) VALUES (?, ?, ?)`,
                [email, hashedPassword, username],
                (err, result) => {
                    if (err) {
                        console.error('Insert error:', err);
                        return res.status(500).json({ error: 'Ошибка при создании пользователя' });
                    }
                    
                    console.log('✅ Зарегистрирован:', { email, username, id: result.insertId });
                    res.json({ success: true, message: 'Регистрация успешна!' });
                }
            );
        }
    );
});

// Логин
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    db.query(`SELECT * FROM users WHERE email = ?`, [email], (err, users) => {
        if (err || !users || users.length === 0) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        const user = users[0];
        if (!bcrypt.compareSync(password, user.password_hash)) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        if (!user.is_active) {
            return res.status(403).json({ error: 'Аккаунт заблокирован' });
        }
        
        // Обновляем last_login
        db.query(`UPDATE users SET last_login = NOW() WHERE id = ?`, [user.id]);
        
        const token = jwt.sign(
            { id: user.id, email: user.email, isAdmin: user.is_admin === 1 },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                isAdmin: user.is_admin === 1,
                avatar_url: user.avatar_url,
                bio: user.bio,
                country: user.country,
                team: user.team,
                total_points: user.total_points,
                solved_count: user.solved_count
            }
        });
    });
});

// Получить профиль пользователя
app.get('/api/user/profile', authenticateToken, (req, res) => {
    db.query(
        `SELECT id, email, username, avatar_url, bio, country, team, total_points, solved_count, 
                theme, notifications_enabled, created_at, last_login
         FROM users WHERE id = ?`,
        [req.user.id],
        (err, users) => {
            if (err || !users || users.length === 0) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }
            res.json(users[0]);
        }
    );
});

// Обновить профиль
app.put('/api/user/profile', authenticateToken, (req, res) => {
    const { username, bio, country, team, avatar_url, theme, notifications_enabled } = req.body;
    
    db.query(
        `UPDATE users SET 
            username = COALESCE(?, username),
            bio = COALESCE(?, bio),
            country = COALESCE(?, country),
            team = COALESCE(?, team),
            avatar_url = COALESCE(?, avatar_url),
            theme = COALESCE(?, theme),
            notifications_enabled = COALESCE(?, notifications_enabled)
         WHERE id = ?`,
        [username, bio, country, team, avatar_url, theme, notifications_enabled, req.user.id],
        (err) => {
            if (err) return res.status(500).json({ error: 'Ошибка обновления' });
            res.json({ success: true, message: 'Профиль обновлен' });
        }
    );
});

// Получить все задания
app.get('/api/challenges', (req, res) => {
    db.query(`
        SELECT c.*, cat.name as category_name, cat.color as category_color
        FROM challenges c 
        JOIN categories cat ON c.category_id = cat.id
        WHERE c.is_active = 1 AND c.is_archived = 0
        ORDER BY cat.sort_order, c.points ASC
    `, (err, challenges) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Ошибка загрузки' });
        }
        res.json(challenges || []);
    });
});

// Получить категории
app.get('/api/categories', (req, res) => {
    db.query(`SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order`, (err, categories) => {
        res.json(categories || []);
    });
});

// Отправить флаг
app.post('/api/submit', authenticateToken, (req, res) => {
    const { challengeId, flag } = req.body;
    const userId = req.user.id;
    
    // Проверяем, не решено ли уже
    db.query(
        `SELECT * FROM solved_challenges WHERE user_id = ? AND challenge_id = ?`,
        [userId, challengeId],
        (err, existing) => {
            if (err) return res.status(500).json({ error: 'Ошибка проверки' });
            
            if (existing && existing.length > 0) {
                return res.json({ success: false, message: 'Вы уже решили это задание!' });
            }
            
            // Получаем задание
            db.query(`SELECT * FROM challenges WHERE id = ?`, [challengeId], (err, challenges) => {
                if (err || !challenges || challenges.length === 0) {
                    return res.json({ success: false, message: 'Задание не найдено' });
                }
                
                const challenge = challenges[0];
                const isCorrect = flag.trim().toLowerCase() === challenge.flag.toLowerCase();
                
                if (!isCorrect) {
                    return res.json({ success: false, message: 'Неверный флаг!' });
                }
                
                // Записываем решение
                db.query(
                    `INSERT INTO solved_challenges (user_id, challenge_id, flag_submitted, points_awarded, ip_address, user_agent) 
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [userId, challengeId, flag, challenge.points, req.ip, req.headers['user-agent']],
                    (err) => {
                        if (err) return res.status(500).json({ error: 'Ошибка записи' });
                        
                        // Обновляем статистику пользователя
                        db.query(`
                            UPDATE users 
                            SET total_points = (
                                SELECT COALESCE(SUM(points_awarded), 0) 
                                FROM solved_challenges 
                                WHERE user_id = ?
                            ),
                            solved_count = (
                                SELECT COUNT(*) 
                                FROM solved_challenges 
                                WHERE user_id = ?
                            )
                            WHERE id = ?
                        `, [userId, userId, userId]);
                        
                        // Обновляем solves_count задания
                        db.query(
                            `UPDATE challenges SET solves_count = solves_count + 1 WHERE id = ?`,
                            [challengeId]
                        );
                        
                        res.json({ success: true, message: `Поздравляем! +${challenge.points} очков!` });
                    }
                );
            });
        }
    );
});

// Получить статистику пользователя
app.get('/api/user/stats', authenticateToken, (req, res) => {
    db.query(`
        SELECT total_points, solved_count 
        FROM users WHERE id = ?
    `, [req.user.id], (err, stats) => {
        
        db.query(`
            SELECT sc.*, c.title, c.points, cat.name as category_name, c.difficulty
            FROM solved_challenges sc
            JOIN challenges c ON sc.challenge_id = c.id
            JOIN categories cat ON c.category_id = cat.id
            WHERE sc.user_id = ?
            ORDER BY sc.submitted_at DESC
        `, [req.user.id], (err, history) => {
            res.json({
                stats: (stats && stats[0]) || { total_points: 0, solved_count: 0 },
                history: history || []
            });
        });
    });
});

// Таблица лидеров
app.get('/api/leaderboard', (req, res) => {
    db.query(`
        SELECT id, username, email, total_points, solved_count, avatar_url, country, team
        FROM users
        WHERE is_active = 1 AND is_admin = 0
        ORDER BY total_points DESC, solved_count DESC
        LIMIT 50
    `, (err, leaderboard) => {
        res.json(leaderboard || []);
    });
});

// ==================== АДМИН ПАНЕЛЬ ====================

// Получить всех пользователей
app.get('/api/admin/users', authenticateToken, isAdmin, (req, res) => {
    db.query(`
        SELECT u.*, COUNT(s.id) as solved_count, COALESCE(SUM(c.points), 0) as total_points
        FROM users u
        LEFT JOIN solved_challenges s ON u.id = s.user_id
        LEFT JOIN challenges c ON s.challenge_id = c.id
        GROUP BY u.id
        ORDER BY u.created_at DESC
    `, (err, users) => {
        res.json(users || []);
    });
});

// Добавить задание (админ)
app.post('/api/admin/challenges', authenticateToken, isAdmin, (req, res) => {
    const { title, description, category_id, points, flag, files, hint, difficulty, author } = req.body;
    
    db.query(
        `INSERT INTO challenges (title, description, category_id, points, flag, files, hint, difficulty, author) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, description, category_id, points, flag, files || '', hint || '', difficulty || 'medium', author || 'admin'],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: result.insertId });
        }
    );
});

// Удалить задание
app.delete('/api/admin/challenges/:id', authenticateToken, isAdmin, (req, res) => {
    db.query(`DELETE FROM challenges WHERE id = ?`, [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// ==================== ЗАПУСК СЕРВЕРА ====================
function startServer() {
    app.listen(PORT, () => {
        console.log('');
        console.log('==================================================');
        console.log('✅ CTF SERVER IS RUNNING!');
        console.log('==================================================');
        console.log(`📍 URL: http://localhost:${PORT}`);
        console.log('👑 Admin: admin@ctf.com');
        console.log('🔑 Password: admin123');
        console.log('💾 Database: MySQL (MAMP)');
        console.log('==================================================');
        console.log('');
    });
}