// Интернационализация (i18n)
const I18N = {
  currentLanguage: localStorage.getItem('language') || 'en',
  
  translations: {
    en: {
      // Auth
      login: 'Login',
      register: 'Register',
      email: 'Email',
      password: 'Password',
      username: 'Username',
      signIn: 'Sign in',
      createAccount: 'Create account',
      logout: 'Logout',
      
      // Navigation
      dashboard: 'Dashboard',
      tasks: 'Tasks',
      learning: 'Learning',
      championships: 'Championships',
      achievements: 'Achievements',
      support: 'Support',
      top100: 'Top 100',
      profile: 'Profile',
      admin: 'Admin',
      
      // Tasks
      categories: 'Categories',
      showAllChallenges: 'Show all challenges',
      solved: 'Solved',
      clickToSolve: 'Click to solve',
      categoryNoDescription: 'No description',
      challengesLabel: 'challenges',
      
      // Learning
      coursesEmpty: 'No courses available yet',
      addModule: 'Add module',
      addLesson: 'Add lesson',
      
      // Achievements
      achievementsTitle: 'Your achievements',
      featuredBadges: 'Featured badges',
      saveFeatured: 'Save featured badges',
      noAchievements: 'No achievements yet',
      
      // Profile
      editProfile: 'Edit profile',
      changeAvatar: 'Change avatar',
      changeCover: 'Change cover',
      memberSince: 'Member since',
      
      // Admin
      adminTools: 'Admin tools',
      createChallenge: 'Create challenge',
      createCourse: 'Create course',
      createAnnouncement: 'Create announcement',
      createChampionship: 'Create championship',
      
      // Leaderboard
      leaderboard: 'Top 100 leaderboard',
      points: 'Points',
      solvedCount: 'Solved',
      rank: 'Rank',
      
      // Dashboard
      recentTasks7d: 'Tasks solved (7 days)',
      noRecentTasks: 'No recent tasks',
      noAnnouncements: 'No announcements',
      announcements: 'Announcements',
      
      // UI
      toggleTheme: 'Toggle theme',
      loading: 'Loading...',
      error: 'Error',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close'
    },
    
    ru: {
      // Auth
      login: 'Вход',
      register: 'Регистрация',
      email: 'Email',
      password: 'Пароль',
      username: 'Имя пользователя',
      signIn: 'Войти',
      createAccount: 'Создать аккаунт',
      logout: 'Выйти',
      
      // Navigation
      dashboard: 'Главная',
      tasks: 'Задания',
      learning: 'Обучение',
      championships: 'Чемпионаты',
      achievements: 'Достижения',
      support: 'Поддержка',
      top100: 'Топ 100',
      profile: 'Профиль',
      admin: 'Админ',
      
      // Tasks
      categories: 'Категории',
      showAllChallenges: 'Показать все',
      solved: 'Решено',
      clickToSolve: 'Нажмите для решения',
      categoryNoDescription: 'Нет описания',
      challengesLabel: 'заданий',
      
      // Learning
      coursesEmpty: 'Курсов пока нет',
      addModule: 'Добавить модуль',
      addLesson: 'Добавить урок',
      
      // Achievements
      achievementsTitle: 'Ваши достижения',
      featuredBadges: 'Значки профиля',
      saveFeatured: 'Сохранить',
      noAchievements: 'Достижений пока нет',
      
      // Profile
      editProfile: 'Редактировать',
      changeAvatar: 'Сменить аватар',
      changeCover: 'Сменить обложку',
      memberSince: 'Участник с',
      
      // Admin
      adminTools: 'Админ-инструменты',
      createChallenge: 'Создать задание',
      createCourse: 'Создать курс',
      createAnnouncement: 'Создать объявление',
      createChampionship: 'Создать чемпионат',
      
      // Leaderboard
      leaderboard: 'Таблица лидеров',
      points: 'Очки',
      solvedCount: 'Решено',
      rank: 'Место',
      
      // Dashboard
      recentTasks7d: 'Решено за 7 дней',
      noRecentTasks: 'Нет недавних задач',
      noAnnouncements: 'Нет объявлений',
      announcements: 'Объявления',
      
      // UI
      toggleTheme: 'Тема',
      loading: 'Загрузка...',
      error: 'Ошибка',
      save: 'Сохранить',
      cancel: 'Отмена',
      delete: 'Удалить',
      edit: 'Редактировать',
      close: 'Закрыть'
    }
  },

  // Получить перевод
  t(key) {
    return this.translations[this.currentLanguage]?.[key] 
      || this.translations['en']?.[key] 
      || key;
  },

  // Установить язык
  setLanguage(lang) {
    if (this.translations[lang]) {
      this.currentLanguage = lang;
      localStorage.setItem('language', lang);
    }
  },

  // Получить текущий язык
  getLanguage() {
    return this.currentLanguage;
  }
};

// Глобальная функция для обратной совместимости
window.t = function(key) {
  return I18N.t(key);
};

window.I18N = I18N;

export default I18N;