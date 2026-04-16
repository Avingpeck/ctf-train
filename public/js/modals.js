// Модальные окна
window.openChallengeModal = function(challengeId) {
    const challenge = challenges.find(c => c.id === challengeId);
    if (!challenge) return;
    const cat = categories.find(c => c.id === challenge.category_id);
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>${escapeHtml(challenge.title)}</h2>
            <span class="challenge-category ${getCategoryClass(cat?.name)}">${cat?.name}</span>
            <div class="challenge-points">⭐ ${challenge.points} очков</div>
            <p><strong>Описание:</strong></p>
            <p>${escapeHtml(challenge.description)}</p>
            ${challenge.files ? `<p><strong>📎 Файлы:</strong> ${challenge.files}</p>` : ''}
            <input type="text" id="flagInput" class="flag-input" placeholder="Введите флаг (формат flag{...})">
            <button class="btn" onclick="submitFlagAndClose(${challenge.id}, document.getElementById('flagInput').value)">Отправить флаг</button>
            <button class="btn-outline btn" style="margin-top:1rem;" onclick="this.closest('.modal').remove()">Закрыть</button>
        </div>
    `;
    document.body.appendChild(modal);
};

window.submitFlagAndClose = async function(challengeId, flag) {
    const success = await submitFlag(challengeId, flag);
    if (success) {
        document.querySelector('.modal')?.remove();
        renderUserPanel();
    }
};