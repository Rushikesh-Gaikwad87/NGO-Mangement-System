import { html } from '../../core/dom.js';
import { ngos, storageKeys } from '../../data/mockData.js';
import { readCollection } from '../../core/storage.js';
import { formatDateTime } from '../../utils/formatters.js';

function rows(records, type) {
  if (!records.length) {
    return '<tr><td colspan="4">No records yet.</td></tr>';
  }

  return records
    .slice(0, 8)
    .map((item) => {
      const actor = item.donorName || item.fullName || item.name || 'Unknown';
      const subject = item.ngoId || item.category || '-';
      return `<tr><td>${type}</td><td>${actor}</td><td>${subject}</td><td>${formatDateTime(item.createdAt)}</td></tr>`;
    })
    .join('');
}

export function initAdmin(root) {
  const registrations = readCollection(storageKeys.registrations);
  const donations = readCollection(storageKeys.donations);
  const volunteers = readCollection(storageKeys.volunteers);

  html(
    root,
    `
      <section class="hero">
        <div class="container hero__panel">
          <h1>Admin Overview</h1>
          <p>Monitor platform activity, onboarding, donations, and volunteer engagement.</p>
        </div>
      </section>

      <section class="container admin-layout">
        <aside class="card">
          <h3>Key Metrics</h3>
          <p>Total NGOs listed: <strong>${ngos.length}</strong></p>
          <p>New registrations: <strong>${registrations.length}</strong></p>
          <p>Donations received: <strong>${donations.length}</strong></p>
          <p>Volunteer applications: <strong>${volunteers.length}</strong></p>
        </aside>

        <article class="card">
          <h3>Recent Activity</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Type</th><th>User / NGO</th><th>Reference</th><th>Time</th></tr>
              </thead>
              <tbody>
                ${rows(registrations, 'Registration')}
                ${rows(donations, 'Donation')}
                ${rows(volunteers, 'Volunteer')}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    `
  );
}
