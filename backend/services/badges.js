function getLevelTitle(level) {
  if (level >= 40) return "Legend";
  if (level >= 25) return "Elite";
  if (level >= 15) return "Hacker";
  if (level >= 8) return "Pentester";
  return "Script Kiddie";
}

function xpToLevel(xp) {
  const level = Math.floor(Math.sqrt(Math.max(0, xp) / 120)) + 1;
  return { level, title: getLevelTitle(level) };
}

function createBadgeService(db) {
  async function refreshUserStats(userId) {
    const [rows] = await db.execute(
      `SELECT COALESCE(SUM(points_awarded), 0) AS points, COUNT(*) AS solved
       FROM user_solved_challenges WHERE user_id = ?`,
      [userId]
    );
    const totalPoints = Number(rows[0].points || 0);
    const solvedCount = Number(rows[0].solved || 0);
    const xp = totalPoints + solvedCount * 35;
    const { level, title } = xpToLevel(xp);
    await db.execute(
      `UPDATE users
       SET total_points = ?, solved_count = ?, xp = ?, level = ?, level_title = ?
       WHERE id = ?`,
      [totalPoints, solvedCount, xp, level, title, userId]
    );
  }

  async function awardBadge(userId, code) {
    const [badge] = await db.execute(`SELECT id FROM badges WHERE code = ?`, [code]);
    if (!badge.length) return;
    await db.execute(
      `INSERT IGNORE INTO user_badges (user_id, badge_id, awarded_at)
       VALUES (?, ?, NOW())`,
      [userId, badge[0].id]
    );
  }

  async function evaluateBadges(userId, challengeId = null) {
    const [statsRows] = await db.execute(`SELECT solved_count FROM users WHERE id = ?`, [userId]);
    if (!statsRows.length) return;
    const solved = Number(statsRows[0].solved_count || 0);
    if (solved >= 10) await awardBadge(userId, "solve_10");
    if (solved >= 50) await awardBadge(userId, "solve_50");
    if (solved >= 100) await awardBadge(userId, "solve_100");
    if (solved >= 500) await awardBadge(userId, "solve_500");

    if (challengeId) {
      const [first] = await db.execute(
        `SELECT user_id FROM user_solved_challenges
         WHERE challenge_id = ?
         ORDER BY solved_at ASC LIMIT 1`,
        [challengeId]
      );
      if (first.length && Number(first[0].user_id) === Number(userId)) {
        await awardBadge(userId, "first_blood");
      }
      const [hardRows] = await db.execute(`SELECT difficulty_stars FROM challenges WHERE id = ?`, [challengeId]);
      if (hardRows.length && Number(hardRows[0].difficulty_stars) >= 4) {
        await awardBadge(userId, "hard_solver");
      }
    }

    const [daysRows] = await db.execute(
      `SELECT DISTINCT DATE(solved_at) AS d
       FROM user_solved_challenges
       WHERE user_id = ?
       ORDER BY d ASC`,
      [userId]
    );
    let maxStreak = 0;
    let currentStreak = 0;
    let prevDay = null;
    for (const row of daysRows) {
      const day = new Date(row.d);
      if (!prevDay) {
        currentStreak = 1;
      } else {
        const diffDays = Math.round((day - prevDay) / (1000 * 60 * 60 * 24));
        currentStreak = diffDays === 1 ? currentStreak + 1 : 1;
      }
      if (currentStreak > maxStreak) maxStreak = currentStreak;
      prevDay = day;
    }
    if (maxStreak >= 7) {
      await awardBadge(userId, "streak_7");
    }
  }

  function getLocalizedChallengeFields(challenge, lang) {
    if (lang === "ru") {
      return {
        ...challenge,
        title: challenge.title_ru || challenge.title,
        description: challenge.description_ru || challenge.description,
        hint: challenge.hint_ru || challenge.hint,
      };
    }
    return challenge;
  }

  return { refreshUserStats, awardBadge, evaluateBadges, getLocalizedChallengeFields };
}

module.exports = { createBadgeService };
