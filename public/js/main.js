window.render = async function render() {
  if (!state.token || !state.user) return authView();
  try {
    const me = await api("/api/me", { headers: authHeaders(false) });
    setTheme(me.theme || "dark");
    const pages = {
      dashboard: dashboardView,
      tasks: tasksView,
      courses: coursesView,
      championships: championshipsView,
      achievements: achievementsView,
      support: supportView,
      leaderboard: leaderboardView,
      profile: profileView,
      admin: adminView,
    };
    await (pages[state.page] || dashboardView)(me);
  } catch {
    logout();
  }
};

render();
