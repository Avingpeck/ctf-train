// Админ панель
async function renderAdminPanel() {
    await loadChallenges();
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="navbar">
            <div class="logo">🛡️ CTF Arena - Админ панель</div>
            <div class="nav-links">
                <span class="nav-link" onclick="renderAdminPanel()">📋 Задания</span>
                <span class="nav-link" onclick="renderAdminUsers()">👥 Пользователи</span>
                <button class="btn-outline btn" onclick="logout()">Выйти</button>
            </div>
        </div>
        <div class="container">
            <div id="adminContent">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <h2>Управление заданиями</h2>
                    <button class="btn" onclick="showAddChallengeForm()">+ Добавить задание</button>
                </div>
                <div class="challenges-grid">
                    ${challenges.map(ch => {
                        const cat = categories.find(c => c.id === ch.category_id);
                        return `
                            <div class="challenge-card">
                                <span class="challenge-category ${getCategoryClass(cat?.name)}">${cat?.name}</span>
                                <div class="challenge-title">${escapeHtml(ch.title)}</div>
                                <div class="challenge-points">⭐ ${ch.points} pts</div>
                                <div class="challenge-desc">${escapeHtml(ch.description.substring(0, 80))}...</div>
                                <button class="btn-outline btn" style="margin-top:0.5rem;" onclick="deleteChallenge(${ch.id})">🗑️ Удалить</button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;
}

window.showAddChallengeForm = function() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Добавить задание</h2>
            <div class="admin-form">
                <input type="text" id="newTitle" placeholder="Название">
                <select id="newCategory">
                    ${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                </select>
                <input type="number" id="newPoints" placeholder="Очки">
                <textarea id="newDesc" rows="3" placeholder="Описание"></textarea>
                <input type="text" id="newFlag" placeholder="Флаг">
                <input type="text" id="newFiles" placeholder="Файлы (через запятую)">
                <button class="btn" onclick="addChallengeFromForm()">Создать</button>
                <button class="btn-outline btn" onclick="this.closest('.modal').remove()">Отмена</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
};

window.addChallengeFromForm = function() {
    const newChallenge = {
        title: document.getElementById('newTitle').value,
        description: document.getElementById('newDesc').value,
        category_id: parseInt(document.getElementById('newCategory').value),
        points: parseInt(document.getElementById('newPoints').value),
        flag: document.getElementById('newFlag').value,
        files: document.getElementById('newFiles').value
    };
    if (newChallenge.title && newChallenge.flag) {
        addChallenge(newChallenge);
        document.querySelector('.modal')?.remove();
    } else {
        showNotification('Заполните обязательные поля', 'error');
    }
};

window.renderAdminUsers = async function() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/admin/users`, {
            headers: { 'Authorization': token }
        });
        const users = await response.json();
        document.getElementById('adminContent').innerHTML = `
            <h2>👥 Управление пользователями</h2>
            <table class="scoreboard-table">
                <tr><th>ID</th><th>Email</th><th>Очки</th><th>Решено</th></tr>
                ${users.map(u =>
                    `<tr><td>${u.id}</td><td>${escapeHtml(u.email)}</td><td>${u.total_points}</td><td>${u.solved_count}</td></tr>`
                ).join('')}
            </table>
            <button class="btn" onclick="renderAdminPanel()" style="margin-top:1rem;">← Назад</button>
        `;
    } catch (error) {
        showNotification('Ошибка загрузки пользователей', 'error');
    }
};