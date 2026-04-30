// Shell - обёртка для всех страниц (header + nav)
import I18N from '../lib/i18n.js';
import Store from '../lib/store.js';

export function renderShell(content) {
  const user = Store.get('user') || {};
  const isAdmin = user.is_admin === 1 || user.isAdmin;
  const currentPage = Store.get('page');

  return `
  <div class="page">
    ${renderHeader(user)}
    ${renderNav(currentPage, isAdmin)}
    <div class="content-area">
      ${content}
    </div>
  </div>
  `;
}

function renderHeader(user) {
  return `
  <header class="app-header">
    <div class="header-left">
      <div class="logo-icon">🛡️</div>
      <div class="logo-text">
        <strong>HackerLab</strong>
        <span>CTF Platform</span>
      </div>
    </div>
    <div class="header-right">
      <div class="user-info">
        <span class="user-level">Lv.${user.level}</span>
        <span class="user-name">${user.username}</span>
      </div>
      <select id="languageSelectApp" class="header-select">
        <option value="en" ${Store.get('language') === 'en' ? 'selected' : ''}>EN</option>
        <option value="ru" ${Store.get('language') === 'ru' ? 'selected' : ''}>RU</option>
      </select>
      <button id="toggleTheme" class="icon-btn">🌙</button>
      <button class="btn-danger" id="logoutBtn">${I18N.t('logout')}</button>
    </div>
  </header>
  `;
}

function renderNav(currentPage, isAdmin) {
  const navItems = [
    { page: 'dashboard', icon: '📊', label: I18N.t('dashboard') },
    { page: 'tasks', icon: '🎯', label: I18N.t('tasks') },
    { page: 'courses', icon: '📚', label: I18N.t('learning') },
    { page: 'championships', icon: '🏆', label: I18N.t('championships') },
    { page: 'achievements', icon: '🏅', label: I18N.t('achievements') },
    { page: 'support', icon: '💬', label: I18N.t('support') },
    { page: 'leaderboard', icon: '🔥', label: I18N.t('top100') },
    { page: 'profile', icon: '👤', label: I18N.t('profile') }
  ];

  if (isAdmin) {
    navItems.push({ page: 'admin', icon: '⚙️', label: I18N.t('admin'), admin: true });
  }

  return `
  <nav class="app-nav">
    ${navItems.map(item => `
      <button 
        data-page="${item.page}" 
        class="nav-item ${currentPage === item.page ? 'active' : ''} ${item.admin ? 'admin-btn' : ''}"
      >
        ${item.icon} ${item.label}
      </button>
    `).join('')}
  </nav>
  `;
}

export default { renderShell };