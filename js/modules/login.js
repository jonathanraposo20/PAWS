/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Login Controller (PHP Session Authentication)
 */

(function() {
  'use strict';

  function notifyError(title, message) {
    if (window.PAWS && window.PAWS.Toast) {
      window.PAWS.Toast.error(title, message);
    }
  }

  async function checkExistingSession() {
    try {
      const res = await fetch('api/auth/me.php', {
        method: 'GET',
        credentials: 'same-origin',
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        const payload = await res.json();
        if (payload && payload.success && payload.data && payload.data.user) {
          window.location.href = 'index.html';
        }
      }
    } catch (e) {
      // Not authenticated or offline; stay on login page
    }
  }

  function initLogin() {
    checkExistingSession();

    // Password reveal toggle
    const toggleBtn = document.getElementById('password-toggle-btn');
    const passwordInput = document.getElementById('password-input');

    if (toggleBtn && passwordInput) {
      toggleBtn.addEventListener('click', () => {
        const isPass = passwordInput.getAttribute('type') === 'password';
        passwordInput.setAttribute('type', isPass ? 'text' : 'password');
        toggleBtn.innerHTML = isPass
          ? '<i class="fa-regular fa-eye-slash"></i>'
          : '<i class="fa-regular fa-eye"></i>';
      });
    }

    // Login Form Submit -> POST api/auth/login.php
    const form = document.getElementById('login-form');
    const submitBtn = document.getElementById('login-submit-btn');

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('username-input');
        const email = emailInput ? emailInput.value.trim() : '';
        const password = passwordInput ? passwordInput.value : '';

        if (!email || !password) {
          notifyError('Missing Credentials', 'Please enter both your email address and password.');
          if (!email && emailInput) emailInput.focus();
          else if (passwordInput) passwordInput.focus();
          return;
        }

        const origHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing in...';
        }

        try {
          const res = await fetch('api/auth/login.php', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({ email, password })
          });

          let payload = null;
          try {
            payload = await res.json();
          } catch (parseErr) {
            payload = null;
          }

          if (!res.ok || !payload || !payload.success) {
            const msg = (payload && payload.message) ? payload.message : 'Unable to sign in. Please check your credentials.';
            notifyError('Authentication Failed', msg);
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = origHtml;
            }
            return;
          }

          if (window.PAWS && window.PAWS.Toast) {
            window.PAWS.Toast.success('Welcome Back', 'Redirecting to Dashboard...');
          }
          setTimeout(() => {
            window.location.href = 'index.html';
          }, 250);
        } catch (err) {
          notifyError('Connection Error', 'Could not reach authentication server. Ensure Apache and MySQL are running in XAMPP.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origHtml;
          }
        }
      });
    }

    // Forgot password info modal
    const forgot = document.getElementById('forgot-password-link');
    if (forgot) {
      forgot.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.PAWS && window.PAWS.Modal) {
          window.PAWS.Modal.open({
            title: 'Password Reset',
            content: '<p style="margin:0; line-height:1.6;">Please contact your PAWS Shelter Administrator to reset your account password or update your user status in the database.</p>',
            footer: '<button type="button" class="btn btn-primary" onclick="PAWS.Modal.close()">OK</button>',
            size: 'sm'
          });
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLogin);
  } else {
    initLogin();
  }
})();
