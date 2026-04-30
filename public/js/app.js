// Главный модуль приложения
import { CONFIG, API_URL } from './lib/config.js';
import Api from './lib/api.js';
import I18N from './lib/i18n.js';
import Store from './lib/store.js';
import Utils from './lib/utils.js';

// Глобальные ссылки для обратной совместимости
window.CONFIG = CONFIG;
window.API_URL = API_URL;
window.STATE = Store.state;

// Инициализация приложения
async function init() {
  // Инициализация API
  Api.init();

  // Установка темы
  const theme = Store.get('theme') || 'dark';
  document.body.setAttribute('data-theme', theme);

  // Загрузка представления
  const app = document.getElementById('app');
  if (!app) {
    console.error('App container not found');
    return;
  }

  window.app = app;

  // Проверка авторизации
  if (Store.isAuthenticated()) {
    try {
      const user = await Api.getMe();
      Store.setUser(user);
      renderPage(user);
    } catch (error) {
      console.error('Auth check failed:', error);
      showAuthPage();
    }
  } else {
    showAuthPage();
  }
}

// Рендер страницы
async function renderPage(user) {
  const pages = {
    dashboard: () => import('./views/dashboard.js').then(m => m.default(user)),
    tasks: () => import('./views/tasks.js').then(m => m.default(user)),
    courses: () => import('./views/courses.js').then(m => m.default(user)),
    championships: () => import('./views/championships.js').then(m => m.default(user)),
    achievements: () => import('./views/achievements.js').then(m => m.default(user)),
    support: () => import('./views/support.js').then(m => m.default(user)),
    leaderboard: () => import('./views/leaderboard.js').then(m => m.default(user)),
    profile: () => import('./views/profile.js').then(m => m.default(user)),
    admin: () => import('./views/admin.js').then(m => m.default(user))
  };

  const page = Store.get('page') || 'dashboard';
  const renderFn = pages[page];

  if (renderFn) {
    const content = await renderFn();
    window.app.innerHTML = content;
    attachPageEvents();
  }
}

// Страница авторизации
function showAuthPage() {
  import('./views/auth.js').then(m => {
    window.app.innerHTML = m.default();
    attachAuthEvents();
  });
}

// Привязка событий страницы
function attachPageEvents() {
  // Навигация
  document.querySelectorAll('[data-page]').forEach(btn => {
    btn.onclick = () => {
      Store.set('page', btn.dataset.page);
      render();
    };
  });

  // Смена языка
  const langSelect = document.getElementById('languageSelectApp');
  if (langSelect) {
    langSelect.onchange = () => {
      I18N.setLanguage(langSelect.value);
      Store.setLanguage(langSelect.value);
      render();
    };
  }

  // Смена темы
  const themeBtn = document.getElementById('toggleTheme');
  if (themeBtn) {
    themeBtn.onclick = () => {
      const newTheme = Store.get('theme') === 'dark' ? 'light' : 'dark';
      Store.setTheme(newTheme);
      render();
    };
  }

  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      Api.logout();
      Store.clear();
      showAuthPage();
    };
  }
}

// Привязка событий авторизации
function attachAuthEvents() {
  const langSelect = document.getElementById('languageSelectAuth');
  if (langSelect) {
    langSelect.value = I18N.getLanguage();
    langSelect.onchange = () => {
      I18N.setLanguage(langSelect.value);
    };
  }

  // Login form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.onsubmit = async (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      try {
        const data = await Api.login(form.get('email'), form.get('password'));
        Store.setToken(data.token);
        const user = await Api.getMe();
        Store.setUser(user);
        renderPage(user);
      } catch (error) {
        alert(error.message);
      }
    };
  }

  // Register form
  const regForm = document.getElementById('regForm');
  if (regForm) {
    regForm.onsubmit = async (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      try {
        const data = await Api.register(
          form.get('username'),
          form.get('email'),
          form.get('password')
        );
        Store.setToken(data.token);
        const user = await Api.getMe();
        Store.setUser(user);
        renderPage(user);
      } catch (error) {
        alert(error.message);
      }
    };
  }
}

// Главная функция рендера
window.render = async function() {
  if (!Store.isAuthenticated()) {
    showAuthPage();
    return;
  }

  try {
    const user = await Api.getMe();
    Store.setUser(user);
    await renderPage(user);
  } catch (error) {
    console.error('Render error:', error);
    Api.logout();
    Store.clear();
    showAuthPage();
  }
};

// Экспорт
window.App = {
  init,
  render,
  showAuthPage
};

export default { init, render };