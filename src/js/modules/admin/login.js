import { html, qs } from '../../core/dom.js';
import { required, validEmail, validate } from '../../utils/validators.js';
import { loginAdmin, isAdminLoggedIn } from './auth.js';

const loginRules = {
  email: [
    { rule: required, message: 'Email is required' },
    { rule: validEmail, message: 'Enter a valid email' }
  ],
  password: [{ rule: required, message: 'Password is required' }]
};

function setFieldErrorState(form, fieldName, message = '') {
  const errorTarget = form.querySelector(`[data-error-for="${fieldName}"]`);
  const control = form.querySelector(`[name="${fieldName}"]`);
  if (errorTarget) {
    errorTarget.textContent = message;
  }
  if (control) {
    const field = control.closest('.field');
    control.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (field) {
      field.classList.toggle('has-error', Boolean(message));
      field.classList.toggle('is-valid', !message && control.value.trim().length > 0);
    }
  }
}

function validateLogin(form) {
  const values = Object.fromEntries(new FormData(form).entries());
  const errors = validate(values, loginRules);
  return { values, errors };
}

function renderErrors(form, errors) {
  Object.keys(loginRules).forEach((key) => setFieldErrorState(form, key, errors[key] || ''));
}

export function initAdminLogin(root) {
  if (isAdminLoggedIn()) {
    window.location.href = '/pages/admin-dashboard.html';
    return;
  }

  html(
    root,
    `
      <section class="container section admin-auth-wrap">
        <form id="admin-login-form" class="card admin-auth form-grid" novalidate>
          <div>
            <h1>Admin Login</h1>
            <p>Sign in to review NGO registrations and manage verification workflows.</p>
          </div>

          <div class="field">
            <label for="admin-email">Email</label>
            <input id="admin-email" name="email" placeholder="admin@ngonexus.com" />
            <small class="error-text" data-error-for="email"></small>
          </div>

          <div class="field">
            <label for="admin-password">Password</label>
            <input id="admin-password" name="password" type="password" placeholder="Enter password" />
            <small class="error-text" data-error-for="password"></small>
          </div>

          <div class="btn-row">
            <button class="btn btn--primary" type="submit">Login to Dashboard</button>
          </div>

          <p id="admin-login-feedback" class="form-success form-success--animated" role="status" aria-live="polite"></p>
        </form>
      </section>
    `
  );

  const form = qs('#admin-login-form', root);
  const feedback = qs('#admin-login-feedback', root);

  [...form.querySelectorAll('input')].forEach((control) => {
    control.addEventListener('input', () => {
      feedback.textContent = '';
      feedback.classList.remove('is-visible');
      const { errors } = validateLogin(form);
      setFieldErrorState(form, control.name, errors[control.name] || '');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    feedback.textContent = '';
    feedback.classList.remove('is-visible');

    const { values, errors } = validateLogin(form);
    renderErrors(form, errors);

    if (Object.keys(errors).length > 0) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const result = loginAdmin(values.email, values.password);
    if (!result.ok) {
      feedback.textContent = result.message;
      feedback.classList.add('is-visible');
      feedback.classList.add('form-error-message');
      return;
    }

    feedback.classList.remove('form-error-message');
    feedback.textContent = 'Login successful. Redirecting to dashboard...';
    feedback.classList.add('is-visible');

    window.setTimeout(() => {
      window.location.href = '/pages/admin-dashboard.html';
    }, 450);
  });
}
