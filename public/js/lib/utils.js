// Утилиты и вспомогательные функции
const Utils = {
  // Экранирование HTML
  escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  // Форматирование даты
  formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  // Форматирование относительного времени
  formatRelativeTime(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'только что';
    if (minutes < 60) return `${minutes} мин. назад`;
    if (hours < 24) return `${hours} ч. назад`;
    if (days < 7) return `${days} дн. назад`;
    
    return this.formatDate(dateStr);
  },

  // Генерация звезд рейтинга
  stars(count) {
    return '★'.repeat(count) + '☆'.repeat(5 - count);
  },

  // Форматирование очков
  formatPoints(points) {
    if (!points && points !== 0) return '0';
    return points.toLocaleString();
  },

  // Получение иконки по уровню
  getLevelIcon(level) {
    if (level >= 50) return '👑';
    if (level >= 40) return '⭐';
    if (level >= 30) return '🔥';
    if (level >= 20) return '💪';
    if (level >= 10) return '✨';
    return '🌱';
  },

  // Получение цвета по уровню
  getLevelColor(level) {
    if (level >= 50) return '#fbbf24';
    if (level >= 40) return '#a855f7';
    if (level >= 30) return '#f472b6';
    if (level >= 20) return '#22d3ee';
    if (level >= 10) return '#34d399';
    return '#5d8bff';
  },

  // Debounce функция
  debounce(fn, delay = 300) {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  },

  // Throttle функция
  throttle(fn, delay = 300) {
    let lastTime = 0;
    return (...args) => {
      const now = Date.now();
      if (now - lastTime >= delay) {
        lastTime = now;
        fn(...args);
      }
    };
  },

  // Проверка email
  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  // Генерация случайного ID
  generateId() {
    return Math.random().toString(36).substring(2, 15);
  },

  // Клонирование объекта
  deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  },

  // Получение из localStorage
  getFromStorage(key, defaultValue = null) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  // Сохранение в localStorage
  saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage save error:', e);
    }
  },

  // Удаление из localStorage
  removeFromStorage(key) {
    localStorage.removeItem(key);
  },

  // Очистка storage
  clearStorage() {
    localStorage.clear();
  }
};

window.escapeHtml = Utils.escapeHtml;
window.formatDate = Utils.formatDate;
window.formatRelativeTime = Utils.formatRelativeTime;
window.stars = Utils.stars;
window.formatPoints = Utils.formatPoints;
window.getLevelIcon = Utils.getLevelIcon;
window.getLevelColor = Utils.getLevelColor;
window.Utils = Utils;

export default Utils;