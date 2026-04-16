// Компонент профиля
window.showProfile = async function() {
    const stats = await getUserStats();
    let html = `<h2>👤 Профиль</h2>
        <div class="stats-grid">
            <div class="stat-card">📧 Email: ${escapeHtml(currentUser.email)}</div>
            <div class="stat-card">⭐ Очки: ${stats.stats.total_points}</div>
            <div class="stat-card">✅ Решено: ${stats.stats.solved_count}</div>
        </div>
        <h3>📜 История решений</h3>
        <table class="scoreboard-table">
            <tr><th>Задание</th><th>Категория</th><th>Очки</th><th>Время</th></tr>
            ${stats.history.map(h =>
                `<tr><td>${escapeHtml(h.title)}</td><td>${h.category_name}</td><td>${h.points}</td><td>${new Date(h.submitted_at).toLocaleString()}</td></tr>`
            ).join('')}
        </table>
        <button class="btn" onclick="renderUserPanel()" style="margin-top:1rem;">← Назад</button>`;
    document.getElementById('userContent').innerHTML = html;
};