// Константы и конфигурация приложения
const CONFIG = {
  API_BASE_URL: '/api',
  STORAGE_KEYS: {
    TOKEN: 'token',
    USER: 'user',
    LANGUAGE: 'language',
    THEME: 'theme'
  },
  DEFAULT_LANGUAGE: 'en',
  DEFAULT_THEME: 'dark',
  API_ENDPOINTS: {
    LOGIN: '/login',
    REGISTER: '/register',
    ME: '/me',
    DASHBOARD: '/dashboard',
    CATEGORIES: '/categories',
    CHALLENGES: '/challenges',
    COURSES: '/courses',
    ACHIEVEMENTS: '/achievements',
    LEADERBOARD: '/leaderboard',
    PROFILE: '/profile',
    SUPPORT: '/support',
    ADMIN: '/admin'
  }
};

const API_URL = CONFIG.API_BASE_URL;
const STORAGE_KEYS = CONFIG.STORAGE_KEYS;

export { CONFIG, API_URL, STORAGE_KEYS };
export default CONFIG;