import { html, qs } from '../../core/dom.js';
import { ngos } from '../../data/mockData.js';
import { minNumber, required, validEmail, validate } from '../../utils/validators.js';

async function fetchNgos() {
  const apiBase = window.__API_BASE__ || 'http://localhost:8081';
  const response = await fetch(`${apiBase}/api/ngos`);
  if (!response.ok) {
    throw new Error('Unable to load NGOs');
  }
  return response.json();
}

function buildNgoOptions(collection) {
  return collection
    .filter((ngo) => ngo?.id !== undefined && ngo?.id !== null)
    .map((ngo) => `<option value="${ngo.id}">${ngo.name}</option>`)
    .join('');
}

const donationRules = {
  donorName: [{ rule: required, message: 'Donor name is required' }],
  email: [
    { rule: required, message: 'Email is required' },
    { rule: validEmail, message: 'Enter a valid email' }
  ],
  ngoId: [{ rule: required, message: 'Select an NGO' }],
  amount: [
    { rule: required, message: 'Amount is required' },
    { rule: (v) => minNumber(v, 1), message: 'Amount must be greater than 0' }
  ],
  method: [{ rule: required, message: 'Select a payment method' }]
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
  const errors = validate(values, donationRules);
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

export async function initDonation(root, selectedNgoId = '') {
  let ngoOptions = buildNgoOptions(ngos);

  try {
    const backendNgos = await fetchNgos();
    ngoOptions = buildNgoOptions(backendNgos);
  } catch {
    ngoOptions = buildNgoOptions(ngos);
  }

  html(
    root,
    `
      <section class="hero">
        <div class="container hero__panel">
          <h1>Make a Donation</h1>
          <p>Support transparent, high-impact social initiatives with secure digital giving.</p>
        </div>
      </section>
      <section class="container section">
        <form id="donation-form" class="card form-grid two-col" novalidate>
          <div class="field">
            <label for="ngoId">NGO Selection</label>
            <select id="ngoId" name="ngoId">
              <option value="">Choose NGO</option>
              ${ngoOptions}
            </select>
            <small class="error-text" data-error-for="ngoId"></small>
          </div>

          <div class="field">
            <label for="donorName">Donor Name</label>
            <input id="donorName" name="donorName" placeholder="Enter your full name" />
            <small class="error-text" data-error-for="donorName"></small>
          </div>

          <div class="field">
            <label for="email">Email</label>
            <input id="email" name="email" placeholder="name@example.com" />
            <small class="error-text" data-error-for="email"></small>
          </div>

          <div class="field">
            <label for="amount">Amount (USD)</label>
            <input id="amount" name="amount" type="number" min="1" placeholder="50" />
            <small class="error-text" data-error-for="amount"></small>
          </div>

          <div class="field field--full">
            <label for="method">Payment Method (Demo)</label>
            <select id="method" name="method">
              <option value="">Select method</option>
              <option>Credit Card</option>
              <option>UPI</option>
              <option>Bank Transfer</option>
              <option>Wallet</option>
            </select>
            <small class="error-text" data-error-for="method"></small>
          </div>

          <div class="btn-row field--full"><button class="btn btn--success" type="submit">Submit Donation</button></div>
          <p id="donation-success" class="form-success form-success--animated" role="status" aria-live="polite"></p>
        </form>
      </section>
    `
  );

  const form = qs('#donation-form', root);
  const successMessage = qs('#donation-success', root);
  if (selectedNgoId) {
    form.elements.ngoId.value = String(selectedNgoId);
  }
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
    const parsedNgoId = Number.parseInt(values.ngoId, 10);
    if (!Number.isInteger(parsedNgoId) || parsedNgoId <= 0) {
      setFieldErrorState(form, 'ngoId', 'Select a valid NGO');
      successMessage.textContent = 'Donation request is missing a valid NGO ID.';
      successMessage.classList.add('form-error-message', 'is-visible');
      return;
    }

    const payload = {
      ngoId: parsedNgoId,
      donorName: values.donorName,
      email: values.email,
      amount: Number(values.amount),
      paymentMethod: values.method
    };

    try {
      const response = await fetch(`${apiBase}/api/donations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        const fallback = 'Unable to submit donation. Please try again.';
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
      successMessage.textContent = body.message || 'Donation submitted successfully. Thank you for making an impact.';
      successMessage.classList.remove('form-error-message');
      successMessage.classList.add('is-visible');
    } catch {
      successMessage.textContent = 'Unable to connect to backend API. Please ensure the server is running.';
      successMessage.classList.add('form-error-message', 'is-visible');
    }
  });
}
