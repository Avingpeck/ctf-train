// View: Leaderboard
import I18N from '../lib/i18n.js';
import Api from '../lib/api.js';
import Store from '../lib/store.js';

export default async function leaderboardView(user) {
  const period = Store.get('leaderboardPeriod') || 'global';
  const leaderboard = await Api.getLeaderboard(period);

  return `
  <div class="page-content">
    <section class="panel">
      <h3>${I18N.t('leaderboard')}</h3>
      <div class="tabs">
        <button data-period="global" class="${period === 'global' ? 'active' : ''}">Global</button>
        <button data-period="weekly" class="${period === 'weekly' ? 'active' : ''}">Weekly</button>
        <button data-period="monthly" class="${period === 'monthly' ? 'active' : ''}">Monthly</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>${I18N.t('rank')}</th>
            <th>User</th>
            <th>${I18N.t('points')}</th>
            <th>${I18N.t('solvedCount')}</th>
          </tr>
        </thead>
        <tbody>
          ${leaderboard.map(r => `
            <tr>
              <td>#${r.rank}</td>
              <td>${r.username}</td>
              <td>${r.total_points}</td>
              <td>${r.solved_count}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </section>
  </div>
  `;
}