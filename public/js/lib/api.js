// API модуль для работы с сервером
const Api = {
  baseUrl: '/api',
  token: null,

  // Инициализация токена
  init() {
    this.token = localStorage.getItem('token');
  },

  // Получение заголовков
  getHeaders(includeAuth = true, json = true) {
    const headers = {};
    if (json) headers['Content-Type'] = 'application/json';
    if (includeAuth && this.token) {
      headers['Authorization'] = this.token;
    }
    return headers;
  },

  // Основной метод запроса
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: this.getHeaders(options.auth !== false, options.json !== false),
      ...options
    };

    if (options.body && !(options.body instanceof FormData)) {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          this.logout();
          window.location.reload();
        }
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // GET запрос
  async get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  },

  // POST запрос
  async post(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', body });
  },

  // PUT запрос
  async put(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', body });
  },

  // DELETE запрос
  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  },

  // === Auth API ===
  async login(email, password) {
    const data = await this.post('/login', { email, password }, { auth: false });
    this.token = data.token;
    localStorage.setItem('token', data.token);
    return data;
  },

  async register(username, email, password) {
    const data = await this.post('/register', { username, email, password }, { auth: false });
    this.token = data.token;
    localStorage.setItem('token', data.token);
    return data;
  },

  logout() {
    this.token = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // === User API ===
  async getMe() {
    return this.get('/me');
  },

  async getDashboard() {
    return this.get('/dashboard');
  },

  async getProfile() {
    return this.get('/profile');
  },

  async updateProfile(data) {
    return this.put('/profile', data);
  },

  // === Challenges API ===
  async getCategories() {
    return this.get('/categories');
  },

  async getChallenges(lang = 'en') {
    return this.get(`/challenges?lang=${lang}`);
  },

  async getChallenge(id, lang = 'en') {
    return this.get(`/challenges/${id}?lang=${lang}`);
  },

  async submitFlag(challengeId, flag) {
    return this.post(`/challenges/${challengeId}`, { flag });
  },

  // === Courses API ===
  async getCourses() {
    return this.get('/courses');
  },

  async getCourse(id) {
    return this.get(`/courses/${id}`);
  },

  // === Leaderboard API ===
  async getLeaderboard(period = 'global') {
    return this.get(`/leaderboard?period=${period}`);
  },

  // === Achievements API ===
  async getAchievements(userId) {
    return this.get(`/achievements/${userId}`);
  },

  async getFeaturedBadges() {
    return this.get('/profile/featured-badges');
  },

  async setFeaturedBadges(badgeCodes) {
    return this.put('/profile/featured-badges', { badge_codes: badgeCodes });
  },

  // === Support API ===
  async getTickets() {
    return this.get('/support/tickets');
  },

  async createTicket(formData) {
    return this.post('/support/tickets', formData);
  },

  // === Admin API ===
  async getAdminAnalytics() {
    return this.get('/admin/analytics');
  },

  async getAdminAnnouncements() {
    return this.get('/admin/announcements');
  },

  async createAnnouncement(data) {
    return this.post('/admin/announcements', data);
  },

  async deleteAnnouncement(id) {
    return this.delete(`/admin/announcements/${id}`);
  }
};

// Глобальная функция для обратной совместимости
window.api = function(endpoint, options = {}) {
  const method = options.method || 'GET';
  const auth = options.headers?.Authorization;
  
  if (method === 'GET') return Api.get(endpoint);
  if (method === 'POST') return Api.post(endpoint, options.body, { auth });
  if (method === 'PUT') return Api.put(endpoint, options.body, { auth });
  if (method === 'DELETE') return Api.delete(endpoint);
  return Api.request(endpoint, options);
};

window.Api = Api;

export default Api;