// ═══════════════════════════════════════
//  Auth
// ═══════════════════════════════════════

function renderAuth() {
  const page = document.getElementById('page-auth');
  if (state.user) {
    go('home');
    return;
  }
  // Reset tab
  switchAuthTab('login');
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.getElementById('login-form').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
  clearAuthErrors();
}

function clearAuthErrors() {
  document.querySelectorAll('.form-error').forEach(e => e.classList.remove('visible'));
  document.querySelectorAll('.alert').forEach(e => e.classList.remove('visible'));
}

async function submitLogin(e) {
  e.preventDefault();
  clearAuthErrors();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');

  if (!email || !password) {
    showFormError('login-error', 'Please fill in all fields');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Signing in…';

  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    saveAuth(data.token, data.user);
    renderNav();
    showToast(`Welcome back, ${data.user.name.split(' ')[0]}!`, 'success');
    go(data.user.role === 'admin' ? 'admin' : 'home');
  } catch (e) {
    showFormError('login-error', e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
}

async function submitRegister(e) {
  e.preventDefault();
  clearAuthErrors();

  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const password = document.getElementById('reg-password').value;
  const btn = document.getElementById('register-btn');

  if (!name || !email || !password) {
    showFormError('reg-error', 'Please fill in all required fields');
    return;
  }
  if (password.length < 6) {
    showFormError('reg-error', 'Password must be at least 6 characters');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Creating account…';

  try {
    const data = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone })
    });
    saveAuth(data.token, data.user);
    renderNav();
    showToast('Account created! Welcome aboard 🎵', 'success');
    go('home');
  } catch (e) {
    showFormError('reg-error', e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Create Account';
  }
}

function showFormError(id, msg) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = msg;
    el.classList.add('visible');
  }
}
