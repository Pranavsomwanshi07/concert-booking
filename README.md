# 🎵 ConcertVault — Concert Booking System

A full-stack **MERN** (MongoDB, Express, Node.js) concert ticket booking platform with a clean vanilla HTML/CSS/JS frontend. No React — just pure, fast, modern web tech.

---

## 📸 Features

### 🌐 Frontend (Vanilla HTML/CSS/JS)
- **Home Page** — Hero section, featured concerts, platform highlights
- **Concerts Page** — Browse all concerts with search, genre & city filters, pagination
- **Concert Detail Modal** — Full info, ticket type selector (VIP / Premium / General), quantity picker, live total calculation
- **Auth Pages** — Login & Register with tabbed UI
- **My Tickets Dashboard** — View all bookings, cancel bookings
- **Admin Panel** — Stats dashboard, add concerts, view all concerts & bookings
- Responsive design, dark luxury aesthetic, smooth animations

### ⚙️ Backend (Node.js + Express + MongoDB)
- **JWT Authentication** — Register, Login, protected routes
- **Role-based Access** — `user` and `admin` roles
- **Concerts API** — CRUD, filtering, pagination, featured concerts
- **Bookings API** — Create booking, cancel, my bookings
- **Admin API** — Dashboard stats, all users, all bookings
- **Auto ticket inventory** — Available count decreases on booking, restored on cancel
- **Auto booking reference** — Unique ref like `CB1A2B3C4D`

---

## 🗂️ Project Structure

```
concert-booking/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (bcrypt password hashing)
│   │   ├── Concert.js       # Concert schema with ticket tiers
│   │   └── Booking.js       # Booking schema with auto ref
│   ├── routes/
│   │   ├── auth.js          # /api/auth — register, login, profile
│   │   ├── concerts.js      # /api/concerts — CRUD + filters
│   │   ├── bookings.js      # /api/bookings — create, cancel, my bookings
│   │   └── admin.js         # /api/admin — dashboard, users, bookings
│   ├── middleware/
│   │   └── auth.js          # JWT protect + adminOnly middleware
│   ├── server.js            # Express app entry point
│   ├── seed.js              # Database seeder script
│   ├── .env.example         # Environment variables template
│   └── package.json
│
├── frontend/
│   ├── css/
│   │   └── style.css        # Full dark luxury stylesheet
│   ├── js/
│   │   ├── app.js           # Core: state, router, API helper, toasts
│   │   ├── concerts.js      # Concerts page, cards, modal, booking
│   │   ├── auth.js          # Login/register logic
│   │   └── dashboard.js     # My bookings + Admin panel
│   └── index.html           # Single-page app shell (all pages)
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) running locally (or a MongoDB Atlas URI)

---

### 1. Clone / Extract the Project

```bash
cd concert-booking
```

### 2. Setup Backend

```bash
cd backend
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/concert_booking
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

### 4. Seed the Database

```bash
node seed.js
```

This creates:
- **Admin account:** `admin@concertbooking.com` / `admin123`
- **Demo user:** `user@example.com` / `user123`
- **6 sample concerts** across genres

### 5. Start the Server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

### 6. Open the App

Visit **http://localhost:5000** in your browser.

The backend serves the frontend automatically — no separate server needed!

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| PUT | `/api/auth/profile` | Update profile | Yes |

### Concerts
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/concerts` | List concerts (filters + pagination) | No |
| GET | `/api/concerts/featured` | Featured concerts | No |
| GET | `/api/concerts/:id` | Concert details | No |
| POST | `/api/concerts` | Create concert | Admin |
| PUT | `/api/concerts/:id` | Update concert | Admin |
| DELETE | `/api/concerts/:id` | Delete concert | Admin |

**Query params for GET /api/concerts:**
- `search` — title or artist search
- `genre` — filter by genre
- `city` — filter by city
- `status` — filter by status (default: not cancelled)
- `page` — page number (default: 1)
- `limit` — results per page (default: 9)

### Bookings
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/bookings` | Create booking | Yes |
| GET | `/api/bookings/my` | My bookings | Yes |
| GET | `/api/bookings/:id` | Booking detail | Yes |
| PUT | `/api/bookings/:id/cancel` | Cancel booking | Yes |

### Admin
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/dashboard` | Stats + recent bookings | Admin |
| GET | `/api/admin/users` | All users | Admin |
| GET | `/api/admin/bookings` | All bookings | Admin |
| PUT | `/api/admin/users/:id/role` | Update user role | Admin |

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla HTML5, CSS3, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Fonts | Cormorant Garamond + DM Sans (Google Fonts) |
| Dev Tools | nodemon |

---

## 🔑 Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@concertbooking.com | admin123 |
| User | user@example.com | user123 |

> ⚠️ Change these credentials before deploying to production!

---

## 🌍 Deployment Tips

### MongoDB Atlas (Cloud DB)
Replace your `MONGO_URI` in `.env` with your Atlas connection string:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/concert_booking
```

### Environment Variables for Production
```env
NODE_ENV=production
JWT_SECRET=a_very_long_random_secret_string
MONGO_URI=your_atlas_uri
PORT=5000
```

### Deploy on Render / Railway
1. Push to GitHub
2. Connect repo on [Render](https://render.com) or [Railway](https://railway.app)
3. Set root directory to `backend`
4. Set build command: `npm install`
5. Set start command: `node server.js`
6. Add environment variables

---

## 🧪 Testing the API

You can test endpoints with [Postman](https://postman.com) or curl:

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"user123"}'

# Get concerts
curl http://localhost:5000/api/concerts

# Book a ticket (replace TOKEN and CONCERT_ID)
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"concertId":"CONCERT_ID","ticketType":"general","quantity":2}'
```

---

## 📄 License

MIT — free to use, modify and distribute.

---

> Built with ♪ for music lovers. ConcertVault — Feel Every Beat Live.
