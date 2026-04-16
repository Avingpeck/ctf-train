// Главный файл приложения
async function renderApp() {
    if (!currentUser) {
        renderAuth();
    } else if (currentUser.isAdmin) {
        await renderAdminPanel();
    } else {
        await renderUserPanel();
    }
}

async function renderUserPanel() {
    await loadChallenges();
    const stats = await getUserStats();
    const solvedIds = stats.history.map(h => h.challenge_id);
    localStorage.setItem('solvedIds', JSON.stringify(solvedIds));
    
    const totalPoints = stats.stats.total_points;
    const solvedCount = stats.stats.solved_count;
    const totalChallenges = challenges.length;
    const accuracy = totalChallenges > 0 ? ((solvedCount / totalChallenges) * 100).toFixed(1) : 0;

    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="navbar">
            <div class="logo">🛡️ CTF Arena</div>
            <div class="nav-links">
                <span class="nav-link" onclick="renderUserPanel()">🏠 Задания</span>
                <span class="nav-link" onclick="showLeaderboard()">📊 Рейтинг</span>
                <span class="nav-link" onclick="showProfile()">👤 ${escapeHtml(currentUser.email)}</span>
                <button class="btn-outline btn" onclick="logout()">Выйти</button>
            </div>
        </div>
        <div class="container">
            <div id="userContent">
                <div class="stats-grid">
                    <div class="stat-card">🎯 Решено: ${solvedCount}/${totalChallenges}</div>
                    <div class="stat-card">⭐ Очки: ${totalPoints}</div>
                    <div class="stat-card">📊 Точность: ${accuracy}%</div>
                </div>
                <div class="filters">
                    ${categories.map(cat => `<button class="filter-btn" onclick="filterChallenges(${cat.id}, '${cat.name}')">${cat.name}</button>`).join('')}
                    <button class="filter-btn" onclick="filterChallenges('all', 'all')">Все</button>
                </div>
                <div id="challengesList">
                    ${renderChallengesList(solvedIds)}
                </div>
            </div>
        </div>
    `;
}

// app.js - исправленная функция renderAuth с полем username
function renderAuth() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="navbar">
            <div class="logo">🛡️ CTF Arena</div>
            <div class="nav-links">
                <span class="nav-link">Главная</span>
            </div>
        </div>
        <div class="container">
            <div style="max-width: 400px; margin: 3rem auto;">
                <div class="admin-panel" style="text-align: center;">
                    <h2>🔐 Вход в CTF Arena</h2>
                    <div style="margin: 1rem 0;">
                        <input type="email" id="loginEmail" placeholder="Email" 
                               style="width:100%; padding:0.75rem; margin:0.5rem 0; 
                                      background:#0a0e27; border:1px solid #2a2f4a; 
                                      border-radius:8px; color:white;">
                        <input type="password" id="loginPassword" placeholder="Пароль" 
                               style="width:100%; padding:0.75rem; margin:0.5rem 0; 
                                      background:#0a0e27; border:1px solid #2a2f4a; 
                                      border-radius:8px; color:white;">
                        <button class="btn" 
                                onclick="login(document.getElementById('loginEmail').value, 
                                              document.getElementById('loginPassword').value)">
                            Войти
                        </button>
                    </div>
                    
                    <hr style="margin:1rem 0; border-color:#2a2f4a;">
                    
                    <h3>📝 Регистрация</h3>
                    <div>
                        <input type="text" id="regUsername" placeholder="Никнейм (username)" 
                               style="width:100%; padding:0.75rem; margin:0.5rem 0; 
                                      background:#0a0e27; border:1px solid #2a2f4a; 
                                      border-radius:8px; color:white;">
                        <input type="email" id="regEmail" placeholder="Email" 
                               style="width:100%; padding:0.75rem; margin:0.5rem 0; 
                                      background:#0a0e27; border:1px solid #2a2f4a; 
                                      border-radius:8px; color:white;">
                        <input type="password" id="regPassword" placeholder="Пароль" 
                               style="width:100%; padding:0.75rem; margin:0.5rem 0; 
                                      background:#0a0e27; border:1px solid #2a2f4a; 
                                      border-radius:8px; color:white;">
                        <button class="btn" 
                                onclick="register(
                                    document.getElementById('regEmail').value, 
                                    document.getElementById('regPassword').value,
                                    document.getElementById('regUsername').value
                                )">
                            Зарегистрироваться
                        </button>
                    </div>
                    <p style="margin-top:1rem; font-size:0.8rem; color:#888;">
                        👑 Админ: admin@ctf.com / admin123
                    </p>
                </div>
            </div>
        </div>
    `;
}

// Инициализация приложения
if (token) {
    fetch(`${CONFIG.API_URL}/user/stats`, {
        headers: { 'Authorization': token }
    }).then(res => {
        if (res.ok) {
            return res.json().then(() => {
                currentUser = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.USER));
                renderApp();
            });
        } else {
            localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
            localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
            renderApp();
        }
    }).catch(() => {
        renderApp();
    });
} else {
    renderApp();
}

// Экспорт глобальных функций
window.register = register;
window.login = login;
window.logout = logout;
window.renderUserPanel = renderUserPanel;
window.renderAdminPanel = renderAdminPanel;
window.deleteChallenge = deleteChallenge;
window.submitFlag = submitFlag;