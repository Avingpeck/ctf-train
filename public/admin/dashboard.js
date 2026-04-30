async function fetchJson(url) {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

function animateValue(element, start, end, duration = 1000) {
  const startTime = performance.now();
  const isFloat = typeof end === 'number' && end % 1 !== 0;
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    const easeOutQuart = 1 - Math.pow(1 - progress, 4);
    const current = start + (end - start) * easeOutQuart;
    
    element.textContent = isFloat ? current.toFixed(1) : Math.floor(current);
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

function createUserAvatar(username, index) {
  const colors = [
    'linear-gradient(135deg, #a855f7, #7c3aed)',
    'linear-gradient(135deg, #22d3ee, #06b6d4)',
    'linear-gradient(135deg, #f472b6, #ec4899)',
    'linear-gradient(135deg, #34d399, #10b981)',
    'linear-gradient(135deg, #fbbf24, #f59e0b)',
    'linear-gradient(135deg, #f87171, #ef4444)',
  ];
  const color = colors[index % colors.length];
  return `<div class="user-avatar" style="background: ${color}">${username.charAt(0).toUpperCase()}</div>`;
}

function formatDate(date) {
  if (!date) return 'никогда';
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  
  if (diff < 60000) return 'только что';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} мин. назад`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} ч. назад`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)} дн. назад`;
  
  return d.toLocaleDateString('ru-RU');
}

async function loadStats() {
  try {
    const stats = await fetchJson('/admin/api/stats');
    
    // Animate values
    const usersEl = document.getElementById('usersCount');
    const challengesEl = document.getElementById('challengesCount');
    const solvedEl = document.getElementById('solvedCount');
    
    animateValue(usersEl, 0, stats.users || 0, 1200);
    animateValue(challengesEl, 0, stats.challenges || 0, 1000);
    animateValue(solvedEl, 0, stats.solved || 0, 1400);
    
    // Calculate admin "XP"
    const adminXP = (stats.users || 0) * 10 + (stats.solved || 0) * 5;
    const adminLevel = Math.floor(adminXP / 100) + 1;
    document.getElementById('adminLevel').textContent = adminLevel;
    document.getElementById('adminPoints').textContent = adminXP.toLocaleString();
    
  } catch (e) {
    console.error('Failed to load stats', e);
  }
}

async function loadUsers() {
  try {
    const users = await fetchJson('/admin/api/users');
    const list = document.getElementById('usersList');
    
    list.innerHTML = '';
    
    users.slice(0, 10).forEach((u, index) => {
      const isOnline = u.last_login && (new Date() - new Date(u.last_login)) < 3600000;
      const item = document.createElement('div');
      item.className = 'user-item';
      item.style.animationDelay = `${index * 0.05}s`;
      item.innerHTML = `
        ${createUserAvatar(u.username, index)}
        <div class="user-info">
          <div class="user-name">${u.username}</div>
          <div class="user-email">${u.email}</div>
        </div>
        <div class="user-status ${isOnline ? 'online' : 'offline'}">${isOnline ? 'онлайн' : formatDate(u.last_login)}</div>
      `;
      list.appendChild(item);
    });
    
  } catch (e) {
    console.error('Failed to load users', e);
    document.getElementById('usersList').innerHTML = '<div style="color: var(--text-muted); padding: 1rem;">Ошибка загрузки</div>';
  }
}

async function bootstrap() {
  await Promise.all([loadStats(), loadUsers()]);
}

// Logout handler
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  window.location.href = '/admin/logout';
});

// Initialize when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}