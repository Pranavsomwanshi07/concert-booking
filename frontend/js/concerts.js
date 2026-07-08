// ═══════════════════════════════════════
//  Home Page
// ═══════════════════════════════════════

async function loadHome() {
  await loadFeaturedConcerts();
}

async function loadFeaturedConcerts() {
  const container = document.getElementById('featured-concerts');
  const heroCards = document.getElementById('hero-cards');
  container.innerHTML = `<div class="loader"><div class="spinner"></div></div>`;

  try {
    const data = await api('/concerts/featured');
    const concerts = data.concerts;

    // Hero cards
    heroCards.innerHTML = concerts.slice(0, 4).map(c => `
      <div class="hero-card" onclick="openConcertModal('${c._id}')">
        <img src="${c.image}" alt="${c.title}" class="hero-card-img" loading="lazy">
        <div class="hero-card-body">
          <div class="hero-card-title">${c.title}</div>
          <div class="hero-card-sub">${c.artist}</div>
          <div class="hero-card-price">From ${fmtPrice(c.tickets.general.price)}</div>
        </div>
      </div>
    `).join('');

    // Featured section
    if (!concerts.length) {
      container.innerHTML = `<div class="empty-state"><p>No featured concerts at the moment.</p></div>`;
      return;
    }

    container.innerHTML = `<div class="concerts-grid">${concerts.map(concertCard).join('')}</div>`;
  } catch (e) {
    container.innerHTML = `<div class="empty-state"><p>Could not load concerts. Make sure the server is running.</p></div>`;
  }
}

// ═══════════════════════════════════════
//  Concerts Page
// ═══════════════════════════════════════

let searchTimer;

async function loadConcerts(page = 1) {
  state.page = page;
  const container = document.getElementById('concerts-list');
  container.innerHTML = `<div class="loader"><div class="spinner"></div></div>`;

  const search = document.getElementById('search-input')?.value || '';
  const genre = document.getElementById('genre-filter')?.value || '';
  const city = document.getElementById('city-filter')?.value || '';

  const params = new URLSearchParams({ page, limit: 9 });
  if (search) params.set('search', search);
  if (genre) params.set('genre', genre);
  if (city) params.set('city', city);

  try {
    const data = await api(`/concerts?${params}`);
    state.concerts = data.concerts;
    state.totalPages = data.pages;

    if (!data.concerts.length) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 9l6 6m0-6l-6 6m4.5-10.5a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <h3>No concerts found</h3>
          <p>Try adjusting your filters</p>
        </div>`;
      document.getElementById('pagination').innerHTML = '';
      return;
    }

    container.innerHTML = `<div class="concerts-grid">${data.concerts.map(concertCard).join('')}</div>`;
    renderPagination(data.currentPage, data.pages, 'loadConcerts');
  } catch (e) {
    container.innerHTML = `<div class="empty-state"><p>Failed to load concerts.</p></div>`;
  }
}

function setupConcertsFilters() {
  const s = document.getElementById('search-input');
  if (s) {
    s.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => loadConcerts(1), 400);
    });
  }
}

// ═══════════════════════════════════════
//  Concert Card
// ═══════════════════════════════════════

function concertCard(c) {
  const minPrice = Math.min(c.tickets.general.price, c.tickets.premium.price, c.tickets.vip.price);
  return `
    <div class="concert-card" onclick="openConcertModal('${c._id}')">
      <div class="concert-card-img-wrap">
        <img src="${c.image}" alt="${c.title}" class="concert-card-img" loading="lazy">
        <span class="card-genre-tag">${c.genre}</span>
        ${c.featured ? `<span class="card-featured-tag">Featured</span>` : ''}
      </div>
      <div class="concert-card-body">
        <h3 class="concert-card-title">${c.title}</h3>
        <p class="concert-card-artist">${c.artist}</p>
        <div class="concert-card-meta">
          <div class="meta-row">
            ${iconCalendar()}
            <span>${fmtDate(c.date)} · ${c.time}</span>
          </div>
          <div class="meta-row">
            ${iconLocation()}
            <span>${c.venue.name}, ${c.venue.city}</span>
          </div>
        </div>
        <div class="concert-card-footer">
          <div>
            <div class="price-from">From</div>
            <div class="price-amount">${fmtPrice(minPrice)}</div>
          </div>
          <button class="btn btn-gold btn-sm">Book Now</button>
        </div>
      </div>
    </div>
  `;
}

// ═══════════════════════════════════════
//  Concert Detail Modal
// ═══════════════════════════════════════

async function openConcertModal(id) {
  const overlay = document.getElementById('concert-modal');
  overlay.classList.add('open');
  document.getElementById('modal-content').innerHTML = `<div class="loader" style="min-height:300px"><div class="spinner"></div></div>`;

  try {
    const data = await api(`/concerts/${id}`);
    state.currentConcert = data.concert;
    state.selectedTicketType = 'general';
    state.ticketQty = 1;
    renderModal(data.concert);
  } catch (e) {
    document.getElementById('modal-content').innerHTML = `<div class="modal-body"><p>Failed to load concert details.</p></div>`;
  }
}

function renderModal(c) {
  const content = document.getElementById('modal-content');
  content.innerHTML = `
    <img src="${c.image}" alt="${c.title}" class="modal-img">
    <div class="modal-body">
      <div class="modal-header">
        <div class="modal-title-group">
          <h2>${c.title}</h2>
          <p>${c.artist} · <span style="color:var(--gold)">${c.genre}</span></p>
        </div>
        <button class="modal-close" onclick="closeModal()">${iconX()}</button>
      </div>

      <div class="modal-meta">
        <div class="modal-meta-item">${iconCalendar()} ${fmtDate(c.date)}</div>
        <div class="modal-meta-item">${iconClock()} ${c.time}</div>
        <div class="modal-meta-item">${iconLocation()} ${c.venue.name}, ${c.venue.city}</div>
        <div class="modal-meta-item">${iconUsers()} Capacity: ${c.venue.capacity.toLocaleString()}</div>
      </div>

      <p class="modal-desc">${c.description}</p>

      <div class="divider"></div>
      <div class="ticket-section">
        <h3>Select Tickets</h3>
        <div class="ticket-options" id="ticket-options">
          ${renderTicketOption(c, 'vip')}
          ${renderTicketOption(c, 'premium')}
          ${renderTicketOption(c, 'general')}
        </div>

        <div class="qty-control">
          <span class="qty-label">Quantity:</span>
          <div class="qty-buttons">
            <button class="qty-btn" onclick="changeQty(-1)">−</button>
            <span class="qty-num" id="qty-display">1</span>
            <button class="qty-btn" onclick="changeQty(1)">+</button>
          </div>
        </div>

        <div class="booking-summary">
          <div>
            <div class="total-label">Total Amount</div>
            <div class="total-amount" id="total-amount">${fmtPrice(c.tickets.general.price)}</div>
          </div>
          <button class="btn btn-gold btn-lg" onclick="bookConcert()">
            ${state.user ? 'Confirm Booking' : 'Sign In to Book'}
          </button>
        </div>
      </div>
    </div>
  `;

  // Select default
  document.querySelectorAll('.ticket-option').forEach(el => {
    el.addEventListener('click', () => {
      state.selectedTicketType = el.dataset.type;
      document.querySelectorAll('.ticket-option').forEach(e => e.classList.remove('selected'));
      el.classList.add('selected');
      updateTotal();
    });
  });
  document.querySelector('[data-type="general"]')?.classList.add('selected');
}

function renderTicketOption(c, type) {
  const t = c.tickets[type];
  const labels = { vip: '👑 VIP', premium: '⭐ Premium', general: '🎫 General' };
  return `
    <div class="ticket-option" data-type="${type}">
      <div class="ticket-type">${labels[type]}</div>
      <div class="ticket-price">${fmtPrice(t.price)}</div>
      <div class="ticket-available">${t.available} left</div>
    </div>
  `;
}

function changeQty(delta) {
  state.ticketQty = Math.max(1, Math.min(10, state.ticketQty + delta));
  document.getElementById('qty-display').textContent = state.ticketQty;
  updateTotal();
}

function updateTotal() {
  const c = state.currentConcert;
  if (!c) return;
  const price = c.tickets[state.selectedTicketType].price;
  document.getElementById('total-amount').textContent = fmtPrice(price * state.ticketQty);
}

async function bookConcert() {
  if (!state.user) {
    closeModal();
    go('auth');
    return;
  }

  try {
    const data = await api('/bookings', {
      method: 'POST',
      body: JSON.stringify({
        concertId: state.currentConcert._id,
        ticketType: state.selectedTicketType,
        quantity: state.ticketQty
      })
    });
    closeModal();
    showToast(`Booking confirmed! Ref: ${data.booking.bookingRef}`, 'success');
    go('dashboard');
  } catch (e) {
    showToast(e.message, 'error');
  }
}

function closeModal() {
  document.getElementById('concert-modal').classList.remove('open');
}

// Close on overlay click
document.getElementById('concert-modal')?.addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// ═══════════════════════════════════════
//  Pagination
// ═══════════════════════════════════════

function renderPagination(current, total, fn) {
  const c = document.getElementById('pagination');
  if (!c || total <= 1) { if(c) c.innerHTML = ''; return; }

  let html = `<button class="page-btn" onclick="${fn}(${current - 1})" ${current === 1 ? 'disabled' : ''}>‹</button>`;
  for (let i = 1; i <= total; i++) {
    html += `<button class="page-btn ${i === current ? 'active' : ''}" onclick="${fn}(${i})">${i}</button>`;
  }
  html += `<button class="page-btn" onclick="${fn}(${current + 1})" ${current === total ? 'disabled' : ''}>›</button>`;
  c.innerHTML = html;
}

// ═══════════════════════════════════════
//  SVG Icons
// ═══════════════════════════════════════

function iconCalendar() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`; }
function iconLocation() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a7 7 0 017 7c0 5.25-7 13-7 13S5 14.25 5 9a7 7 0 017-7z"/><circle cx="12" cy="9" r="2.5"/></svg>`; }
function iconClock() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>`; }
function iconUsers() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>`; }
function iconX() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`; }
function iconTicket() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>`; }
