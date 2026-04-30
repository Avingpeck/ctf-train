// View: Achievements
import I18N from '../lib/i18n.js';
import Api from '../lib/api.js';
import Store from '../lib/store.js';

export default async function achievementsView(user) {
  const [achievements, profile] = await Promise.all([
    Api.getAchievements(Store.get('user').id),
    Api.getProfile()
  ]);

  return `
  <div class="page-content">
    <section class="panel">
      <h3>${I18N.t('achievementsTitle')}</h3>
      <div class="grid grid-3">
        ${achievements.map(a => `
          <div class="achievement-card ${a.is_earned ? 'earned' : ''}">
            <div class="badge-icon">${a.icon}</div>
            <h4>${a.title}</h4>
            <p class="small">${a.description}</p>
            <div class="small">${a.earned_at || ''}</div>
          </div>
        `).join('')}
      </div>
    </section>
  </div>
  `;
}