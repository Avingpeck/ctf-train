// View: Авторизация
import I18N from '../lib/i18n.js';

export default function authView() {
  return `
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
          <h2>${I18N.t('login')}</h2>
          <form id="loginForm">
            <input name="email" type="email" placeholder="${I18N.t('email')}" required />
            <input name="password" type="password" placeholder="${I18N.t('password')}" required />
            <button class="btn-primary" type="submit">${I18N.t('signIn')}</button>
          </form>
        </section>
        <section class="auth-card">
          <div class="card-icon">🚀</div>
          <h2>${I18N.t('register')}</h2>
          <form id="regForm">
            <input name="username" minlength="3" placeholder="${I18N.t('username')}" required />
            <input name="email" type="email" placeholder="${I18N.t('email')}" required />
            <input name="password" type="password" minlength="8" placeholder="${I18N.t('password')}" required />
            <button class="btn-primary" type="submit">${I18N.t('createAccount')}</button>
          </form>
        </section>
      </div>
    </div>
  </div>
  `;
}