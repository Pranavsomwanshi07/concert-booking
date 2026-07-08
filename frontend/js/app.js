// ═══════════════════════════════════════
//  Concert Booking — Main App
// ═══════════════════════════════════════

const API = 'http://localhost:5000/api';

// ── State ──────────────────────────────
const state = {
  user: null,
  token: null,
  currentConcert: null,
  selectedTicketType: 'general',
  ticketQty: 1,
  concerts: [],
  bookings: [],
  page: 1,
  totalPages: 1,
};

// ── Init ───────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadAuth();
  renderNav();
  navigate(window.location.hash.slice(1) || 'home');
  window.addEventListener('hashchange', () => navigate(window.location.hash.slice(1) || 'home'));
  setupScrollEffects();
});

// ── Auth helpers ───────────────────────
function loadAuth() {
  state.token = localStorage.getItem('cb_token');
  const u = localStorage.getItem('cb_user');
  if (u) state.user = JSON.parse(u);
}

function saveAuth(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem('cb_token', token);
  localStorage.setItem('cb_user', JSON.stringify(user));
}

function clearAuth() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('cb_token');
  localStorage.removeItem('cb_user');
}

// ── API helper ─────────────────────────
async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  const res = await fetch(`${API}${path}`, { headers, ...opts });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// ── Router ─────────────────────────────
async function navigate(hash) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(p => p.classList.remove('active'));

  // Guard protected routes
  if (['dashboard', 'admin'].includes(hash) && !state.user) {
    hash = 'auth';
    window.location.hash = '#auth';
  }
  if (hash === 'admin' && state.user?.role !== 'admin') {
    hash = 'home';
    window.location.hash = '#home';
  }

  const page = document.getElementById(`page-${hash}`);
  if (page) page.classList.add('active');

  renderNav();

  // Page-specific loaders
  if (hash === 'home') loadHome();
  if (hash === 'concerts') loadConcerts();
  if (hash === 'dashboard') loadDashboard();
  if (hash === 'admin') loadAdmin();
  if (hash === 'auth') renderAuth();

  window.scrollTo(0, 0);
}

function go(hash) {
  window.location.hash = '#' + hash;
}

// ── Navbar ─────────────────────────────
function renderNav() {
  const hash = window.location.hash.slice(1) || 'home';
  const links = document.querySelectorAll('.nav-links a');
  links.forEach(l => {
    l.classList.toggle('active', l.dataset.page === hash);
  });
  const authArea = document.getElementById('nav-auth');
  if (state.user) {
    authArea.innerHTML = `
      <div class="nav-user">
        <div class="nav-avatar">${state.user.name[0].toUpperCase()}</div>
        <span>${state.user.name.split(' ')[0]}</span>
      </div>
      ${state.user.role === 'admin' ? `<button class="btn btn-outline btn-sm" onclick="go('admin')">Admin</button>` : ''}
      <button class="btn btn-ghost btn-sm" onclick="logout()">Sign Out</button>
    `;
  } else {
    authArea.innerHTML = `
      <button class="btn btn-outline btn-sm" onclick="go('auth')">Sign In</button>
      <button class="btn btn-gold btn-sm" onclick="go('auth')">Get Tickets</button>
    `;
  }
}

function logout() {
  clearAuth();
  renderNav();
  go('home');
  showToast('Signed out successfully', 'info');
}

// ── Scroll effect ──────────────────────
function setupScrollEffects() {
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
}

// ── Toast ──────────────────────────────
function showToast(msg, type = 'info') {
  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ'
  };
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ── Format helpers ─────────────────────
function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}



function fmtPrice(n) {
  return '₹' + Number(n).toLocaleString('en-IN');
}

function ticketBadge(type) {
  const map = { vip: '👑 VIP', premium: '⭐ Premium', general: '🎫 General' };
  return map[type] || type;
}
