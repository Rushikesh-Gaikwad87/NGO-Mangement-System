import { html, qs } from '../../core/dom.js';
import { formatDateTime } from '../../utils/formatters.js';
import { getAdminSession, isAdminLoggedIn, logoutAdmin } from './auth.js';

function mapRegistration(record) {
  const ngo = record.ngo || {};
  const verificationStatus = ngo.verificationStatus || 'PENDING';
  const status = verificationStatus === 'REJECTED' ? 'Rejected' : verificationStatus === 'VERIFIED' ? 'Approved' : 'Pending';
  return {
    id: record.id,
    ngoId: ngo.id,
    name: record.ngoName,
    category: record.category,
    contactPerson: record.contactPerson,
    email: record.email,
    createdAt: record.submittedAt,
    status,
    verificationStatus
  };
}

async function fetchRegistrations() {
  const apiBase = window.__API_BASE__ || 'http://localhost:8081';
  const response = await fetch(`${apiBase}/api/ngo-registrations`);
  if (!response.ok) {
    throw new Error('Unable to load NGO registrations');
  }
  const data = await response.json();
  return data.map(mapRegistration);
}

async function fetchVolunteers() {
  const apiBase = window.__API_BASE__ || 'http://localhost:8081';
  try {
    const response = await fetch(`${apiBase}/api/volunteer-registrations`);
    if (!response.ok) {
      return [];
    }
    return await response.json();
  } catch {
    return [];
  }
}

async function updateRegistrationStatus(id, action) {
  const apiBase = window.__API_BASE__ || 'http://localhost:8081';
  const method = action === 'approve' ? 'PUT' : 'DELETE';
  const response = await fetch(`${apiBase}/api/ngos/${id}/${action}`, {
    method
  });

  if (!response.ok) {
    throw new Error(`Failed to ${action} registration`);
  }
  return response.json().catch(() => ({}));
}

async function deleteRegistration(id) {
  const apiBase = window.__API_BASE__ || 'http://localhost:8081';
  const url = `${apiBase}/api/ngo-registrations/${id}`;
  
  console.log(`[DELETE] Starting deletion for registration ID: ${id}`);
  console.log(`[DELETE] Request URL: ${url}`);
  
  try {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`[DELETE] Response status: ${response.status}`);
    console.log(`[DELETE] Response OK: ${response.ok}`);
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      console.error(`[DELETE] Failed to delete registration ${id}:`, errorText);
      throw new Error(`Failed to delete NGO registration (${response.status}): ${errorText}`);
    }
    
    const result = await response.json().catch(() => ({}));
    console.log(`[DELETE] Successfully deleted registration ${id}:`, result);
    
    return result;
  } catch (error) {
    console.error(`[DELETE] Error deleting registration ${id}:`, error);
    throw error;
  }
}

async function approveRegistration(id) {
  await updateRegistrationStatus(id, 'approve');
}

async function rejectRegistration(id) {
  await updateRegistrationStatus(id, 'reject');
}

function metrics(registrations, volunteers) {
  const approved = registrations.filter((item) => item.status === 'Approved').length;
  const rejected = registrations.filter((item) => item.verificationStatus === 'REJECTED').length;
  const pending = registrations.filter((item) => item.status === 'Pending').length;
  const verified = registrations.filter((item) => item.verificationStatus === 'VERIFIED').length;
  const totalVolunteers = volunteers.length;
  return { approved, rejected, pending, verified, totalVolunteers };
}

function statusBadge(status) {
  if (status === 'Approved') {
    return '<span class="badge badge--success">Approved</span>';
  }
  if (status === 'Rejected') {
    return '<span class="badge badge--warning">Rejected</span>';
  }
  return '<span class="badge">Pending</span>';
}

function rowMarkup(item) {
  const verificationBadge =
    item.verificationStatus === 'VERIFIED'
      ? '<span class="badge badge--verified">Verified</span>'
      : item.verificationStatus === 'REJECTED'
        ? '<span class="badge badge--warning">Rejected</span>'
        : '<span class="badge">Pending</span>';

  const hasNgoId = item.ngoId !== undefined && item.ngoId !== null;

  return `
    <tr>
      <td>${item.name || '-'}</td>
      <td>${item.category || '-'}</td>
      <td>${item.contactPerson || '-'}</td>
      <td>${item.email || '-'}</td>
      <td>${formatDateTime(item.createdAt)}</td>
      <td>${statusBadge(item.status)}</td>
      <td>${verificationBadge}</td>
      <td>
        <div class="admin-table-actions">
          <button class="btn btn--outline btn--xs" data-action="approve" data-ngo-id="${item.ngoId || ''}" ${hasNgoId ? '' : 'disabled'}>Approve</button>
          <button class="btn btn--outline btn--xs" data-action="reject" data-ngo-id="${item.ngoId || ''}" ${hasNgoId ? '' : 'disabled'}>Reject</button>
          <button class="btn btn--outline btn--xs btn--danger" data-action="delete" data-registration-id="${item.id}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function volunteerRowMarkup(volunteer) {
  return `
    <tr>
      <td>${volunteer.name || '-'}</td>
      <td>${volunteer.email || '-'}</td>
      <td>${volunteer.skills || '-'}</td>
      <td>${volunteer.preferredNgoOrCause || '-'}</td>
      <td>${formatDateTime(volunteer.createdAt)}</td>
    </tr>
  `;
}

function renderDashboard(root, session, registrations, volunteers) {
  const stats = metrics(registrations, volunteers);
  const rows = registrations.length
    ? registrations.map((item) => rowMarkup(item)).join('')
    : '<tr><td colspan="8">No NGO registrations yet.</td></tr>';
  
  const volunteerRows = volunteers.length
    ? volunteers.map((volunteer) => volunteerRowMarkup(volunteer)).join('')
    : '<tr><td colspan="5">No volunteer registrations yet.</td></tr>';

  html(
    root,
    `
      <section class="container section admin-shell">
        <aside class="card admin-sidebar">
          <h3>Admin Panel</h3>
          <p>Welcome, ${session.name}</p>
          <nav class="admin-nav">
            <a class="admin-nav__link active" href="/pages/admin-dashboard.html">Dashboard</a>
            <a class="admin-nav__link" href="/index.html">View Platform</a>
          </nav>
          <button id="admin-logout" class="btn btn--outline">Logout</button>
        </aside>

        <main class="admin-main">
          <section class="grid grid--cards">
            <article class="card stat-card"><span class="stat-card__label">Total Registrations</span><strong class="stat-card__value">${registrations.length}</strong></article>
            <article class="card stat-card"><span class="stat-card__label">Pending</span><strong class="stat-card__value">${stats.pending}</strong></article>
            <article class="card stat-card"><span class="stat-card__label">Approved</span><strong class="stat-card__value">${stats.approved}</strong></article>
            <article class="card stat-card"><span class="stat-card__label">Volunteers</span><strong class="stat-card__value">${stats.totalVolunteers}</strong></article>
          </section>

          <section class="card admin-panel">
            <div class="admin-panel__head">
              <h3>NGO Registrations</h3>
              <p>Approve, reject, and assign verified badge to registrations.</p>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>NGO Name</th>
                    <th>Category</th>
                    <th>Contact Person</th>
                    <th>Email</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Verified</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="admin-registration-table">${rows}</tbody>
              </table>
            </div>
          </section>

          <section class="card admin-panel">
            <div class="admin-panel__head">
              <h3>Volunteer Registrations</h3>
              <p>Manage volunteer registrations and applications.</p>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Skills</th>
                    <th>Preferred Cause</th>
                    <th>Registered</th>
                  </tr>
                </thead>
                <tbody>${volunteerRows}</tbody>
              </table>
            </div>
          </section>
        </main>
      </section>
    `
  );
}

export async function initAdminDashboard(root) {
  if (!isAdminLoggedIn()) {
    window.location.href = '/pages/admin-login.html';
    return;
  }

  const session = getAdminSession();
  let registrations = [];
  let volunteers = [];

  try {
    registrations = await fetchRegistrations();
    volunteers = await fetchVolunteers();
  } catch {
    html(
      root,
      `
        <section class="container section">
          <article class="card">Unable to load NGO registrations from backend API. Ensure backend server is running at <strong>http://localhost:8081</strong>.</article>
        </section>
      `
    );
    return;
  }

  const rerender = () => {
    renderDashboard(root, session, registrations, volunteers);

    qs('#admin-logout', root)?.addEventListener('click', () => {
      logoutAdmin();
      window.location.href = '/pages/admin-login.html';
    });

    const tableBody = qs('#admin-registration-table', root);
    tableBody?.addEventListener('click', async (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button) {
        console.log('[EVENT] Click event not on a button with data-action');
        return;
      }

      const action = button.dataset.action;
      console.log(`[EVENT] Action triggered: ${action}`);
      
      // Handle delete action
      if (action === 'delete') {
        const registrationId = button.dataset.registrationId;
        console.log(`[EVENT] Delete action - Registration ID: ${registrationId}`);
        
        if (!registrationId) {
          console.error('[EVENT] Registration ID missing from button dataset');
          alert('Error: Registration ID missing. Cannot delete the registration.');
          return;
        }
        
        // Confirm deletion
        if (!confirm(`Are you sure you want to delete this NGO registration? This action cannot be undone.`)) {
          console.log('[EVENT] Delete action cancelled by user');
          return;
        }
        
        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = 'Deleting...';
        
        try {
          console.log(`[EVENT] Starting deletion process for ID: ${registrationId}`);
          await deleteRegistration(registrationId);
          
          // Update local data
          const originalCount = registrations.length;
          registrations = registrations.filter(item => item.id !== parseInt(registrationId));
          console.log(`[EVENT] Filtered registrations: ${originalCount} -> ${registrations.length}`);
          
          // Show success message
          const successMsg = document.createElement('div');
          successMsg.className = 'alert alert--success';
          successMsg.textContent = 'NGO registration deleted successfully.';
          successMsg.style.position = 'fixed';
          successMsg.style.top = '20px';
          successMsg.style.right = '20px';
          successMsg.style.zIndex = '1000';
          document.body.appendChild(successMsg);
          
          setTimeout(() => {
            successMsg.remove();
          }, 3000);
          
          console.log('[EVENT] Delete operation completed successfully');
          
        } catch (error) {
          console.error('[EVENT] Delete operation failed:', error);
          alert(`Failed to delete NGO registration: ${error.message}`);
          
        } finally {
          button.disabled = false;
          button.textContent = originalText;
        }
        
        rerender();
        return;
      }
      
      // Handle approve/reject actions
      const ngoId = Number.parseInt(button.dataset.ngoId || '', 10);
      console.log(`[EVENT] ${action} action - NGO ID: ${ngoId}`);
      
      if (!Number.isInteger(ngoId) || ngoId <= 0) {
        console.error(`[EVENT] Invalid NGO ID for ${action}: ${ngoId}`);
        alert(`Error: Invalid NGO ID. Cannot ${action} the registration.`);
        return;
      }

      if (action !== 'approve' && action !== 'reject') {
        console.error(`[EVENT] Unknown action: ${action}`);
        return;
      }

      const originalText = button.textContent;
      button.disabled = true;
      button.textContent = action === 'approve' ? 'Approving...' : 'Rejecting...';
      
      try {
        console.log(`[EVENT] Starting ${action} process for NGO ID: ${ngoId}`);
        
        if (action === 'approve') {
          await approveRegistration(ngoId);
        }

        if (action === 'reject') {
          await rejectRegistration(ngoId);
        }

        registrations = registrations.map((item) => {
          if (item.ngoId !== ngoId) {
            return item;
          }

          const verificationStatus = action === 'approve' ? 'VERIFIED' : 'REJECTED';
          const status = action === 'approve' ? 'Approved' : 'Rejected';
          console.log(`[EVENT] Updated registration ${item.id} status: ${status}`);
          
          return {
            ...item,
            verificationStatus,
            status
          };
        });
        
        // Show success message
        const successMsg = document.createElement('div');
        successMsg.className = 'alert alert--success';
        successMsg.textContent = `NGO registration ${action === 'approve' ? 'approved' : 'rejected'} successfully.`;
        successMsg.style.position = 'fixed';
        successMsg.style.top = '20px';
        successMsg.style.right = '20px';
        successMsg.style.zIndex = '1000';
        document.body.appendChild(successMsg);
        
        setTimeout(() => {
          successMsg.remove();
        }, 3000);
        
        console.log(`[EVENT] ${action} operation completed successfully`);
        
      } catch (error) {
        console.error(`[EVENT] ${action} operation failed:`, error);
        alert(`Failed to ${action} NGO registration: ${error.message}`);
        
      } finally {
        button.disabled = false;
        button.textContent = originalText;
      }

      rerender();
    });
  };

  rerender();
}
