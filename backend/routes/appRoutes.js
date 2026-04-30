function registerAppRoutes(app, deps) {
  const {
    db,
    jwt,
    JWT_SECRET,
    auth,
    authOptional,
    adminOnly,
    upload,
    ensureMime,
    ALLOWED_IMAGE,
    ALLOWED_GENERIC,
    createTransporter,
    refreshUserStats,
    awardBadge,
    evaluateBadges,
    getLocalizedChallengeFields,
    path,
  } = deps;

  app.post("/api/register", async (req, res) => {
    try {
      const { email, password, username } = req.body;
      if (!email || !password || !username) return res.status(400).json({ error: "All fields are required." });
      if (password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });
      if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) return res.status(400).json({ error: "Invalid username." });
      const [exists] = await db.execute(`SELECT id FROM users WHERE email = ? OR username = ?`, [email, username]);
      if (exists.length) return res.status(400).json({ error: "Email or username already in use." });
      const hash = await deps.bcrypt.hash(password, 12);
      const [result] = await db.execute(
        `INSERT INTO users (email, password_hash, username, is_active) VALUES (?, ?, ?, 1)`,
        [email, hash, username]
      );
      await awardBadge(result.insertId, "registered");
      return res.json({ success: true, userId: result.insertId, message: "Registration complete. You can now log in." });
    } catch {
      return res.status(500).json({ error: "Registration failed." });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const [users] = await db.execute(`SELECT * FROM users WHERE email = ?`, [email]);
      if (!users.length) return res.status(401).json({ error: "Invalid credentials." });
      const user = users[0];
      const ok = await deps.bcrypt.compare(password || "", user.password_hash);
      if (!ok) return res.status(401).json({ error: "Invalid credentials." });
      if (!user.is_active) return res.status(403).json({ error: "Account is disabled." });
      await db.execute(`UPDATE users SET last_login = NOW() WHERE id = ?`, [user.id]);
      const token = jwt.sign({ id: user.id, email: user.email, isAdmin: !!user.is_admin }, JWT_SECRET, { expiresIn: "1d" });
      return res.json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          isAdmin: !!user.is_admin,
          total_points: user.total_points,
          solved_count: user.solved_count,
          level: user.level,
          level_title: user.level_title,
        },
      });
    } catch {
      return res.status(500).json({ error: "Login failed." });
    }
  });

  app.get("/api/me", auth, async (req, res) => {
    await db.execute(`UPDATE users SET last_seen_at = NOW() WHERE id = ?`, [req.user.id]);
    const [rows] = await db.execute(
      `SELECT id, email, username, is_admin, avatar_url, cover_url, bio, github_url, twitter_url, website_url,
              total_points, solved_count, level, level_title, xp, theme, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: "User not found." });
    const [badges] = await db.execute(
      `SELECT b.name, b.code, ub.awarded_at
       FROM user_badges ub
       JOIN badges b ON b.id = ub.badge_id
       WHERE ub.user_id = ?
       ORDER BY ub.awarded_at DESC`,
      [req.user.id]
    );
    const [featuredBadges] = await db.execute(
      `SELECT b.code, b.name, b.description, b.icon, ufb.slot
       FROM user_featured_badges ufb
       JOIN badges b ON b.id = ufb.badge_id
       WHERE ufb.user_id = ?
       ORDER BY ufb.slot ASC`,
      [req.user.id]
    );
    return res.json({ ...rows[0], badges, featured_badges: featuredBadges });
  });

  app.post("/api/profile/avatar", auth, (req, _res, next) => {
    req.uploadFolder = "avatars";
    next();
  }, upload.single("avatar"), ensureMime(ALLOWED_IMAGE), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });
    const url = `/uploads/avatars/${req.file.filename}`;
    await db.execute(`UPDATE users SET avatar_url = ? WHERE id = ?`, [url, req.user.id]);
    res.json({ success: true, avatar_url: url });
  });

  app.post("/api/profile/cover", auth, (req, _res, next) => {
    req.uploadFolder = "covers";
    next();
  }, upload.single("cover"), ensureMime(ALLOWED_IMAGE), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });
    const url = `/uploads/covers/${req.file.filename}`;
    await db.execute(`UPDATE users SET cover_url = ? WHERE id = ?`, [url, req.user.id]);
    res.json({ success: true, cover_url: url });
  });

  app.put("/api/profile", auth, async (req, res) => {
    const { bio, github_url, twitter_url, website_url, theme } = req.body;
    await db.execute(
      `UPDATE users
       SET bio = ?, github_url = ?, twitter_url = ?, website_url = ?, theme = COALESCE(?, theme)
       WHERE id = ?`,
      [bio || null, github_url || null, twitter_url || null, website_url || null, theme || null, req.user.id]
    );
    res.json({ success: true });
  });

  app.put("/api/profile/featured-badges", auth, async (req, res) => {
    const selected = Array.isArray(req.body.badge_codes) ? req.body.badge_codes.slice(0, 3) : [];
    const [owned] = await db.execute(
      `SELECT b.id, b.code
       FROM user_badges ub
       JOIN badges b ON b.id = ub.badge_id
       WHERE ub.user_id = ?`,
      [req.user.id]
    );
    const ownedMap = new Map(owned.map((b) => [b.code, b.id]));
    await db.execute(`DELETE FROM user_featured_badges WHERE user_id = ?`, [req.user.id]);
    let slot = 1;
    for (const code of selected) {
      if (!ownedMap.has(code)) continue;
      await db.execute(`INSERT INTO user_featured_badges (user_id, badge_id, slot) VALUES (?, ?, ?)`, [req.user.id, ownedMap.get(code), slot]);
      slot += 1;
    }
    res.json({ success: true });
  });

  app.get("/api/categories", async (_req, res) => {
    const [rows] = await db.execute(
      `SELECT c.id, c.name, c.slug, c.description, COUNT(ch.id) AS tasks_count
       FROM categories c
       LEFT JOIN challenges ch ON ch.category_id = c.id AND ch.is_active = 1 AND ch.is_archived = 0
       GROUP BY c.id
       ORDER BY c.sort_order, c.name`
    );
    res.json(rows);
  });

  app.get("/api/challenges", authOptional, async (req, res) => {
    try {
      const lang = String(req.query.lang || "en");
      const userId = req.user?.id ? Number(req.user.id) : null;
      const [rows] = await db.execute(
        `SELECT ch.id, ch.title, ch.title_ru, ch.description, ch.description_ru, ch.points, ch.difficulty_stars, ch.hint, ch.hint_ru, ch.solves_count,
                ch.created_at, ch.category_id, c.name AS category_name, c.slug AS category_slug,
                CASE WHEN us.user_id IS NULL THEN 0 ELSE 1 END AS solved_by_me
         FROM challenges ch
         JOIN categories c ON c.id = ch.category_id
         LEFT JOIN user_solved_challenges us ON us.challenge_id = ch.id AND us.user_id = ?
         WHERE ch.is_active = 1 AND ch.is_archived = 0
         ORDER BY ch.created_at DESC`,
        [userId]
      );
      res.json(rows.map((row) => getLocalizedChallengeFields(row, lang)));
    } catch (error) {
      console.error("GET /api/challenges failed:", error);
      res.status(500).json({ error: "Failed to load challenges." });
    }
  });

  app.get("/api/challenges/:id", async (req, res) => {
    const lang = String(req.query.lang || "en");
    const [rows] = await db.execute(
      `SELECT ch.*, c.name AS category_name
       FROM challenges ch JOIN categories c ON c.id = ch.category_id WHERE ch.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Challenge not found." });
    const [files] = await db.execute(`SELECT id, file_name, file_path FROM challenge_files WHERE challenge_id = ?`, [req.params.id]);
    const localized = getLocalizedChallengeFields(rows[0], lang);
    res.json({ ...localized, files });
  });

  app.post("/api/challenges/:id/submit", auth, async (req, res) => {
    try {
      const challengeId = Number(req.params.id);
      const flag = typeof req.body.flag === "string" ? req.body.flag : "";
      if (!challengeId || !flag) return res.status(400).json({ success: false, message: "Flag is required." });
      const [solved] = await db.execute(`SELECT id FROM user_solved_challenges WHERE user_id = ? AND challenge_id = ?`, [req.user.id, challengeId]);
      if (solved.length) return res.status(200).json({ success: false, alreadySolved: true, message: "You have already solved this challenge." });
      const [chRows] = await db.execute(`SELECT id, flag, points FROM challenges WHERE id = ? AND is_active = 1`, [challengeId]);
      if (!chRows.length) return res.status(400).json({ success: false, message: "Challenge not found." });
      const challenge = chRows[0];
      if (flag.trim() !== String(challenge.flag)) return res.status(200).json({ success: false, message: "Incorrect flag" });
      await db.execute(`INSERT INTO user_solved_challenges (user_id, challenge_id, solved_at, points_awarded) VALUES (?, ?, NOW(), ?)`, [req.user.id, challengeId, challenge.points]);
      await db.execute(`UPDATE challenges SET solves_count = solves_count + 1 WHERE id = ?`, [challengeId]);
      await refreshUserStats(req.user.id);
      await evaluateBadges(req.user.id, challengeId);
      return res.status(200).json({ success: true, message: "Flag correct!" });
    } catch (error) {
      console.error("POST /api/challenges/:id/submit failed:", error);
      return res.status(500).json({ success: false, message: "Server error while submitting flag." });
    }
  });

  app.get("/api/dashboard", auth, async (req, res) => {
    const [meRows] = await db.execute(`SELECT username, total_points, solved_count, level, level_title FROM users WHERE id = ?`, [req.user.id]);
    const [rankRows] = await db.execute(
      `SELECT 1 + COUNT(*) AS rank_pos
       FROM users u
       JOIN users me ON me.id = ?
       WHERE u.is_admin = 0
         AND u.is_active = 1
         AND (u.total_points > me.total_points OR (u.total_points = me.total_points AND u.solved_count > me.solved_count))`,
      [req.user.id]
    );
    const [recentTasks] = await db.execute(`SELECT id, title, points, created_at FROM challenges WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) ORDER BY created_at DESC LIMIT 10`);
    const [top10] = await db.execute(`SELECT username, total_points, solved_count FROM users WHERE is_admin = 0 AND is_active = 1 ORDER BY total_points DESC, solved_count DESC LIMIT 10`);
    const [announcements] = await db.execute(`SELECT id, title, body, created_at FROM announcements WHERE is_active = 1 ORDER BY created_at DESC LIMIT 10`);
    res.json({ me: meRows[0] || null, rank: rankRows[0]?.rank_pos || null, recentTasks, top10, announcements });
  });

  app.get("/api/leaderboard", async (req, res) => {
    const period = String(req.query.period || "global");
    const mode = period === "weekly" ? "AND sc.solved_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)" : period === "monthly" ? "AND sc.solved_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)" : "";
    const [rows] = await db.execute(
      `SELECT u.id, u.username, u.avatar_url, u.level, u.level_title, u.bio, COUNT(sc.id) AS solved_count, COALESCE(SUM(sc.points_awarded),0) AS points
       FROM users u
       LEFT JOIN user_solved_challenges sc ON sc.user_id = u.id ${mode}
       WHERE u.is_active = 1 AND u.is_admin = 0
       GROUP BY u.id
       ORDER BY points DESC, solved_count DESC
       LIMIT 100`
    );
    res.json(rows);
  });

  app.get("/api/users/:id/public", async (req, res) => {
    const [rows] = await db.execute(
      `SELECT id, username, avatar_url, bio, total_points, solved_count, level, level_title, created_at
       FROM users WHERE id = ? AND is_active = 1`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "User not found." });
    const [featured] = await db.execute(
      `SELECT b.code, b.name, b.icon
       FROM user_featured_badges ufb
       JOIN badges b ON b.id = ufb.badge_id
       WHERE ufb.user_id = ?
       ORDER BY ufb.slot ASC`,
      [req.params.id]
    );
    res.json({ ...rows[0], featured_badges: featured });
  });

  app.get("/api/achievements/:userId", async (req, res) => {
    const [rows] = await db.execute(
      `SELECT b.code, b.name, b.description, ub.awarded_at
       FROM user_badges ub
       JOIN badges b ON b.id = ub.badge_id
       WHERE ub.user_id = ?
       ORDER BY ub.awarded_at DESC`,
      [req.params.userId]
    );
    res.json(rows);
  });

  app.get("/api/courses", auth, async (req, res) => {
    const [courses] = await db.execute(`SELECT id, title, description, cover_url FROM courses WHERE is_published = 1 ORDER BY created_at DESC`);
    for (const c of courses) {
      const [progress] = await db.execute(
        `SELECT COUNT(*) AS completed
         FROM lesson_progress lp
         JOIN lessons l ON l.id = lp.lesson_id
         JOIN modules m ON m.id = l.module_id
         WHERE lp.user_id = ? AND lp.is_completed = 1 AND m.course_id = ?`,
        [req.user.id, c.id]
      );
      c.completed_lessons = progress[0].completed;
    }
    res.json(courses);
  });

  app.get("/api/courses/:id", auth, async (req, res) => {
    const [courseRows] = await db.execute(`SELECT * FROM courses WHERE id = ?`, [req.params.id]);
    if (!courseRows.length) return res.status(404).json({ error: "Course not found." });
    const [modules] = await db.execute(`SELECT * FROM modules WHERE course_id = ? ORDER BY sort_order`, [req.params.id]);
    for (const module of modules) {
      const [lessons] = await db.execute(
        `SELECT l.*, lp.is_completed
         FROM lessons l
         LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
         WHERE l.module_id = ?
         ORDER BY l.sort_order`,
        [req.user.id, module.id]
      );
      module.lessons = lessons;
    }
    res.json({ ...courseRows[0], modules });
  });

  app.post("/api/lessons/:id/complete", auth, async (req, res) => {
    await db.execute(
      `INSERT INTO lesson_progress (user_id, lesson_id, is_completed, completed_at)
       VALUES (?, ?, 1, NOW())
       ON DUPLICATE KEY UPDATE is_completed = 1, completed_at = NOW()`,
      [req.user.id, req.params.id]
    );
    res.json({ success: true });
  });

  app.get("/api/championships", async (_req, res) => {
    const [rows] = await db.execute(`SELECT * FROM championships ORDER BY start_at DESC`);
    res.json(rows);
  });

  app.get("/api/championships/:id/leaderboard", async (req, res) => {
    const [rows] = await db.execute(
      `SELECT u.username, COUNT(sc.id) AS solved_count, COALESCE(SUM(sc.points_awarded), 0) AS points
       FROM championship_tasks ct
       JOIN user_solved_challenges sc ON sc.challenge_id = ct.challenge_id
       JOIN users u ON u.id = sc.user_id
       WHERE ct.championship_id = ?
       GROUP BY u.id
       ORDER BY points DESC, solved_count DESC`,
      [req.params.id]
    );
    res.json(rows);
  });

  app.post("/api/support/tickets", auth, (req, _res, next) => {
    req.uploadFolder = "tickets";
    next();
  }, upload.single("screenshot"), ensureMime(ALLOWED_IMAGE), async (req, res) => {
    const { subject, message } = req.body;
    if (!subject || !message) return res.status(400).json({ error: "Subject and message are required." });
    const screenshot = req.file ? `/uploads/tickets/${req.file.filename}` : null;
    const [result] = await db.execute(`INSERT INTO support_tickets (user_id, subject, status, created_at) VALUES (?, ?, 'open', NOW())`, [req.user.id, subject]);
    await db.execute(`INSERT INTO support_ticket_messages (ticket_id, sender_user_id, message, screenshot_url, created_at) VALUES (?, ?, ?, ?, NOW())`, [result.insertId, req.user.id, message, screenshot]);
    res.json({ success: true, ticket_id: result.insertId });
  });

  app.get("/api/support/tickets", auth, async (req, res) => {
    const baseQuery = req.user.isAdmin
      ? `SELECT t.*, u.username FROM support_tickets t JOIN users u ON u.id = t.user_id ORDER BY t.updated_at DESC`
      : `SELECT t.*, u.username FROM support_tickets t JOIN users u ON u.id = t.user_id WHERE t.user_id = ? ORDER BY t.updated_at DESC`;
    const [tickets] = req.user.isAdmin ? await db.execute(baseQuery) : await db.execute(baseQuery, [req.user.id]);
    res.json(tickets);
  });

  app.get("/api/support/tickets/:id", auth, async (req, res) => {
    const [rows] = await db.execute(`SELECT * FROM support_tickets WHERE id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: "Ticket not found." });
    const ticket = rows[0];
    if (!req.user.isAdmin && Number(ticket.user_id) !== Number(req.user.id)) return res.status(403).json({ error: "Forbidden." });
    const [messages] = await db.execute(
      `SELECT m.*, u.username
       FROM support_ticket_messages m
       LEFT JOIN users u ON u.id = m.sender_user_id
       WHERE m.ticket_id = ?
       ORDER BY m.created_at ASC`,
      [req.params.id]
    );
    res.json({ ticket, messages });
  });

  app.post("/api/support/tickets/:id/reply", auth, async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message required." });
    const [rows] = await db.execute(
      `SELECT t.*, u.email FROM support_tickets t
       JOIN users u ON u.id = t.user_id WHERE t.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Ticket not found." });
    const ticket = rows[0];
    if (!req.user.isAdmin && Number(ticket.user_id) !== Number(req.user.id)) return res.status(403).json({ error: "Forbidden." });
    await db.execute(`INSERT INTO support_ticket_messages (ticket_id, sender_user_id, sender_admin_id, message, created_at) VALUES (?, ?, ?, ?, NOW())`, [req.params.id, req.user.isAdmin ? null : req.user.id, req.user.isAdmin ? req.user.id : null, message]);
    await db.execute(`UPDATE support_tickets SET status = 'answered', updated_at = NOW() WHERE id = ?`, [req.params.id]);
    if (req.user.isAdmin) {
      const transporter = await createTransporter();
      const body = `Your support ticket "${ticket.subject}" has a new admin reply:\n\n${message}`;
      if (transporter) {
        await transporter.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: ticket.email, subject: "Support ticket update", text: body });
      } else {
        console.log(`[DEV EMAIL] ${ticket.email}: ${body}`);
      }
    }
    res.json({ success: true });
  });

  app.post("/api/admin/challenges", auth, adminOnly, (req, _res, next) => {
    req.uploadFolder = "challenge-files";
    next();
  }, upload.array("files", 10), async (req, res) => {
    const { title, title_ru, description, description_ru, category_id, points, flag, hint, hint_ru, difficulty_stars } = req.body;
    if (!title || !description || !category_id || !points || !flag) return res.status(400).json({ error: "Missing required fields." });
    const [result] = await db.execute(
      `INSERT INTO challenges
       (title, title_ru, description, description_ru, category_id, points, flag, hint, hint_ru, difficulty_stars, is_active, is_archived, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, NOW())`,
      [title, title_ru || null, description, description_ru || null, category_id, points, flag, hint || null, hint_ru || null, Math.max(1, Math.min(5, Number(difficulty_stars) || 1))]
    );
    if (Array.isArray(req.files)) {
      for (const file of req.files) {
        if (!ALLOWED_GENERIC.has(file.mimetype)) continue;
        await db.execute(`INSERT INTO challenge_files (challenge_id, file_name, file_path, file_size, mime_type, created_at) VALUES (?, ?, ?, ?, ?, NOW())`, [result.insertId, file.originalname, `/uploads/challenge-files/${file.filename}`, file.size, file.mimetype]);
      }
    }
    res.json({ success: true, id: result.insertId });
  });

  app.delete("/api/admin/challenges/:id", auth, adminOnly, async (req, res) => {
    const [result] = await db.execute(
      `UPDATE challenges
       SET is_active = 0, is_archived = 1
       WHERE id = ?`,
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: "Challenge not found." });
    res.json({ success: true });
  });

  app.post("/api/admin/courses", auth, adminOnly, (req, _res, next) => {
    req.uploadFolder = "course-covers";
    next();
  }, upload.single("cover"), ensureMime(ALLOWED_IMAGE), async (req, res) => {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ error: "Title required." });
    const cover = req.file ? `/uploads/course-covers/${req.file.filename}` : null;
    const [result] = await db.execute(`INSERT INTO courses (title, description, cover_url, is_published, created_at) VALUES (?, ?, ?, 1, NOW())`, [title, description || null, cover]);
    res.json({ success: true, id: result.insertId });
  });

  app.delete("/api/admin/courses/:id", auth, adminOnly, async (req, res) => {
    const [result] = await db.execute(`DELETE FROM courses WHERE id = ?`, [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Course not found." });
    res.json({ success: true });
  });

  app.post("/api/admin/modules", auth, adminOnly, async (req, res) => {
    const { course_id, title, description, sort_order } = req.body;
    if (!course_id || !title) return res.status(400).json({ error: "course_id and title required." });
    const [r] = await db.execute(`INSERT INTO modules (course_id, title, description, sort_order) VALUES (?, ?, ?, ?)`, [course_id, title, description || null, Number(sort_order || 0)]);
    res.json({ success: true, id: r.insertId });
  });

  app.delete("/api/admin/modules/:id", auth, adminOnly, async (req, res) => {
    const [result] = await db.execute(`DELETE FROM modules WHERE id = ?`, [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Module not found." });
    res.json({ success: true });
  });

  app.post("/api/admin/lessons", auth, adminOnly, async (req, res) => {
    const { module_id, title, theory_content, practice_challenge_id, sort_order } = req.body;
    if (!module_id || !title) return res.status(400).json({ error: "module_id and title required." });
    const [r] = await db.execute(`INSERT INTO lessons (module_id, title, theory_content, practice_challenge_id, sort_order) VALUES (?, ?, ?, ?, ?)`, [module_id, title, theory_content || null, practice_challenge_id || null, Number(sort_order || 0)]);
    res.json({ success: true, id: r.insertId });
  });

  app.delete("/api/admin/lessons/:id", auth, adminOnly, async (req, res) => {
    const [result] = await db.execute(`DELETE FROM lessons WHERE id = ?`, [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Lesson not found." });
    res.json({ success: true });
  });

  app.post("/api/admin/announcements", auth, adminOnly, async (req, res) => {
    const { title, body } = req.body;
    if (!title || !body) return res.status(400).json({ error: "title and body required." });
    const [r] = await db.execute(`INSERT INTO announcements (title, body, is_active, created_by, created_at) VALUES (?, ?, 1, ?, NOW())`, [title, body, req.user.id]);
    res.json({ success: true, id: r.insertId });
  });

  app.get("/api/admin/announcements", auth, adminOnly, async (_req, res) => {
    const [rows] = await db.execute(
      `SELECT id, title, body, is_active, created_at
       FROM announcements
       ORDER BY created_at DESC`
    );
    res.json(rows);
  });

  app.delete("/api/admin/announcements/:id", auth, adminOnly, async (req, res) => {
    const [result] = await db.execute(
      `UPDATE announcements SET is_active = 0 WHERE id = ?`,
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: "Announcement not found." });
    res.json({ success: true });
  });

  app.post("/api/admin/championships", auth, adminOnly, (req, _res, next) => {
    req.uploadFolder = "championship-covers";
    next();
  }, upload.single("cover"), ensureMime(ALLOWED_IMAGE), async (req, res) => {
    const { title, description, start_at, end_at, challenge_ids } = req.body;
    if (!title || !start_at || !end_at) return res.status(400).json({ error: "Title/start/end required." });
    const cover = req.file ? `/uploads/championship-covers/${req.file.filename}` : null;
    const [result] = await db.execute(
      `INSERT INTO championships (title, description, cover_url, start_at, end_at, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [title, description || null, cover, start_at, end_at, req.user.id]
    );
    let ids = [];
    try { ids = Array.isArray(challenge_ids) ? challenge_ids : JSON.parse(challenge_ids || "[]"); } catch { ids = []; }
    for (const cid of ids) await db.execute(`INSERT INTO championship_tasks (championship_id, challenge_id) VALUES (?, ?)`, [result.insertId, cid]);
    res.json({ success: true, id: result.insertId });
  });

  app.delete("/api/admin/championships/:id", auth, adminOnly, async (req, res) => {
    const [result] = await db.execute(`DELETE FROM championships WHERE id = ?`, [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Championship not found." });
    res.json({ success: true });
  });

  app.get("/api/admin/analytics", auth, adminOnly, async (_req, res) => {
    const [usersCountRows] = await db.execute(`SELECT COUNT(*) AS total FROM users`);
    const [onlineNowRows] = await db.execute(
      `SELECT COUNT(*) AS total
       FROM users
       WHERE last_seen_at IS NOT NULL
         AND last_seen_at >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)`
    );
    const [challengesRows] = await db.execute(
      `SELECT COUNT(*) AS total
       FROM challenges
       WHERE is_active = 1 AND is_archived = 0`
    );
    const [coursesRows] = await db.execute(`SELECT COUNT(*) AS total FROM courses WHERE is_published = 1`);
    const [lessonsRows] = await db.execute(`SELECT COUNT(*) AS total FROM lessons`);
    const [championshipsRows] = await db.execute(`SELECT COUNT(*) AS total FROM championships`);
    const [solvesRows] = await db.execute(`SELECT COUNT(*) AS total FROM user_solved_challenges`);
    res.json({
      total_users: usersCountRows[0]?.total || 0,
      online_now: onlineNowRows[0]?.total || 0,
      active_challenges: challengesRows[0]?.total || 0,
      published_courses: coursesRows[0]?.total || 0,
      lessons_total: lessonsRows[0]?.total || 0,
      championships_total: championshipsRows[0]?.total || 0,
      solves_total: solvesRows[0]?.total || 0,
    });
  });

  app.post("/api/admin/championships/:id/finalize", auth, adminOnly, async (req, res) => {
    const [rows] = await db.execute(
      `SELECT u.id AS user_id, COALESCE(SUM(sc.points_awarded), 0) AS points
       FROM championship_tasks ct
       JOIN user_solved_challenges sc ON sc.challenge_id = ct.challenge_id
       JOIN users u ON u.id = sc.user_id
       WHERE ct.championship_id = ?
       GROUP BY u.id
       ORDER BY points DESC`,
      [req.params.id]
    );
    for (let i = 0; i < rows.length; i++) {
      const place = i + 1;
      const userId = rows[i].user_id;
      await db.execute(
        `INSERT INTO championship_participants (championship_id, user_id, final_place, points)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE final_place = VALUES(final_place), points = VALUES(points)`,
        [req.params.id, userId, place, rows[i].points]
      );
      await awardBadge(userId, "champ_participant");
      if (place === 1) await awardBadge(userId, "champ_gold");
      if (place === 2) await awardBadge(userId, "champ_silver");
      if (place === 3) await awardBadge(userId, "champ_bronze");
    }
    res.json({ success: true, participants: rows.length });
  });

  app.get("*", (_req, res) => {
    res.sendFile(path.join(__dirname, "..", "..", "public", "index.html"));
  });
}

module.exports = { registerAppRoutes };
