window.state = {
  token: localStorage.getItem("token"),
  user: JSON.parse(localStorage.getItem("user") || "null"),
  page: "dashboard",
  leaderboardPeriod: "global",
  selectedCategoryId: null,
  challenges: [],
  language: localStorage.getItem("language") || "en",
};

window.app = document.getElementById("app");

window.I18N = {
  en: {
    login: "Login",
    register: "Register",
    email: "Email",
    password: "Password",
    username: "Username",
    signIn: "Sign in",
    createAccount: "Create account",
    dashboard: "Dashboard",
    tasks: "Tasks",
    learning: "Learning",
    championships: "Championships",
    achievements: "Achievements",
    support: "Support",
    top100: "Top 100",
    profile: "Profile",
    admin: "Admin",
    adminTools: "Admin tools",
    addModule: "Add module",
    addLesson: "Add lesson",
    solved: "Solved",
    clickToSolve: "Click to solve",
    categories: "Categories",
    showAllChallenges: "Show all challenges",
    leaderboard: "Top 100 leaderboard",
    achievementsTitle: "Achievements",
    saveFeatured: "Save featured badges",
    profileMini: "Mini profile",
    coursesEmpty: "No courses yet.",
    coursesIntro: "Choose a course and study modules in one full-width layout.",
    lessonsDoneShort: "done",
    lessonsCompleted: "lessons completed",
    lessonsLabel: "lessons",
    noDescription: "No description",
    moduleNoDescription: "No module description",
    completed: "Completed",
    openLesson: "Open",
    hideLesson: "Hide",
    markCompleted: "Mark completed",
    lessonTheoryEmpty: "No theory content yet.",
    practiceChallengeId: "Practice challenge ID",
    moduleLessonsEmpty: "No lessons in this module yet.",
    courseModulesEmpty: "No modules yet.",
    manageAnnouncements: "Manage announcements",
    deleteAnnouncement: "Delete",
    announcementsEmpty: "No active announcements.",
    confirmDeleteAnnouncement: "Delete this announcement?",
    createChampionship: "Create championship",
    championshipTitle: "Championship title",
    championshipDescription: "Championship description",
    championshipTasksHelp: "Select tasks for this championship:",
    noChallengesForChampionship: "No challenges available.",
    championshipCreated: "Championship created.",
    manageChallenges: "Manage challenges",
    manageCourses: "Manage courses",
    manageModules: "Manage modules",
    manageLessons: "Manage lessons",
    manageChampionships: "Manage championships",
    deleteItem: "Delete",
    confirmDeleteDefault: "Delete this item?",
    confirmDeleteChallenge: "Delete this challenge?",
    confirmDeleteCourse: "Delete this course and all its modules/lessons?",
    confirmDeleteModule: "Delete this module and all its lessons?",
    confirmDeleteLesson: "Delete this lesson?",
    confirmDeleteChampionship: "Delete this championship?",
    noChallengesForManage: "No challenges to manage.",
    noCoursesForManage: "No courses to manage.",
    noModulesForManage: "No modules to manage.",
    noLessonsForManage: "No lessons to manage.",
    noChampionshipsForManage: "No championships to manage.",
    toggleTheme: "Toggle theme",
    logout: "Logout",
    rank: "Rank",
    points: "Points",
    solvedCount: "Solved",
    recentTasks7d: "Recent tasks (7 days)",
    noRecentTasks: "No recent tasks.",
    announcements: "Announcements",
    noAnnouncements: "No announcements.",
    categoryNoDescription: "No description",
    challengesLabel: "challenges",
    upcomingPastChampionships: "Upcoming and past championships",
    createTicket: "Create ticket",
    subject: "Subject",
    message: "Message",
    send: "Send",
    yourTickets: "Your tickets",
    noTicketsYet: "No tickets yet.",
    periodGlobal: "Global",
    periodMonthly: "Monthly",
    periodWeekly: "Weekly",
    profileSettings: "Profile settings",
    registeredAt: "Registered",
    noFeaturedBadges: "No featured badges",
    adminOverview: "Admin overview",
    adminOverviewHint: "Quick metrics and content management in one place.",
    usersRegistered: "Users registered",
    usersOnlineNow: "Online now",
    activeChallenges: "Active challenges",
    coursesPublished: "Published courses",
    lessonsTotal: "Lessons total",
    championshipsTotal: "Championships total",
    solvesTotal: "Total solves",
  },
  ru: {
    login: "Вход",
    register: "Регистрация",
    email: "Email",
    password: "Пароль",
    username: "Имя пользователя",
    signIn: "Войти",
    createAccount: "Создать аккаунт",
    dashboard: "Главная",
    tasks: "Задания",
    learning: "Обучение",
    championships: "Чемпионаты",
    achievements: "Достижения",
    support: "Поддержка",
    top100: "Топ 100",
    profile: "Профиль",
    admin: "Админ",
    adminTools: "Инструменты администратора",
    addModule: "Добавить модуль",
    addLesson: "Добавить урок",
    solved: "Решено",
    clickToSolve: "Нажмите, чтобы решить",
    categories: "Категории",
    showAllChallenges: "Показать все задания",
    leaderboard: "Топ 100 рейтинг",
    achievementsTitle: "Достижения",
    saveFeatured: "Сохранить выбранные бейджи",
    profileMini: "Мини-профиль",
    coursesEmpty: "Пока нет курсов.",
    coursesIntro: "Выберите курс и изучайте модули в одном широком блоке.",
    lessonsDoneShort: "пройдено",
    lessonsCompleted: "уроков завершено",
    lessonsLabel: "уроков",
    noDescription: "Без описания",
    moduleNoDescription: "Без описания модуля",
    completed: "Завершено",
    openLesson: "Открыть",
    hideLesson: "Скрыть",
    markCompleted: "Отметить завершенным",
    lessonTheoryEmpty: "Теория пока не добавлена.",
    practiceChallengeId: "ID практического задания",
    moduleLessonsEmpty: "В этом модуле пока нет уроков.",
    courseModulesEmpty: "В этом курсе пока нет модулей.",
    manageAnnouncements: "Управление анонсами",
    deleteAnnouncement: "Удалить",
    announcementsEmpty: "Нет активных анонсов.",
    confirmDeleteAnnouncement: "Удалить этот анонс?",
    createChampionship: "Создать чемпионат",
    championshipTitle: "Название чемпионата",
    championshipDescription: "Описание чемпионата",
    championshipTasksHelp: "Выберите задания для чемпионата:",
    noChallengesForChampionship: "Нет доступных заданий.",
    championshipCreated: "Чемпионат создан.",
    manageChallenges: "Управление заданиями",
    manageCourses: "Управление курсами",
    manageModules: "Управление модулями",
    manageLessons: "Управление уроками",
    manageChampionships: "Управление чемпионатами",
    deleteItem: "Удалить",
    confirmDeleteDefault: "Удалить этот элемент?",
    confirmDeleteChallenge: "Удалить это задание?",
    confirmDeleteCourse: "Удалить этот курс и все его модули/уроки?",
    confirmDeleteModule: "Удалить этот модуль и все его уроки?",
    confirmDeleteLesson: "Удалить этот урок?",
    confirmDeleteChampionship: "Удалить этот чемпионат?",
    noChallengesForManage: "Нет заданий для управления.",
    noCoursesForManage: "Нет курсов для управления.",
    noModulesForManage: "Нет модулей для управления.",
    noLessonsForManage: "Нет уроков для управления.",
    noChampionshipsForManage: "Нет чемпионатов для управления.",
    toggleTheme: "Изменить тему",
    logout: "Выйти",
    rank: "Ранг",
    points: "Очки",
    solvedCount: "Решено",
    recentTasks7d: "Недавние задания (7 дней)",
    noRecentTasks: "Нет недавних заданий.",
    announcements: "Анонсы",
    noAnnouncements: "Нет анонсов.",
    categoryNoDescription: "Без описания",
    challengesLabel: "заданий",
    upcomingPastChampionships: "Ближайшие и прошедшие чемпионаты",
    createTicket: "Создать тикет",
    subject: "Тема",
    message: "Сообщение",
    send: "Отправить",
    yourTickets: "Ваши тикеты",
    noTicketsYet: "Пока нет тикетов.",
    periodGlobal: "Все время",
    periodMonthly: "Месяц",
    periodWeekly: "Неделя",
    profileSettings: "Настройки профиля",
    registeredAt: "Дата регистрации",
    noFeaturedBadges: "Нет избранных бейджей",
    adminOverview: "Панель администратора",
    adminOverviewHint: "Быстрые метрики и управление контентом в одном месте.",
    usersRegistered: "Зарегистрировано пользователей",
    usersOnlineNow: "Сейчас онлайн",
    activeChallenges: "Активных заданий",
    coursesPublished: "Опубликованных курсов",
    lessonsTotal: "Всего уроков",
    championshipsTotal: "Всего чемпионатов",
    solvesTotal: "Всего решений",
  },
};

window.t = (key) => window.I18N[window.state.language]?.[key] || window.I18N.en[key] || key;
window.DEFAULT_AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect width='100%25' height='100%25' fill='%23101933'/%3E%3Ccircle cx='32' cy='24' r='12' fill='%235b6b9a'/%3E%3Crect x='14' y='40' width='36' height='16' rx='8' fill='%235b6b9a'/%3E%3C/svg%3E";

window.authHeaders = function authHeaders(json = true) {
  const headers = window.state.token ? { Authorization: window.state.token } : {};
  if (json) headers["Content-Type"] = "application/json";
  return headers;
};

window.api = async function api(path, options = {}) {
  const response = await fetch(path, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
};

window.stars = function stars(n) {
  return "★".repeat(Number(n || 1)) + "☆".repeat(Math.max(0, 5 - Number(n || 1)));
};

window.escapeHtml = function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
};

window.setTheme = function setTheme(theme) {
  document.body.dataset.theme = theme || "dark";
};

window.saveAuth = function saveAuth(payload) {
  window.state.token = payload.token;
  window.state.user = payload.user;
  localStorage.setItem("token", payload.token);
  localStorage.setItem("user", JSON.stringify(payload.user));
};

window.logout = function logout() {
  window.state.token = null;
  window.state.user = null;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.render();
};
