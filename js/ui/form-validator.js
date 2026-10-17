/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Accessible Form Validation Engine
 */

export class FormValidator {
  /**
   * Validates a form element based on field definitions and data logic
   * @param {HTMLFormElement} form 
   * @param {Array} fieldsConfig 
   * @returns {{ isValid: boolean, data: Object, errors: Object }}
   */
  static validate(form, fieldsConfig = []) {
    this.clearErrors(form);

    const formData = new FormData(form);
    const data = {};
    const errors = {};

    // Collect values by field name
    for (const [key, value] of formData.entries()) {
      data[key] = typeof value === 'string' ? value.trim() : value;
    }

    // 1. Validate based on fieldsConfig rules
    for (const field of fieldsConfig) {
      const val = data[field.name];

      // Required check
      if (field.required) {
        if (val === undefined || val === null || val === '') {
          errors[field.name] = `${field.label || field.name} is required.`;
          continue;
        }
      }

      if (!val && val !== 0) continue; // Skip further checks if empty and not required

      // Email format
      if (field.type === 'email' || field.name === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(val)) {
          errors[field.name] = 'Please enter a valid email address.';
        }
      }

      // Phone format
      if (field.type === 'tel' || field.name === 'phone') {
        // Accepts +91 98221 45678, +919822145678, 9822145678, etc.
        const phoneClean = val.replace(/[\s\-()]/g, '');
        const phoneRegex = /^(\+91|91|0)?[6-9]\d{9}$/;
        if (!phoneRegex.test(phoneClean)) {
          errors[field.name] = 'Please enter a valid 10-digit mobile number (e.g. +91 98221 45678).';
        }
      }

      // Positive numbers (age, amount, cost, experience)
      if (field.type === 'number' || ['age', 'amount', 'cost', 'experience_years'].includes(field.name)) {
        const num = Number(val);
        if (isNaN(num)) {
          errors[field.name] = `${field.label || field.name} must be a valid number.`;
        } else if (field.min !== undefined && num < field.min) {
          errors[field.name] = `${field.label || field.name} must be at least ${field.min}.`;
        } else if (num < 0) {
          errors[field.name] = `${field.label || field.name} cannot be negative.`;
        }
      }
    }

    // 2. Cross-Field Date Logic Rules
    // Rule: adoption_date >= application_date
    if (data.application_date && data.adoption_date) {
      if (new Date(data.adoption_date) < new Date(data.application_date)) {
        errors['adoption_date'] = 'Adoption date cannot be earlier than application date.';
      }
    }

    // Rule: follow_up_date >= visit_date
    if (data.visit_date && data.follow_up_date) {
      if (new Date(data.follow_up_date) < new Date(data.visit_date)) {
        errors['follow_up_date'] = 'Follow-up date must be on or after the visit date.';
      }
    }

    // Rule: expected_return_date >= placement_date
    if (data.placement_date && data.expected_return_date) {
      if (new Date(data.expected_return_date) < new Date(data.placement_date)) {
        errors['expected_return_date'] = 'Expected return date cannot precede placement date.';
      }
    }

    // 3. Render errors on DOM and focus first invalid input
    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      let firstInvalidInput = null;

      for (const fieldName of errorKeys) {
        const input = form.querySelector(`[name="${fieldName}"]`);
        if (input) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', `error-${fieldName}`);

          const parent = input.closest('.form-group') || input.parentElement;
          const errorMsg = document.createElement('div');
          errorMsg.id = `error-${fieldName}`;
          errorMsg.className = 'form-error';
          errorMsg.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${errors[fieldName]}`;
          parent.appendChild(errorMsg);

          if (!firstInvalidInput) {
            firstInvalidInput = input;
          }
        }
      }

      if (firstInvalidInput) {
        firstInvalidInput.focus();
      }

      return { isValid: false, data, errors };
    }

    return { isValid: true, data, errors: {} };
  }

  /**
   * Removes all inline validation messages and reset aria attributes
   */
  static clearErrors(form) {
    const errorMessages = form.querySelectorAll('.form-error');
    errorMessages.forEach(el => el.remove());

    const invalidInputs = form.querySelectorAll('[aria-invalid="true"]');
    invalidInputs.forEach(input => {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    });
  }
}
