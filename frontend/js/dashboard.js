// ═══════════════════════════════════════
//  Dashboard (My Bookings)
// ═══════════════════════════════════════

async function loadDashboard() {
  if (!state.user) return;

  document.getElementById('dash-name').textContent = state.user.name;
  document.getElementById('dash-email').textContent = state.user.email;

  const container = document.getElementById('my-bookings');
  container.innerHTML = `<div class="loader"><div class="spinner"></div></div>`;

  try {
    const data = await api('/bookings/my');
    state.bookings = data.bookings;

    if (!data.bookings.length) {
      container.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
          <h3>No bookings yet</h3>
          <p>Explore concerts and book your first show!</p>
          <button class="btn btn-gold" style="margin-top:1.25rem" onclick="go('concerts')">Browse Concerts</button>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="bookings-grid">
        ${data.bookings.map(bookingCard).join('')}
      </div>`;
  } catch (e) {
    container.innerHTML = `<div class="empty-state"><p>Failed to load bookings.</p></div>`;
  }
}

function bookingCard(b) {
  const c = b.concert;
  return `
    <div class="booking-card" id="booking-${b._id}">
      <img src="${c.image}" alt="${c.title}" class="booking-card-img">
      <div class="booking-card-info">
        <div class="booking-card-title">${c.title}</div>
        <div class="booking-card-artist">${c.artist}</div>
        <div class="booking-card-meta">
          <div class="booking-meta-item">${iconCalendar()} ${fmtDate(c.date)}</div>
          <div class="booking-meta-item">${iconLocation()} ${c.venue?.city || 'N/A'}</div>
          <div class="booking-meta-item">${iconTicket()} ${ticketBadge(b.ticketType)} × ${b.quantity}</div>
        </div>
      </div>
      <div class="booking-card-right">
        <div class="booking-ref">${b.bookingRef}</div>
        <div class="booking-status status-${b.status}">${b.status}</div>
        <div class="booking-price">${fmtPrice(b.totalPrice)}</div>
        ${b.status === 'confirmed' ? `
          <button class="btn btn-danger btn-sm" style="margin-top:0.75rem" onclick="cancelBooking('${b._id}')">
            Cancel
          </button>` : ''}
      </div>
    </div>
  `;
}

async function cancelBooking(id) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;

  try {
    await api(`/bookings/${id}/cancel`, { method: 'PUT' });
    showToast('Booking cancelled. Refund processed.', 'info');
    loadDashboard();
  } catch (e) {
    showToast(e.message, 'error');
  }
}

// ═══════════════════════════════════════
//  Admin Panel
// ═══════════════════════════════════════

async function loadAdmin() {
  if (state.user?.role !== 'admin') return;

  await Promise.all([
    loadAdminStats(),
    loadAdminConcerts(),
    loadAdminBookings()
  ]);
}

async function loadAdminStats() {
  try {
    const data = await api('/admin/dashboard');
    const s = data.stats;
    document.getElementById('stat-users').textContent = s.totalUsers;
    document.getElementById('stat-concerts').textContent = s.totalConcerts;
    document.getElementById('stat-bookings').textContent = s.totalBookings;
    document.getElementById('stat-revenue').textContent = fmtPrice(s.totalRevenue);
  } catch (e) {
    console.error(e);
  }
}

async function loadAdminConcerts() {
  const tbody = document.getElementById('admin-concerts-tbody');
  tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text3)">Loading…</td></tr>`;

  try {
    const data = await api('/concerts?limit=50');
    tbody.innerHTML = data.concerts.map(c => `
      <tr>
        <td style="font-weight:500;color:var(--text)">${c.title}</td>
        <td>${c.artist}</td>
        <td>${fmtDate(c.date)}</td>
        <td>${c.venue.city}</td>
        <td>${c.genre}</td>
        <td>
          <span class="booking-status status-${c.status === 'upcoming' ? 'confirmed' : c.status === 'cancelled' ? 'cancelled' : 'pending'}">${c.status}</span>
        </td>
      </tr>
    `).join('');
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="6">Failed to load</td></tr>`;
  }
}

async function loadAdminBookings() {
  const tbody = document.getElementById('admin-bookings-tbody');
  tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text3)">Loading…</td></tr>`;

  try {
    const data = await api('/admin/bookings');
    tbody.innerHTML = data.bookings.slice(0, 20).map(b => `
      <tr>
        <td style="font-family:monospace;font-size:0.8rem;color:var(--gold)">${b.bookingRef}</td>
        <td style="color:var(--text)">${b.user?.name || 'N/A'}</td>
        <td>${b.concert?.title || 'N/A'}</td>
        <td>${ticketBadge(b.ticketType)} × ${b.quantity}</td>
        <td>${fmtPrice(b.totalPrice)}</td>
        <td><span class="booking-status status-${b.status}">${b.status}</span></td>
      </tr>
    `).join('');
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="6">Failed to load</td></tr>`;
  }
}

async function submitAddConcert(e) {
  e.preventDefault();
  const btn = document.getElementById('add-concert-btn');
  btn.disabled = true;
  btn.textContent = 'Creating…';

  const form = e.target;
  const payload = {
    title: form.title.value,
    artist: form.artist.value,
    description: form.description.value,
    genre: form.genre.value,
    date: form.date.value,
    time: form.time.value,
    image: form.image.value || undefined,
    venue: {
      name: form.venueName.value,
      address: form.venueAddress.value,
      city: form.venueCity.value,
      capacity: Number(form.capacity.value)
    },
    tickets: {
      vip: { price: Number(form.vipPrice.value), total: Number(form.vipTotal.value), available: Number(form.vipTotal.value) },
      premium: { price: Number(form.premiumPrice.value), total: Number(form.premiumTotal.value), available: Number(form.premiumTotal.value) },
      general: { price: Number(form.generalPrice.value), total: Number(form.generalTotal.value), available: Number(form.generalTotal.value) }
    },
    featured: form.featured.checked
  };

  try {
    await api('/concerts', { method: 'POST', body: JSON.stringify(payload) });
    showToast('Concert created successfully!', 'success');
    form.reset();
    loadAdminConcerts();
    loadAdminStats();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Create Concert';
  }
}
