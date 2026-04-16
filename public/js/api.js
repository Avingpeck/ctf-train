// API вызовы
async function loadChallenges() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/challenges`);
        challenges = await response.json();
        const catResponse = await fetch(`${CONFIG.API_URL}/categories`);
        categories = await catResponse.json();
        return challenges;
    } catch (error) {
        console.error('Ошибка загрузки заданий:', error);
        return [];
    }
}

async function submitFlag(challengeId, flag) {
    try {
        const response = await fetch(`${CONFIG.API_URL}/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token
            },
            body: JSON.stringify({ challengeId, flag })
        });
        const data = await response.json();
        if (data.success) {
            showNotification(data.message, 'success');
            return true;
        } else {
            showNotification(data.message, 'error');
            return false;
        }
    } catch (error) {
        showNotification('Ошибка отправки', 'error');
        return false;
    }
}

async function getUserStats() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/user/stats`, {
            headers: { 'Authorization': token }
        });
        return await response.json();
    } catch (error) {
        return { stats: { solved_count: 0, total_points: 0 }, history: [] };
    }
}

async function getLeaderboard() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/leaderboard`);
        return await response.json();
    } catch (error) {
        return [];
    }
}

async function addChallenge(challenge) {
    try {
        const response = await fetch(`${CONFIG.API_URL}/admin/challenges`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token
            },
            body: JSON.stringify(challenge)
        });
        if (response.ok) {
            showNotification('Задание добавлено', 'success');
            await loadChallenges();
            if (currentUser?.isAdmin) {
                renderAdminPanel();
            } else {
                renderUserPanel();
            }
        } else {
            showNotification('Ошибка добавления', 'error');
        }
    } catch (error) {
        showNotification('Ошибка сервера', 'error');
    }
}

async function deleteChallenge(id) {
    if (!confirm('Удалить задание?')) return;
    try {
        const response = await fetch(`${CONFIG.API_URL}/admin/challenges/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': token }
        });
        if (response.ok) {
            showNotification('Задание удалено', 'success');
            await loadChallenges();
            renderAdminPanel();
        }
    } catch (error) {
        showNotification('Ошибка удаления', 'error');
    }
}