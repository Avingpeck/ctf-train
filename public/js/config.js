// Конфигурация приложения
const CONFIG = {
    API_URL: 'http://localhost:3000/api',
    STORAGE_KEYS: {
        TOKEN: 'token',
        USER: 'user'
    }
};

// Глобальные переменные
let currentUser = null;
let token = localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN);
let challenges = [];
let categories = [];