// View: Support
import I18N from '../lib/i18n.js';
import Api from '../lib/api.js';

export default async function supportView(user) {
  const tickets = await Api.getTickets();

  return `
  <div class="page-content">
    <section class="panel">
      <h3>${I18N.t('support')}</h3>
      <form id="supportForm">
        <input name="subject" placeholder="Subject" required />
        <textarea name="message" placeholder="Message" required></textarea>
        <button class="btn-primary" type="submit">Send</button>
      </form>
    </section>
    
    <section class="panel">
      <h3>My Tickets</h3>
      ${tickets.length ? tickets.map(t => `
        <div class="ticket-item">
          <strong>${t.subject}</strong>
          <p>${t.message}</p>
          <span class="status">${t.status}</span>
        </div>
      `).join('') : '<div class="empty">No tickets</div>'}
    </section>
  </div>
  `;
}