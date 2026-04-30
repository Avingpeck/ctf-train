// View: Dashboard
import I18N from '../lib/i18n.js';
import Api from '../lib/api.js';

export default async function dashboardView(user) {
  const d = await Api.getDashboard();
  
  return `
  <div class="page-content">
    <section class="panel stats-panel">
      <div class="stat-card">
        <div class="stat-icon">🏆</div>
        <div class="stat-value">#${d.rank || '-'}</div>
        <div class="stat-label">${I18N.t('rank')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">⭐</div>
        <div class="stat-value">${d.me?.total_points || 0}</div>
        <div class="stat-label">${I18N.t('points')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-value">${d.me?.solved_count || 0}</div>
        <div class="stat-label">${I18N.t('solvedCount')}</div>
      </div>
    </section>

    <section class="panel">
      <h3>${I18N.t('recentTasks7d')}</h3>
      ${d.recentTasks?.length ? d.recentTasks.map(t => `
        <div class="task-item">
          <span>${t.title}</span>
          <span>${t.points}</span>
        </div>
      `).join('') : `<div class="empty">${I18N.t('noRecentTasks')}</div>`}
    </section>

    <section class="panel">
      <h3>${I18N.t('leaderboard')}</h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>User</th>
            <th>${I18N.t('points')}</th>
            <th>${I18N.t('solvedCount')}</th>
          </tr>
        </thead>
        <tbody>
          ${d.top10?.map(r => `
            <tr>
              <td>${r.rank}</td>
              <td>${r.username}</td>
              <td>${r.total_points}</td>
              <td>${r.solved_count}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </section>

    <section class="panel">
      <h3>${I18N.t('announcements')}</h3>
      ${d.announcements?.length ? d.announcements.map(a => `
        <div class="announcement">
          <strong>${a.title}</strong>
          <p>${a.body}</p>
        </div>
      `).join('') : `<div class="empty">${I18N.t('noAnnouncements')}</div>`}
    </section>
  </div>
  `;
}