/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Login Controller (Standard Script, Zero CORS)
 */

(function() {
  function initLogin() {
    // Password reveal toggle
    const toggleBtn = document.getElementById('password-toggle-btn');
    const passwordInput = document.getElementById('password-input');

    if (toggleBtn && passwordInput) {
      toggleBtn.addEventListener('click', () => {
        const isPass = passwordInput.getAttribute('type') === 'password';
        passwordInput.setAttribute('type', isPass ? 'text' : 'password');
        toggleBtn.innerHTML = isPass ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
      });
    }

    // Direct Quick Demo Admin Login Button
    const demoBtn = document.getElementById('demo-admin-login-btn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        if (window.PAWS && window.PAWS.Toast) {
          PAWS.Toast.success('Welcome Back', 'Logging in as Demo Administrator...');
        }
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 300);
      });
    }

    // Login Form Submit
    const form = document.getElementById('login-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username-input');
        const pass = document.getElementById('password-input');

        if (!user.value.trim() || !pass.value.trim()) {
          alert('Please enter username/email and password.');
          return;
        }

        if (window.PAWS && window.PAWS.Toast) {
          PAWS.Toast.success('Authentication Passed', 'Redirecting to Dashboard...');
        }
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 300);
      });
    }

    // Forgot password demo modal
    const forgot = document.getElementById('forgot-password-link');
    if (forgot) {
      forgot.addEventListener('click', (e) => {
        e.preventDefault();
        alert('Demo Mode: In the future PHP backend, this will email a secure password reset link to your registered email address.');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLogin);
  } else {
    initLogin();
  }
})();
