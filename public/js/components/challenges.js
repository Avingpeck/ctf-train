// Компонент заданий
function renderChallengesList(solvedIds) {
    let challengesHtml = '';
    for (let cat of categories) {
        const catChallenges = challenges.filter(c => c.category_id === cat.id);
        if (catChallenges.length > 0) {
            challengesHtml += `<h3 style="margin-top: 2rem;">🔹 ${cat.name}</h3><div class="challenges-grid">`;
            catChallenges.forEach(ch => {
                const isSolved = solvedIds.includes(ch.id);
                challengesHtml += `
                    <div class="challenge-card" onclick="openChallengeModal(${ch.id})">
                        <span class="challenge-category ${getCategoryClass(cat.name)}">${cat.name}</span>
                        <div class="challenge-title">${escapeHtml(ch.title)}</div>
                        <div class="challenge-points">⭐ ${ch.points} pts</div>
                        <div class="challenge-desc">${escapeHtml(ch.description.substring(0, 100))}...</div>
                        ${isSolved ? '<span class="solved-badge">✅ Решено</span>' : ''}
                    </div>
                `;
            });
            challengesHtml += `</div>`;
        }
    }
    return challengesHtml;
}

window.filterChallenges = function(categoryId, categoryName) {
    const solvedIds = JSON.parse(localStorage.getItem('solvedIds') || '[]');
    let filtered = challenges;
    if (categoryId !== 'all') filtered = challenges.filter(c => c.category_id === categoryId);
    
    let html = `<div class="challenges-grid">`;
    filtered.forEach(ch => {
        const isSolved = solvedIds.includes(ch.id);
        const cat = categories.find(c => c.id === ch.category_id);
        html += `
            <div class="challenge-card" onclick="openChallengeModal(${ch.id})">
                <span class="challenge-category ${getCategoryClass(cat?.name)}">${cat?.name}</span>
                <div class="challenge-title">${escapeHtml(ch.title)}</div>
                <div class="challenge-points">⭐ ${ch.points} pts</div>
                <div class="challenge-desc">${escapeHtml(ch.description.substring(0, 100))}...</div>
                ${isSolved ? '<span class="solved-badge">✅ Решено</span>' : ''}
            </div>
        `;
    });
    html += `</div>`;
    document.getElementById('challengesList').innerHTML = html;
};