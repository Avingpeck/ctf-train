// View: Courses
import I18N from '../lib/i18n.js';
import Api from '../lib/api.js';

export default async function coursesView(user) {
  const courses = await Api.getCourses();
  
  if (!courses.length) {
    return `
    <div class="page-content">
      <section class="panel">
        <h3>${I18N.t('learning')}</h3>
        <div class="empty">${I18N.t('coursesEmpty')}</div>
      </section>
    </div>
    `;
  }

  return `
  <div class="page-content courses-page">
    <section class="panel">
      <h3>${I18N.t('learning')}</h3>
      <div class="grid grid-2">
        ${courses.map(c => `
          <article class="task-card course-card" data-course-id="${c.id}">
            <h4>${c.title}</h4>
            <p class="small">${c.description || ''}</p>
            <div class="small">${c.modules?.length || 0} modules</div>
          </article>
        `).join('')}
      </div>
    </section>
  </div>
  `;
}