// Компонент рейтинга
window.showLeaderboard = async function() {
    const leaderboard = await getLeaderboard();
    let html = `<h2>🏆 Таблица лидеров</h2>
        <table class="scoreboard-table">
            <tr><th>#</th><th>Участник</th><th>Очки</th><th>Решено</th></tr>
            ${leaderboard.map((u, idx) =>
                `<tr><td>${idx+1}</td><td>${escapeHtml(u.email)}</td><td>${u.total_points}</td><td>${u.solved_count}</td></tr>`
            ).join('')}
        </table>
        <button class="btn" onclick="renderUserPanel()" style="margin-top:1rem;">← Назад</button>`;
    document.getElementById('userContent').innerHTML = html;
};