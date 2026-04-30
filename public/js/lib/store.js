// Менеджер состояния приложения
const Store = {
  state: {
    token: localStorage.getItem('token'),
    user: null,
    page: 'dashboard',
    language: localStorage.getItem('language') || 'en',
    theme: localStorage.getItem('theme') || 'dark',
    challenges: [],
    selectedCategoryId: null,
    leaderboardPeriod: 'global',
    selectedCourseId: null
  },

  // Получить состояние
  get(key) {
    return key ? this.state[key] : this.state;
  },

  // Установить состояние
  set(key, value) {
    if (typeof key === 'object') {
      Object.assign(this.state, key);
    } else {
      this.state[key] = value;
    }
  },

  // Сохранить token
  setToken(token) {
    this.state.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  },

  // Сохранить пользователя
  setUser(user) {
    this.state.user = user;
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  },

  // Установить язык
  setLanguage(lang) {
    this.state.language = lang;
    localStorage.setItem('language', lang);
  },

  // Установить тему
  setTheme(theme) {
    this.state.theme = theme;
    localStorage.setItem('theme', theme);
    document.body.setAttribute('data-theme', theme);
  },

  // Очистить состояние (logout)
  clear() {
    this.state.token = null;
    this.state.user = null;
    this.state.challenges = [];
    this.state.selectedCategoryId = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Проверка авторизации
  isAuthenticated() {
    return !!this.state.token;
  },

  // Проверка админа
  isAdmin() {
    return this.state.user?.is_admin === 1 || this.state.user?.isAdmin;
  }
};

window.state = Store.state;
window.Store = Store;

export default Store;