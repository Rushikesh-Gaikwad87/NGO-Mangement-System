import { html, qs } from '../../core/dom.js';
import { required, validEmail, validPhone, validate } from '../../utils/validators.js';

const fieldRules = {
  name: [{ rule: required, message: 'NGO name is required' }],
  registrationNumber: [{ rule: required, message: 'Registration number is required' }],
  category: [{ rule: required, message: 'Category is required' }],
  contactPerson: [{ rule: required, message: 'Contact person is required' }],
  phone: [
    { rule: required, message: 'Phone number is required' },
    { rule: validPhone, message: 'Enter a valid phone number' }
  ],
  email: [
    { rule: required, message: 'Email is required' },
    { rule: validEmail, message: 'Enter a valid email' }
  ],
  description: [{ rule: required, message: 'Description is required' }],
  address: [{ rule: required, message: 'Address is required' }]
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
  const errors = validate(values, fieldRules);

  if (!form.elements.logo.files[0]) {
    errors.logo = 'Logo upload is required';
  }

  if (!form.elements.verificationDocument.files[0]) {
    errors.verificationDocument = 'Verification document is required';
  }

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
    const eventName = control.type === 'file' ? 'change' : 'input';
    control.addEventListener(eventName, () => {
      successMessage.textContent = '';
      const { errors } = collectErrors(form);
      setFieldErrorState(form, control.name, errors[control.name] || '');
    });

    control.addEventListener('blur', () => {
      const { errors } = collectErrors(form);
      setFieldErrorState(form, control.name, errors[control.name] || '');
    });
  });
}

export function initRegistration(root) {
  html(
    root,
    `
      <section class="hero">
        <div class="container hero__panel">
          <h1>Register Your NGO</h1>
          <p>Submit your organization profile and get discovered by donors and volunteers.</p>
        </div>
      </section>
      <section class="container section">
        <form id="registration-form" class="card form-grid two-col" novalidate>
          <div class="field">
            <label for="ngo-name">NGO Name</label>
            <input id="ngo-name" name="name" placeholder="Enter NGO legal name" />
            <small class="error-text" data-error-for="name"></small>
          </div>

          <div class="field">
            <label for="reg-number">Registration Number</label>
            <input id="reg-number" name="registrationNumber" placeholder="Enter registration number" />
            <small class="error-text" data-error-for="registrationNumber"></small>
          </div>

          <div class="field">
            <label for="ngo-category">Category</label>
            <select id="ngo-category" name="category">
              <option value="">Select category</option>
              <option>Environment</option>
              <option>Education</option>
              <option>Healthcare</option>
              <option>Community</option>
              <option>Women Empowerment</option>
            </select>
            <small class="error-text" data-error-for="category"></small>
          </div>

          <div class="field">
            <label for="contact-person">Contact Person</label>
            <input id="contact-person" name="contactPerson" placeholder="Enter full name" />
            <small class="error-text" data-error-for="contactPerson"></small>
          </div>

          <div class="field">
            <label for="phone-number">Phone Number</label>
            <input id="phone-number" name="phone" placeholder="+91 98765 43210" />
            <small class="error-text" data-error-for="phone"></small>
          </div>

          <div class="field">
            <label for="email">Email</label>
            <input id="email" name="email" placeholder="name@ngo.org" />
            <small class="error-text" data-error-for="email"></small>
          </div>

          <div class="field field--full">
            <label for="description">Description</label>
            <textarea id="description" name="description" placeholder="Describe mission, impact, and programs"></textarea>
            <small class="error-text" data-error-for="description"></small>
          </div>

          <div class="field field--full">
            <label for="address">Address</label>
            <textarea id="address" name="address" placeholder="Enter complete NGO address"></textarea>
            <small class="error-text" data-error-for="address"></small>
          </div>

          <div class="field">
            <label for="logo">Upload Logo</label>
            <input id="logo" class="file-input" name="logo" type="file" accept="image/*" />
            <small class="error-text" data-error-for="logo"></small>
          </div>

          <div class="field">
            <label for="verification-doc">Upload Verification Document</label>
            <input id="verification-doc" class="file-input" name="verificationDocument" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" />
            <small class="error-text" data-error-for="verificationDocument"></small>
          </div>

          <div class="btn-row field--full">
            <button class="btn btn--primary" type="submit">Submit Registration</button>
          </div>

          <p id="registration-success" class="form-success form-success--animated" role="status" aria-live="polite"></p>
        </form>
      </section>
    `
  );

  const form = qs('#registration-form', root);
  const successMessage = qs('#registration-success', root);
  setupLiveValidation(form, successMessage);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    successMessage.textContent = '';
    successMessage.classList.remove('is-visible', 'form-error-message');

    const { values, errors } = collectErrors(form);
    const logoFile = form.elements.logo.files[0];
    const verificationDoc = form.elements.verificationDocument.files[0];

    showAllErrors(form, errors);
    if (Object.keys(errors).length > 0) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    const apiBase = window.__API_BASE__ || 'http://localhost:8081';
    
    // Create FormData for multipart file upload
    const formData = new FormData();
    formData.append('ngoName', values.name);
    formData.append('registrationNumber', values.registrationNumber);
    formData.append('category', values.category);
    formData.append('description', values.description);
    formData.append('contactPerson', values.contactPerson);
    formData.append('phoneNumber', values.phone);
    formData.append('email', values.email);
    formData.append('address', values.address);
    
    // Add files to FormData
    if (logoFile) {
      formData.append('logo', logoFile);
    }
    
    if (verificationDoc) {
      formData.append('verificationDocument', verificationDoc);
    }

    // Show loading state
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Submitting...';
    submitButton.disabled = true;

    try {
      const response = await fetch(`${apiBase}/api/ngo-registrations/with-logo`, {
        method: 'POST',
        body: formData // Don't set Content-Type header, let browser set it for multipart
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        const apiError = body.message || 'Registration failed. Please try again.';
        successMessage.textContent = apiError;
        successMessage.classList.add('form-error-message', 'is-visible');
        return;
      }

      // Reset form on success
      form.reset();
      [...form.querySelectorAll('.field')].forEach((field) => field.classList.remove('is-valid', 'has-error'));
      successMessage.textContent = body.message || 'Registration submitted successfully with uploaded files. Our team will review your NGO profile shortly.';
      successMessage.classList.remove('form-error-message');
      successMessage.classList.add('is-visible');
      
      // Scroll to success message
      successMessage.scrollIntoView({ behavior: 'smooth' });
      
    } catch (error) {
      console.error('Registration error:', error);
      successMessage.textContent = 'Unable to connect to backend API. Please ensure the server is running.';
      successMessage.classList.add('form-error-message', 'is-visible');
    } finally {
      // Reset button state
      submitButton.textContent = originalText;
      submitButton.disabled = false;
    }
  });
}
