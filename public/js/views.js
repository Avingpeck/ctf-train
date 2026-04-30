window.authView = function authView() {
  app.innerHTML = `
  <div class="auth-page">
    <div class="bg-glow"></div>
    <div class="particles" id="auth-particles"></div>
    <div class="auth-container">
      <div class="auth-header">
        <div class="logo-icon">🛡️</div>
        <h1>HackerLab</h1>
        <p>CTF Platform</p>
        <select id="languageSelectAuth" class="lang-select">
          <option value="en">EN</option>
          <option value="ru">RU</option>
        </select>
      </div>
      <div class="auth-cards">
        <section class="auth-card">
          <div class="card-icon">🔑</div>
          <h2>${t("login")}</h2>
          <form id="loginForm">
            <input name="email" type="email" placeholder="${t("email")}" required />
            <input name="password" type="password" placeholder="${t("password")}" required />
            <button class="btn-primary">${t("signIn")}</button>
          </form>
        </section>
        <section class="auth-card">
          <div class="card-icon">🚀</div>
          <h2>${t("register")}</h2>
          <form id="regForm">
            <input name="username" minlength="3" placeholder="${t("username")}" required />
            <input name="email" type="email" placeholder="${t("email")}" required />
            <input name="password" type="password" minlength="8" placeholder="${t("password")}" required />
            <button class="btn-primary">${t("createAccount")}</button>
          </form>
        </section>
      </div>
    </div>
  </div>`;
  
  // Generate particles for auth page
  const container = document.getElementById('auth-particles');
  if (container) {
    const colors = ['#5d8bff', '#3dd39f', '#ff5f7e', '#a855f7'];
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.animationDelay = Math.random() * 20 + 's';
      p.style.animationDuration = (15 + Math.random() * 15) + 's';
      container.appendChild(p);
    }
  }
  
  const authLangSelect = document.getElementById("languageSelectAuth");
  authLangSelect.value = state.language;
  authLangSelect.onchange = () => {
    state.language = authLangSelect.value;
    localStorage.setItem("language", state.language);
    render();
  };

  document.getElementById("loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const payload = await api("/api/login", {
      method: "POST",
      headers: authHeaders(true),
      body: JSON.stringify(Object.fromEntries(f.entries())),
    });
    saveAuth(payload);
    render();
  };

  document.getElementById("regForm").onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const data = await api("/api/register", {
      method: "POST",
      headers: authHeaders(true),
      body: JSON.stringify(Object.fromEntries(f.entries())),
    });
    alert(data.message);
  };
};

window.shell = function shell(content, me) {
  const isAdmin = Boolean(me?.is_admin || state.user?.isAdmin);
  app.innerHTML = `
    <div class="page">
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
            <span class="user-level">Lv.${me.level}</span>
            <span class="user-name">${me.username}</span>
          </div>
          <select id="languageSelectApp" class="header-select">
            <option value="en">EN</option>
            <option value="ru">RU</option>
          </select>
          <button id="toggleTheme" class="icon-btn">🌙</button>
          <button class="btn-danger" id="logoutBtn">${t("logout")}</button>
        </div>
      </header>
      <nav class="app-nav">
        <button data-page="dashboard" class="nav-item">📊 ${t("dashboard")}</button>
        <button data-page="tasks" class="nav-item">🎯 ${t("tasks")}</button>
        <button data-page="courses" class="nav-item">📚 ${t("learning")}</button>
        <button data-page="championships" class="nav-item">🏆 ${t("championships")}</button>
        <button data-page="achievements" class="nav-item">🏅 ${t("achievements")}</button>
        <button data-page="support" class="nav-item">💬 ${t("support")}</button>
        <button data-page="leaderboard" class="nav-item">🔥 ${t("top100")}</button>
        <button data-page="profile" class="nav-item">👤 ${t("profile")}</button>
        ${isAdmin ? `<button data-page="admin" class="nav-item admin-btn">⚙️ ${t("admin")}</button>` : ""}
      </nav>
      <div class="content-area">
        ${content}
      </div>
    </div>`;

  document.querySelectorAll("[data-page]").forEach((btn) => {
    btn.onclick = () => {
      state.page = btn.dataset.page;
      render();
    };
  });
  const appLangSelect = document.getElementById("languageSelectApp");
  appLangSelect.value = state.language;
  appLangSelect.onchange = () => {
    state.language = appLangSelect.value;
    localStorage.setItem("language", state.language);
    render();
  };
  document.getElementById("logoutBtn").onclick = logout;
  document.getElementById("toggleTheme").onclick = async () => {
    const next = document.body.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    await api("/api/profile", {
      method: "PUT",
      headers: authHeaders(true),
      body: JSON.stringify({ theme: next }),
    });
  };
};

window.dashboardView = async function dashboardView(me) {
  const d = await api("/api/dashboard", { headers: authHeaders(false) });
  shell(`
    <div class="grid grid-3">
      <div class="panel"><h3>${t("rank")}</h3><div>#${d.rank || "-"}</div></div>
      <div class="panel"><h3>${t("points")}</h3><div>${d.me?.total_points || 0}</div></div>
      <div class="panel"><h3>${t("solvedCount")}</h3><div>${d.me?.solved_count || 0}</div></div>
    </div>
    <div class="grid grid-2">
      <section class="panel"><h3>${t("recentTasks7d")}</h3>${d.recentTasks.map(t => `<div>${t.title} (${t.points})</div>`).join("") || `<div class='small'>${t("noRecentTasks")}</div>`}</section>
      <section class="panel"><h3>Top 10</h3><table><tr><th>User</th><th>Points</th><th>Solved</th></tr>${d.top10.map(r=>`<tr><td>${r.username}</td><td>${r.total_points}</td><td>${r.solved_count}</td></tr>`).join("")}</table></section>
    </div>
    <section class="panel"><h3>${t("announcements")}</h3>${d.announcements.map(a=>`<div><strong>${a.title}</strong><p>${a.body}</p></div>`).join("") || `<div class='small'>${t("noAnnouncements")}</div>`}</section>
  `, me);
};

window.openChallengeModal = function openChallengeModal(challenge, solved) {
  const modal = document.createElement("div");
  modal.className = "modal-backdrop";
  modal.innerHTML = `
    <div class="modal-card">
      <div class="row-between">
        <h3>${escapeHtml(challenge.title)}</h3>
        <button id="closeChallengeModal">✕</button>
      </div>
      <p class="small">${escapeHtml(challenge.category_name || "")} | ${challenge.points} pts | ${stars(challenge.difficulty_stars)}</p>
      <p>${escapeHtml(challenge.description || "")}</p>
      ${challenge.hint ? `<p class="small">Hint: ${escapeHtml(challenge.hint)}</p>` : ""}
      <form id="challengeSubmitForm" class="grid">
        <input id="challengeFlagInput" name="flag" placeholder="flag{...}" required ${solved ? "disabled" : ""} />
        <button id="challengeSubmitBtn" ${solved ? "disabled" : ""}>${solved ? t("solved") : "Submit flag"}</button>
      </form>
      <div id="challengeSubmitMsg" class="small">${solved ? "You have already solved this challenge." : ""}</div>
    </div>
  `;
  document.body.appendChild(modal);
  const close = () => modal.remove();
  modal.querySelector("#closeChallengeModal").onclick = close;
  modal.onclick = (e) => { if (e.target === modal) close(); };

  const form = modal.querySelector("#challengeSubmitForm");
  const input = modal.querySelector("#challengeFlagInput");
  const button = modal.querySelector("#challengeSubmitBtn");
  const message = modal.querySelector("#challengeSubmitMsg");
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = "Submitting...";
    message.textContent = "";
    try {
      const payload = await api(`/api/challenges/${challenge.id}/submit`, {
        method: "POST",
        headers: authHeaders(true),
        body: JSON.stringify({ flag: input.value }),
      });
      if (payload.alreadySolved) {
        message.textContent = "You have already solved this challenge.";
        input.disabled = true;
        button.textContent = t("solved");
        return;
      }
      if (payload.success) {
        message.textContent = "Challenge solved!";
        input.disabled = true;
        button.textContent = t("solved");
        const index = state.challenges.findIndex((c) => Number(c.id) === Number(challenge.id));
        if (index >= 0) state.challenges[index].solved_by_me = 1;
        setTimeout(() => render(), 300);
        return;
      }
      message.textContent = payload.message || "Incorrect flag";
      button.disabled = false;
      button.textContent = "Submit flag";
    } catch (err) {
      message.textContent = err.message || "Failed to submit flag.";
      button.disabled = false;
      button.textContent = "Submit flag";
    }
  };
};

window.tasksView = async function tasksView(me) {
  const [categories, challenges] = await Promise.all([
    api("/api/categories"),
    api(`/api/challenges?lang=${state.language}`, { headers: authHeaders(false) }),
  ]);
  state.challenges = challenges;
  const filteredChallenges = state.selectedCategoryId
    ? challenges.filter((c) => Number(c.category_id) === Number(state.selectedCategoryId))
    : challenges;
  const selectedCategory = state.selectedCategoryId
    ? categories.find((c) => Number(c.id) === Number(state.selectedCategoryId))
    : null;
  shell(`
    <section class="panel">
      <div class="row-between">
        <h3>${t("categories")}</h3>
        ${selectedCategory ? `<button id="showAllChallengesBtn">${t("showAllChallenges")}</button>` : ""}
      </div>
      <div class="grid grid-3">
        ${categories.map((c) => `
          <article class="task-card category-card" data-category-id="${c.id}">
            <h4>${escapeHtml(c.name)}</h4>
            <p class="small">${escapeHtml(c.description || t("categoryNoDescription"))}</p>
            <div class="small">${c.tasks_count} ${t("challengesLabel")}</div>
          </article>
        `).join("")}
      </div>
    </section>
    <section class="grid grid-2">
      ${selectedCategory ? `<div class="panel"><strong>${escapeHtml(selectedCategory.name)}</strong> ${t("challengesLabel")}</div>` : ""}
      ${filteredChallenges.map(c => `
        <article class="task-card challenge-card ${Number(c.solved_by_me) ? "solved" : ""}" data-challenge-id="${c.id}">
          <div class="small">${c.category_name}</div>
          <h3>${escapeHtml(c.title)}</h3>
          <p>${escapeHtml((c.description || "").slice(0, 140))}${(c.description || "").length > 140 ? "..." : ""}</p>
          <div class="row-between">
            <span>${c.points} pts</span>
            <span class="difficulty">${stars(c.difficulty_stars)}</span>
          </div>
          ${Number(c.solved_by_me) ? `<div class="solved-badge">✅ ${t("solved")}</div>` : `<div class="small">${t("clickToSolve")}</div>`}
        </article>
      `).join("")}
    </section>
  `, me);
  const showAllBtn = document.getElementById("showAllChallengesBtn");
  if (showAllBtn) showAllBtn.onclick = () => { state.selectedCategoryId = null; render(); };
  document.querySelectorAll(".category-card").forEach((card) => {
    card.onclick = () => { state.selectedCategoryId = Number(card.dataset.categoryId); state.page = "tasks"; render(); };
  });
  document.querySelectorAll(".challenge-card").forEach((card) => {
    card.onclick = async () => {
      const challengeId = Number(card.dataset.challengeId);
      const challenge = await api(`/api/challenges/${challengeId}?lang=${state.language}`, { headers: authHeaders(false) });
      openChallengeModal(challenge, Number(card.classList.contains("solved")));
    };
  });
};

window.coursesView = async function coursesView(me) {
  const courses = await api("/api/courses", { headers: authHeaders(false) });
  if (!courses.length) {
    shell(`<section class="panel"><h3>${t("learning")}</h3><div class="small">${t("coursesEmpty")}</div></section>`, me);
    return;
  }

  const selectedCourseId = Number(state.selectedCourseId || courses[0].id);
  state.selectedCourseId = selectedCourseId;

  let selectedCourse = null;
  try {
    selectedCourse = await api(`/api/courses/${selectedCourseId}`, { headers: authHeaders(false) });
  } catch {
    state.selectedCourseId = courses[0].id;
    selectedCourse = await api(`/api/courses/${courses[0].id}`, { headers: authHeaders(false) });
  }

  const totalLessons = (selectedCourse.modules || []).reduce((sum, mod) => sum + (mod.lessons || []).length, 0);
  const completedLessons = (selectedCourse.modules || []).reduce(
    (sum, mod) => sum + (mod.lessons || []).filter((lesson) => Number(lesson.is_completed) === 1).length,
    0
  );

  shell(`
    <section class="panel">
      <h3>${t("learning")}</h3>
      <div class="small">${t("coursesIntro")}</div>

      <div class="course-tabs">
        ${courses.map((course) => `
          <button class="course-tab ${Number(course.id) === Number(selectedCourse.id) ? "course-tab-active" : ""}" data-course-id="${course.id}">
            <span>${escapeHtml(course.title)}</span>
            <span class="small">${Number(course.completed_lessons || 0)} ${t("lessonsDoneShort")}</span>
          </button>
        `).join("")}
      </div>
    </section>

    <section class="panel">
      <div class="row-between">
        <h4>${escapeHtml(selectedCourse.title)}</h4>
        <span class="small">${completedLessons}/${totalLessons} ${t("lessonsCompleted")}</span>
      </div>
      <p class="small">${escapeHtml(selectedCourse.description || t("noDescription"))}</p>

      <div class="learning-modules">
        ${(selectedCourse.modules || []).map((module) => `
          <article class="task-card learning-module-card">
            <div class="row-between">
              <strong>${escapeHtml(module.title)}</strong>
              <span class="small">${(module.lessons || []).length} ${t("lessonsLabel")}</span>
            </div>
            <p class="small">${escapeHtml(module.description || t("moduleNoDescription"))}</p>

            <div class="grid">
              ${(module.lessons || []).map((lesson) => `
                <div class="lesson-item">
                  <div class="row-between">
                    <div>
                      <strong>${escapeHtml(lesson.title)}</strong>
                      ${Number(lesson.is_completed) ? `<span class="solved-badge">${t("completed")}</span>` : ""}
                    </div>
                    <div class="row">
                      <button class="lesson-toggle-btn" data-lesson-id="${lesson.id}">${t("openLesson")}</button>
                      ${Number(lesson.is_completed)
                        ? ""
                        : `<button class="btn-primary lesson-complete-btn" data-lesson-id="${lesson.id}">${t("markCompleted")}</button>`}
                    </div>
                  </div>
                  <div id="lesson-content-${lesson.id}" class="hidden small lesson-content">
                    <div>${escapeHtml(lesson.theory_content || t("lessonTheoryEmpty")).replaceAll("\n", "<br/>")}</div>
                    ${lesson.practice_challenge_id ? `<div style="margin-top:8px;">${t("practiceChallengeId")}: ${lesson.practice_challenge_id}</div>` : ""}
                  </div>
                </div>
              `).join("") || `<div class="small">${t("moduleLessonsEmpty")}</div>`}
            </div>
          </article>
        `).join("") || `<div class="small">${t("courseModulesEmpty")}</div>`}
      </div>
    </section>
  `, me);

  document.querySelectorAll(".course-tab").forEach((tab) => {
    tab.onclick = () => {
      state.selectedCourseId = Number(tab.dataset.courseId);
      render();
    };
  });

  document.querySelectorAll(".lesson-toggle-btn").forEach((btn) => {
    btn.onclick = () => {
      const content = document.getElementById(`lesson-content-${btn.dataset.lessonId}`);
      if (!content) return;
      content.classList.toggle("hidden");
      btn.textContent = content.classList.contains("hidden") ? t("openLesson") : t("hideLesson");
    };
  });

  document.querySelectorAll(".lesson-complete-btn").forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/lessons/${btn.dataset.lessonId}/complete`, {
        method: "POST",
        headers: authHeaders(false),
      });
      render();
    };
  });
};

window.championshipsView = async function championshipsView(me) {
  const champs = await api("/api/championships");
  shell(`<section class="panel"><h3>${t("upcomingPastChampionships")}</h3>${champs.map(c => `<div><strong>${c.title}</strong><div>${c.description || ""}</div><div class="small">${c.start_at} - ${c.end_at}</div></div>`).join("")}</section>`, me);
};

window.achievementsView = async function achievementsView(me) {
  const [a, profile] = await Promise.all([api(`/api/achievements/${state.user.id}`), api("/api/me", { headers: authHeaders(false) })]);
  const selectedCodes = new Set((profile.featured_badges || []).map((b) => b.code));
  shell(`
    <section class="panel">
      <h3>${t("achievementsTitle")}</h3>
      <div class="badge-grid">
        ${a.map(x => `
          <label class="badge-card">
            <input type="checkbox" class="featuredBadgeCheckbox" value="${x.code}" ${selectedCodes.has(x.code) ? "checked" : ""} />
            <div><strong>${x.name}</strong></div>
            <div class="small">${x.description}</div>
            <div class="small">${x.awarded_at || ""}</div>
          </label>
        `).join("")}
      </div>
      <button id="saveFeaturedBadgesBtn">${t("saveFeatured")}</button>
    </section>
  `, me);
  const saveBtn = document.getElementById("saveFeaturedBadgesBtn");
  saveBtn.onclick = async () => {
    const codes = [...document.querySelectorAll(".featuredBadgeCheckbox:checked")].map((el) => el.value).slice(0, 3);
    try {
      await api("/api/profile/featured-badges", { method: "PUT", headers: authHeaders(true), body: JSON.stringify({ badge_codes: codes }) });
      alert("Featured badges updated.");
    } catch {
      alert("Featured badges endpoint is unavailable (404). Restart backend so new routes are loaded.");
    }
  };
};

window.supportView = async function supportView(me) {
  const tickets = await api("/api/support/tickets", { headers: authHeaders(false) });
  shell(`
    <section class="panel">
      <h3>${t("createTicket")}</h3>
      <form id="ticketForm" class="grid">
        <input name="subject" placeholder="${t("subject")}" required />
        <textarea name="message" placeholder="${t("message")}" required></textarea>
        <input name="screenshot" type="file" />
        <button>${t("send")}</button>
      </form>
    </section>
    <section class="panel">
      <h3>${t("yourTickets")}</h3>
      ${tickets.map(t => `<div><strong>#${t.id}</strong> ${t.subject} - ${t.status}</div>`).join("") || `<div class='small'>${t("noTicketsYet")}</div>`}
    </section>
  `, me);
  document.getElementById("ticketForm").onsubmit = async (e) => {
    e.preventDefault();
    await api("/api/support/tickets", { method: "POST", headers: { Authorization: state.token }, body: new FormData(e.target) });
    alert("Ticket created");
    render();
  };
};

window.openMiniProfileModal = function openMiniProfileModal(user) {
  const modal = document.createElement("div");
  modal.className = "modal-backdrop";
  modal.innerHTML = `
    <div class="modal-card">
      <div class="row-between">
        <h3>${t("profileMini")}</h3>
        <button id="closeMiniProfile">✕</button>
      </div>
      <div class="row">
        <img class="leaderboard-avatar" src="${user.avatar_url || DEFAULT_AVATAR}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" style="width:56px;height:56px;" />
        <div>
          <div><strong>${escapeHtml(user.username)}</strong></div>
          <div class="small">${escapeHtml(user.level_title || "")} Lv.${user.level || 1}</div>
          <div class="small">${user.total_points || 0} pts, ${user.solved_count || 0} solved</div>
        </div>
      </div>
      <p>${escapeHtml(user.bio || "")}</p>
      <div class="featured-badges">
        ${(user.featured_badges || []).map((b) => `<span class="featured-pill">${escapeHtml(b.name)}</span>`).join("") || `<span class='small'>${t("noFeaturedBadges")}</span>`}
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector("#closeMiniProfile").onclick = () => modal.remove();
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
};

window.leaderboardView = async function leaderboardView(me) {
  const lb = await api(`/api/leaderboard?period=${state.leaderboardPeriod}`);
  shell(`
    <section class="panel">
      <h3>${t("leaderboard")}</h3>
      <div class="row">
        <button data-p="global">${t("periodGlobal")}</button>
        <button data-p="monthly">${t("periodMonthly")}</button>
        <button data-p="weekly">${t("periodWeekly")}</button>
      </div>
      <table><tr><th>#</th><th>User</th><th>Points</th><th>Solved</th></tr>
      ${lb.map((r, i) => `<tr>
        <td>${i + 1}</td>
        <td><div class="leaderboard-user" data-user-id="${r.id}">
            <img class="leaderboard-avatar" src="${r.avatar_url || DEFAULT_AVATAR}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" />
            <span>${escapeHtml(r.username)}</span>
        </div></td>
        <td>${r.points}</td><td>${r.solved_count}</td>
      </tr>`).join("")}
      </table>
    </section>
  `, me);
  document.querySelectorAll("[data-p]").forEach((b) => { b.onclick = () => { state.leaderboardPeriod = b.dataset.p; render(); }; });
  document.querySelectorAll(".leaderboard-user").forEach((node) => {
    node.onclick = async () => { const user = await api(`/api/users/${node.dataset.userId}/public`); openMiniProfileModal(user); };
  });
};

window.profileView = async function profileView(me) {
  const profile = await api("/api/me", { headers: authHeaders(false) });
  setTheme(profile.theme || "dark");
  shell(`
    <section class="panel">
      <h3>${t("profileSettings")}</h3>
      <div class="small">${t("registeredAt")}: ${profile.created_at}</div>
      <div class="row">
        <img src="${profile.avatar_url || DEFAULT_AVATAR}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" style="width:60px;height:60px;border-radius:50%;object-fit:cover;background:#000;" />
        <img src="${profile.cover_url || ""}" alt="" style="width:130px;height:60px;object-fit:cover;background:#000;" />
      </div>
      <div class="featured-badges">
        ${(profile.featured_badges || []).map((b) => `<span class="featured-pill">${escapeHtml(b.name)}</span>`).join("") || `<span class='small'>${t("noFeaturedBadges")}</span>`}
      </div>
      <form id="profileForm" class="grid">
        <textarea name="bio" placeholder="Bio">${profile.bio || ""}</textarea>
        <input name="github_url" placeholder="GitHub URL" value="${profile.github_url || ""}" />
        <input name="twitter_url" placeholder="Twitter URL" value="${profile.twitter_url || ""}" />
        <input name="website_url" placeholder="Website URL" value="${profile.website_url || ""}" />
        <select name="theme"><option value="dark">Dark</option><option value="light">Light</option></select>
        <button>Save profile</button>
      </form>
      <form id="avatarForm" class="row"><input type="file" name="avatar" required /><button>Upload avatar</button></form>
      <form id="coverForm" class="row"><input type="file" name="cover" required /><button>Upload cover</button></form>
    </section>
  `, me);
  document.querySelector("#profileForm select[name=theme]").value = profile.theme || "dark";
  document.getElementById("profileForm").onsubmit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    await api("/api/profile", { method: "PUT", headers: authHeaders(true), body: JSON.stringify(body) });
    setTheme(body.theme);
    alert("Profile updated");
  };
  document.getElementById("avatarForm").onsubmit = async (e) => {
    e.preventDefault();
    await api("/api/profile/avatar", { method: "POST", headers: { Authorization: state.token }, body: new FormData(e.target) });
    render();
  };
  document.getElementById("coverForm").onsubmit = async (e) => {
    e.preventDefault();
    await api("/api/profile/cover", { method: "POST", headers: { Authorization: state.token }, body: new FormData(e.target) });
    render();
  };
};

window.adminView = async function adminView(me) {
  if (!Boolean(me?.is_admin || state.user?.isAdmin)) { state.page = "dashboard"; return render(); }
  const categories = await api("/api/categories");
  const courses = await api("/api/courses", { headers: authHeaders(false) });
  const announcements = await api("/api/admin/announcements", { headers: authHeaders(false) });
  const challenges = await api(`/api/challenges?lang=${state.language}`, { headers: authHeaders(false) });
  const championships = await api("/api/championships");
  const analytics = await api("/api/admin/analytics", { headers: authHeaders(false) });
  const courseDetails = await Promise.all(courses.map((course) => api(`/api/courses/${course.id}`, { headers: authHeaders(false) })));
  const modules = courseDetails.flatMap((course) => (course.modules || []).map((module) => ({ id: module.id, title: module.title, courseTitle: course.title })));
  const lessons = courseDetails.flatMap((course) =>
    (course.modules || []).flatMap((module) =>
      (module.lessons || []).map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        moduleTitle: module.title,
        courseTitle: course.title,
      }))
    )
  );
  shell(`
    <section class="panel">
      <h3>${t("adminOverview")}</h3>
      <div class="small">${t("adminOverviewHint")}</div>
      <div class="grid grid-3 admin-stats-grid">
        <div class="task-card"><div class="small">${t("usersRegistered")}</div><strong>${analytics.total_users}</strong></div>
        <div class="task-card"><div class="small">${t("usersOnlineNow")}</div><strong>${analytics.online_now}</strong></div>
        <div class="task-card"><div class="small">${t("activeChallenges")}</div><strong>${analytics.active_challenges}</strong></div>
        <div class="task-card"><div class="small">${t("coursesPublished")}</div><strong>${analytics.published_courses}</strong></div>
        <div class="task-card"><div class="small">${t("lessonsTotal")}</div><strong>${analytics.lessons_total}</strong></div>
        <div class="task-card"><div class="small">${t("championshipsTotal")}</div><strong>${analytics.championships_total}</strong></div>
      </div>
      <div class="small">${t("solvesTotal")}: ${analytics.solves_total}</div>
    </section>
    <section class="panel"><h3>${t("adminTools")}</h3><div class="small">Create tasks, courses, and announcements.</div></section>
    <section class="panel"><h3>Create challenge</h3>
      <form id="adminChallengeForm" class="grid">
        <input name="title" placeholder="Title" required />
        <input name="title_ru" placeholder="Title (RU)" />
        <textarea name="description" placeholder="Description" required></textarea>
        <textarea name="description_ru" placeholder="Description (RU)"></textarea>
        <select name="category_id" required>${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join("")}</select>
        <input name="points" type="number" min="1" placeholder="Points" required />
        <input name="flag" placeholder="flag{...}" required />
        <input name="hint" placeholder="Hint (optional)" />
        <input name="hint_ru" placeholder="Hint (RU, optional)" />
        <input name="difficulty_stars" type="number" min="1" max="5" value="1" required />
        <input name="files" type="file" multiple />
        <button>Create challenge</button>
      </form>
    </section>
    <section class="panel"><h3>Create course</h3>
      <form id="adminCourseForm" class="grid">
        <input name="title" placeholder="Course title" required />
        <textarea name="description" placeholder="Course description"></textarea>
        <input name="cover" type="file" />
        <button>Create course</button>
      </form>
    </section>
    <section class="panel"><h3>${t("addModule")}</h3>
      <form id="adminModuleForm" class="grid">
        <select name="course_id" required>${courses.map((course) => `<option value="${course.id}">${escapeHtml(course.title)}</option>`).join("")}</select>
        <input name="title" placeholder="Module title" required />
        <textarea name="description" placeholder="Module description"></textarea>
        <input name="sort_order" type="number" min="0" value="0" />
        <button>${t("addModule")}</button>
      </form>
    </section>
    <section class="panel"><h3>${t("addLesson")}</h3>
      <form id="adminLessonForm" class="grid">
        <select name="module_id" required>${modules.map((module) => `<option value="${module.id}">${escapeHtml(module.courseTitle)} :: ${escapeHtml(module.title)}</option>`).join("")}</select>
        <input name="title" placeholder="Lesson title" required />
        <textarea name="theory_content" placeholder="Theory content"></textarea>
        <input name="practice_challenge_id" type="number" min="1" placeholder="Practice challenge ID (optional)" />
        <input name="sort_order" type="number" min="0" value="0" />
        <button>${t("addLesson")}</button>
      </form>
    </section>
    <section class="panel"><h3>Create announcement</h3>
      <form id="adminAnnouncementForm" class="grid">
        <input name="title" placeholder="Announcement title" required />
        <textarea name="body" placeholder="Announcement body" required></textarea>
        <button>Publish announcement</button>
      </form>
    </section>
    <section class="panel"><h3>${t("createChampionship")}</h3>
      <form id="adminChampionshipForm" class="grid">
        <input name="title" placeholder="${t("championshipTitle")}" required />
        <textarea name="description" placeholder="${t("championshipDescription")}"></textarea>
        <div class="grid grid-2">
          <input name="start_at" type="datetime-local" required />
          <input name="end_at" type="datetime-local" required />
        </div>
        <input name="cover" type="file" />
        <div class="task-card">
          <div class="small">${t("championshipTasksHelp")}</div>
          <div class="grid grid-2">
            ${challenges.map((challenge) => `
              <label class="small">
                <input type="checkbox" class="champ-challenge-checkbox" value="${challenge.id}" />
                ${escapeHtml(challenge.title)} (${challenge.points} pts)
              </label>
            `).join("") || `<div class="small">${t("noChallengesForChampionship")}</div>`}
          </div>
        </div>
        <button class="btn-primary">${t("createChampionship")}</button>
      </form>
    </section>
    <section class="panel">
      <h3>${t("manageAnnouncements")}</h3>
      <div class="grid">
        ${announcements.filter((a) => Number(a.is_active) === 1).map((a) => `
          <article class="task-card announcement-item">
            <div class="row-between">
              <strong>${escapeHtml(a.title)}</strong>
              <button class="btn-danger announcement-delete-btn" data-announcement-id="${a.id}">${t("deleteAnnouncement")}</button>
            </div>
            <p class="small">${escapeHtml(a.body || "")}</p>
            <div class="small">${a.created_at || ""}</div>
          </article>
        `).join("") || `<div class="small">${t("announcementsEmpty")}</div>`}
      </div>
    </section>
    <section class="panel">
      <h3>${t("manageChallenges")}</h3>
      <div class="grid">
        ${challenges.map((challenge) => `
          <article class="task-card row-between">
            <div>
              <strong>${escapeHtml(challenge.title)}</strong>
              <div class="small">#${challenge.id} | ${challenge.points} pts</div>
            </div>
            <button class="btn-danger admin-delete-btn" data-kind="challenge" data-id="${challenge.id}" data-confirm="${t("confirmDeleteChallenge")}">${t("deleteItem")}</button>
          </article>
        `).join("") || `<div class="small">${t("noChallengesForManage")}</div>`}
      </div>
    </section>
    <section class="panel">
      <h3>${t("manageCourses")}</h3>
      <div class="grid">
        ${courses.map((course) => `
          <article class="task-card row-between">
            <div>
              <strong>${escapeHtml(course.title)}</strong>
              <div class="small">#${course.id}</div>
            </div>
            <button class="btn-danger admin-delete-btn" data-kind="course" data-id="${course.id}" data-confirm="${t("confirmDeleteCourse")}">${t("deleteItem")}</button>
          </article>
        `).join("") || `<div class="small">${t("noCoursesForManage")}</div>`}
      </div>
    </section>
    <section class="panel">
      <h3>${t("manageModules")}</h3>
      <div class="grid">
        ${modules.map((module) => `
          <article class="task-card row-between">
            <div>
              <strong>${escapeHtml(module.title)}</strong>
              <div class="small">${escapeHtml(module.courseTitle)} | #${module.id}</div>
            </div>
            <button class="btn-danger admin-delete-btn" data-kind="module" data-id="${module.id}" data-confirm="${t("confirmDeleteModule")}">${t("deleteItem")}</button>
          </article>
        `).join("") || `<div class="small">${t("noModulesForManage")}</div>`}
      </div>
    </section>
    <section class="panel">
      <h3>${t("manageLessons")}</h3>
      <div class="grid">
        ${lessons.map((lesson) => `
          <article class="task-card row-between">
            <div>
              <strong>${escapeHtml(lesson.title)}</strong>
              <div class="small">${escapeHtml(lesson.courseTitle)} :: ${escapeHtml(lesson.moduleTitle)} | #${lesson.id}</div>
            </div>
            <button class="btn-danger admin-delete-btn" data-kind="lesson" data-id="${lesson.id}" data-confirm="${t("confirmDeleteLesson")}">${t("deleteItem")}</button>
          </article>
        `).join("") || `<div class="small">${t("noLessonsForManage")}</div>`}
      </div>
    </section>
    <section class="panel">
      <h3>${t("manageChampionships")}</h3>
      <div class="grid">
        ${championships.map((championship) => `
          <article class="task-card row-between">
            <div>
              <strong>${escapeHtml(championship.title)}</strong>
              <div class="small">#${championship.id} | ${championship.start_at} - ${championship.end_at}</div>
            </div>
            <button class="btn-danger admin-delete-btn" data-kind="championship" data-id="${championship.id}" data-confirm="${t("confirmDeleteChampionship")}">${t("deleteItem")}</button>
          </article>
        `).join("") || `<div class="small">${t("noChampionshipsForManage")}</div>`}
      </div>
    </section>
  `, me);

  document.getElementById("adminChallengeForm").onsubmit = async (e) => {
    e.preventDefault();
    await api("/api/admin/challenges", { method: "POST", headers: { Authorization: state.token }, body: new FormData(e.target) });
    alert("Challenge created."); e.target.reset();
  };
  document.getElementById("adminCourseForm").onsubmit = async (e) => {
    e.preventDefault();
    await api("/api/admin/courses", { method: "POST", headers: { Authorization: state.token }, body: new FormData(e.target) });
    alert("Course created."); e.target.reset();
  };
  document.getElementById("adminModuleForm").onsubmit = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target).entries());
    await api("/api/admin/modules", { method: "POST", headers: authHeaders(true), body: JSON.stringify(form) });
    alert("Module added."); render();
  };
  document.getElementById("adminLessonForm").onsubmit = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target).entries());
    await api("/api/admin/lessons", { method: "POST", headers: authHeaders(true), body: JSON.stringify(form) });
    alert("Lesson added."); render();
  };
  document.getElementById("adminAnnouncementForm").onsubmit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    await api("/api/admin/announcements", { method: "POST", headers: authHeaders(true), body: JSON.stringify(body) });
    alert("Announcement published.");
    e.target.reset();
    render();
  };

  document.getElementById("adminChampionshipForm").onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const challengeIds = [...document.querySelectorAll(".champ-challenge-checkbox:checked")].map((el) => Number(el.value));
    formData.set("challenge_ids", JSON.stringify(challengeIds));
    await api("/api/admin/championships", {
      method: "POST",
      headers: { Authorization: state.token },
      body: formData,
    });
    alert(t("championshipCreated"));
    render();
  };

  document.querySelectorAll(".announcement-delete-btn").forEach((btn) => {
    btn.onclick = async () => {
      const ok = confirm(t("confirmDeleteAnnouncement"));
      if (!ok) return;
      await api(`/api/admin/announcements/${btn.dataset.announcementId}`, {
        method: "DELETE",
        headers: authHeaders(false),
      });
      render();
    };
  });

  const deleteEndpointByKind = {
    challenge: "/api/admin/challenges/",
    course: "/api/admin/courses/",
    module: "/api/admin/modules/",
    lesson: "/api/admin/lessons/",
    championship: "/api/admin/championships/",
  };
  document.querySelectorAll(".admin-delete-btn").forEach((btn) => {
    btn.onclick = async () => {
      const ok = confirm(btn.dataset.confirm || t("confirmDeleteDefault"));
      if (!ok) return;
      const base = deleteEndpointByKind[btn.dataset.kind];
      if (!base) return;
      await api(`${base}${btn.dataset.id}`, { method: "DELETE", headers: authHeaders(false) });
      render();
    };
  });
};
