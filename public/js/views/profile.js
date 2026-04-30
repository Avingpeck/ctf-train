// View: Profile
import I18N from '../lib/i18n.js';
import Api from '../lib/api.js';

export default async function profileView(user) {
  const profile = await Api.getProfile();

  return `
  <div class="page-content">
    <section class="panel profile-panel">
      <div class="profile-header">
        <div class="avatar">${profile.username?.charAt(0).toUpperCase()}</div>
        <div class="profile-info">
          <h2>${profile.username}</h2>
          <p>${profile.email}</p>
          <span class="level">Lv.${profile.level} - ${profile.level_title}</span>
        </div>
      </div>
      <div class="profile-stats">
        <div class="stat">
          <span class="value">${profile.total_points}</span>
          <span class="label">${I18N.t('points')}</span>
        </div>
        <div class="stat">
          <span class="value">${profile.solved_count}</span>
          <span class="label">${I18N.t('solvedCount')}</span>
        </div>
        <div class="stat">
          <span class="value">${profile.achievements_count || 0}</span>
          <span class="label">${I18N.t('achievements')}</span>
        </div>
      </div>
      <button class="btn-primary" id="editProfileBtn">${I18N.t('editProfile')}</button>
    </section>
  </div>
  `;
}