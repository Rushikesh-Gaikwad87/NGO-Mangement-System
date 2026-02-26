import { html, qs } from '../../core/dom.js';
import { ngos } from '../../data/mockData.js';
import { required, validEmail, validate } from '../../utils/validators.js';

const volunteerRules = {
  name: [{ rule: required, message: 'Name is required' }],
  email: [
    { rule: required, message: 'Email is required' },
    { rule: validEmail, message: 'Enter a valid email' }
  ],
  skills: [{ rule: required, message: 'Skills are required' }],
  preferred: [{ rule: required, message: 'Preferred NGO / Cause is required' }]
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
      field.classList.toggle('is-valid', !message && control.value?.trim().length > 0);
    }
  }
}

function collectErrors(form) {
  const values = Object.fromEntries(new FormData(form).entries());
  const errors = validate(values, volunteerRules);
  return { values, errors };
}

function showAllErrors(form, errors) {
  [...form.querySelectorAll('.error-text')].forEach((el) => {
    const fieldName = el.dataset.errorFor;
    setFieldErrorState(form, fieldName, errors[fieldName] || '');
  });
}

function setupLiveValidation(form, successMessage) {
  const controls = [...form.querySelectorAll('input, select, textarea')];
  controls.forEach((control) => {
    control.addEventListener('input', () => {
      successMessage.textContent = '';
      successMessage.classList.remove('is-visible', 'form-error-message');
      const { errors } = collectErrors(form);
      setFieldErrorState(form, control.name, errors[control.name] || '');
    });

    control.addEventListener('blur', () => {
      const { errors } = collectErrors(form);
      setFieldErrorState(form, control.name, errors[control.name] || '');
    });
  });
}

export function initVolunteer(root) {
  const causeOptions = [
    'Environment',
    'Education',
    'Healthcare',
    'Community Development',
    'Women Empowerment'
  ];

  const ngoOptions = ngos
    .map((ngo) => `<option value="NGO: ${ngo.name}">NGO: ${ngo.name}</option>`)
    .join('');

  const causeOptionMarkup = causeOptions
    .map((cause) => `<option value="Cause: ${cause}">Cause: ${cause}</option>`)
    .join('');

  html(
    root,
    `
      <section class="hero">
        <div class="container hero__panel">
          <h1>Become a Volunteer</h1>
          <p>Contribute your skills and time to verified NGOs solving real-world challenges.</p>
        </div>
      </section>
      <section class="container section">
        <form id="volunteer-form" class="card form-grid two-col" novalidate>
          <div class="field">
            <label for="vol-name">Name</label>
            <input id="vol-name" name="name" placeholder="Enter your full name" />
            <small class="error-text" data-error-for="name"></small>
          </div>

          <div class="field">
            <label for="vol-email">Email</label>
            <input id="vol-email" name="email" placeholder="name@example.com" />
            <small class="error-text" data-error-for="email"></small>
          </div>

          <div class="field field--full">
            <label for="vol-preferred">Preferred NGO / Cause</label>
            <select id="vol-preferred" name="preferred">
              <option value="">Choose NGO or cause</option>
              ${ngoOptions}
              ${causeOptionMarkup}
            </select>
            <small class="error-text" data-error-for="preferred"></small>
          </div>

          <div class="field field--full">
            <label for="vol-skills">Skills</label>
            <textarea id="vol-skills" name="skills" placeholder="E.g., Teaching, Design, Fundraising, Community Outreach"></textarea>
            <small class="error-text" data-error-for="skills"></small>
          </div>

          <div class="btn-row field--full"><button class="btn btn--primary" type="submit">Submit Volunteer Registration</button></div>
          <p id="volunteer-success" class="form-success form-success--animated" role="status" aria-live="polite"></p>
        </form>
      </section>
    `
  );

  const form = qs('#volunteer-form', root);
  const successMessage = qs('#volunteer-success', root);
  setupLiveValidation(form, successMessage);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    successMessage.textContent = '';
    successMessage.classList.remove('is-visible', 'form-error-message');
    const { values, errors } = collectErrors(form);

    showAllErrors(form, errors);
    if (Object.keys(errors).length > 0) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    const apiBase = window.__API_BASE__ || 'http://localhost:8081';
    const payload = {
      ngoId: null,
      name: values.name,
      email: values.email,
      skills: values.skills,
      preferredNgoOrCause: values.preferred
    };

    try {
      const response = await fetch(`${apiBase}/api/volunteer-registrations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        const fallback = 'Unable to submit volunteer registration. Please try again.';
        const apiError =
          body.error ||
          body.message ||
          (typeof body === 'object' && Object.values(body)[0]) ||
          fallback;
        successMessage.textContent = String(apiError);
        successMessage.classList.add('form-error-message', 'is-visible');
        return;
      }

      form.reset();
      [...form.querySelectorAll('.field')].forEach((field) => field.classList.remove('is-valid'));
      successMessage.textContent = body.message || 'Volunteer registration submitted successfully. We will contact you soon.';
      successMessage.classList.remove('form-error-message');
      successMessage.classList.add('is-visible');
    } catch {
      successMessage.textContent = 'Unable to connect to backend API. Please ensure the server is running.';
      successMessage.classList.add('form-error-message', 'is-visible');
    }
  });
}
