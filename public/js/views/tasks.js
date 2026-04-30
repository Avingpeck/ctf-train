// View: Tasks/Challenges
import I18N from '../lib/i18n.js';
import Api from '../lib/api.js';
import Store from '../lib/store.js';

export default async function tasksView(user) {
  const [categories, challenges] = await Promise.all([
    Api.getCategories(),
    Api.getChallenges(Store.get('language'))
  ]);
  
  const selectedCategoryId = Store.get('selectedCategoryId');
  const filteredChallenges = selectedCategoryId
    ? challenges.filter(c => Number(c.category_id) === Number(selectedCategoryId))
    : challenges;
  
  const selectedCategory = selectedCategoryId
    ? categories.find(c => Number(c.id) === Number(selectedCategoryId))
    : null;

  return `
  <div class="page-content tasks-page">
    <section class="panel categories-section">
      <div class="row-between">
        <h3>${I18N.t('categories')}</h3>
        ${selectedCategory ? `<button id="showAllChallengesBtn">${I18N.t('showAllChallenges')}</button>` : ''}
      </div>
      <div class="grid grid-3">
        ${categories.map(c => `
          <article class="task-card category-card" data-category-id="${c.id}">
            <h4>${c.name}</h4>
            <p class="small">${c.description || I18N.t('categoryNoDescription')}</p>
            <div class="small">${c.tasks_count} ${I18N.t('challengesLabel')}</div>
          </article>
        `).join('')}
      </div>
    </section>
    
    <section class="grid grid-2 challenges-grid">
      ${filteredChallenges.map(c => `
        <article class="task-card challenge-card ${Number(c.solved_by_me) ? 'solved' : ''}" data-challenge-id="${c.id}">
          <div class="small">${c.category_name}</div>
          <h3>${c.title}</h3>
          <p>${(c.description || '').slice(0, 140)}${(c.description || '').length > 140 ? '...' : ''}</p>
          <div class="row-between">
            <span class="points">${c.points} pts</span>
            <span class="difficulty">${stars(c.difficulty_stars)}</span>
          </div>
          ${Number(c.solved_by_me) 
            ? `<div class="solved-badge">✅ ${I18N.t('solved')}</div>` 
            : `<div class="small">${I18N.t('clickToSolve')}</div>`}
        </article>
      `).join('')}
    </section>
  </div>
  `;
}