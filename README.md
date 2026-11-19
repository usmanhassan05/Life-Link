# LifeLink 🩸 | Production-Grade Emergency Blood Donor Finder & Emergency Request Platform

> **LifeLink** is a startup-grade, real-time emergency blood donation coordination platform built on the **MERN** stack (MongoDB Atlas, Express.js, React + Vite, Node.js) with real-time **Socket.io** dispatch channels and **Leaflet / OpenStreetMap** geospatial proximity tracking.

---

## 🌟 Key Highlights & Architecture

- **3-Tier Monorepo Architecture**:
  - `/client`: React 18 / Vite, Tailwind CSS v4, Context API, Framer Motion, Leaflet + OpenStreetMap, Lucide Icons, React Hook Form, React Toastify, Recharts.
  - `/server`: Node.js, Express, Mongoose, Socket.io, JSON Web Tokens (JWT), Bcrypt.js, Express-Validator, Helmet, CORS, Express-Rate-Limit, Nodemailer.
  - `/database`: Hosted **MongoDB Atlas** with `2dsphere` geospatial indexing and compound indexes.
- **Geospatial Proximity Matching**:
  - Hospital emergency pin-picker coordinates matched against voluntary donors using `$near` geometry within a dynamic 10km - 100km radius or city fallback.
- **Medical Blood Compatibility Matrix**:
  - Precise reciprocal compatibility logic (Universal Red Cell Donor $O-$, Universal Recipient $AB+$).
- **Mandatory 90-Day Medical Cooldown**:
  - Automatically disqualifies and protects donors who donated within the last 90 days.
- **Strict Privacy Shield**:
  - Donor phone numbers are **masked** across all public search and list endpoints.
  - Direct contact phone numbers are **revealed exclusively** to the ticket requester after a donor explicitly clicks **Accept**.
- **Interactive Multi-Color Theme Engine**:
  - Full Light / Dark mode persistence.
  - 4 Dynamic Color Accents: 🔴 Crimson Red, 🟢 Vital Emerald, 🔵 Clinical Blue, 🟣 Amethyst Hope.
  - Floating 1-click theme customizer pill on every screen.

---

## 🚀 Demo Accounts (Seeded)

The database comes pre-seeded with 31 voluntary donors across 7 major cities and sample emergency tickets:

| Role | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@lifelink.org` | `AdminPassword123!` | Analytics charts, Recharts, User blocks/deletes, Emergency audit log |
| **Requester** | `requester@lifelink.org` | `Requester123!` | Create tickets, hospital pin-picker, view revealed donor contacts, fulfill tickets |
| **Voluntary Donor** | `donor@lifelink.org` | `Donor123!` | Standby availability toggle, accept/decline tickets, 90-day cooldown status |

---

## 🛠️ Quick Local Setup

### 1. Clone & Install Dependencies

```bash
# Clone the repository
cd d:\web-project

# Install Backend Dependencies
cd server
npm install

# Install Frontend Dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

#### Backend (`server/.env`):
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.medsfhx.mongodb.net/lifelink_db?retryWrites=true&w=majority
JWT_SECRET=lifelink_super_secret_jwt_key_development_2026_change_in_production
JWT_EXPIRES_IN=7d
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
EMAIL_FROM="LifeLink Emergency Alerts" <alerts@lifelink.org>
```

#### Frontend (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Seed Database with Realistic Demo Data

```bash
cd server
npm run seed
```

### 4. Start Development Servers

Open two terminals:

**Terminal 1 (Backend Server with Socket.io):**
```bash
cd server
npm run dev
# Server running at http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
# Vite client running at http://localhost:5173
```

---

## 📡 REST API Reference

### 🔐 Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a donor or requester with GPS coordinates.
- `POST /api/auth/login` - Authenticate and receive signed JWT.
- `GET /api/auth/me` - Fetch authenticated user profile.

### 🩸 Donors (`/api/donors`)
- `GET /api/donors/search` - Proximity radius search via `$near`, blood group, and city (phone masked).
- `GET /api/donors/profile` - Current donor's profile, availability, and cooldown days.
- `PUT /api/donors/profile` - Update donor profile info.
- `PATCH /api/donors/availability` - Toggle active standby availability.

### 🚨 Emergency Requests (`/api/requests`)
- `POST /api/requests` - Post ticket, auto-match eligible donors, dispatch Socket.io & email alerts.
- `GET /api/requests` - Public feed with filters (blood group, urgency, city, status) & pagination.
- `GET /api/requests/:id` - Full ticket details with hospital map coordinates.
- `GET /api/requests/mine` - Current user's created requests with accepted count.
- `PATCH /api/requests/:id/close` - Close an emergency ticket.
- `PATCH /api/requests/:id/fulfill` - Mark ticket fulfilled and record donation history.

### 🤝 Responses (`/api/responses`)
- `POST /api/responses/:requestId/accept` - Donor accepts request; notifies requester and unlocks phone.
- `POST /api/responses/:requestId/decline` - Donor declines request.
- `GET /api/responses/mine` - Current donor's response history.
- `GET /api/responses/by-request/:requestId` - Responses for a ticket (phones revealed only on accept).

### 🛡️ Admin Console (`/api/admin`)
- `GET /api/admin/stats` - Total donors, fulfillment rate, Recharts blood group distribution, monthly trends.
- `GET /api/admin/reports` - Critical open tickets, completed donations log.
- `GET /api/admin/users` - Paginated user directory with search and role filter.
- `PATCH /api/admin/users/:id/block` - Toggle block/unblock on any user.
- `DELETE /api/admin/users/:id` - Permanently remove user and cascade related records.
- `GET /api/admin/requests` - Comprehensive requests table.

---

## 🚢 Production Deployment Guide

### Frontend Deployment (Vercel)
1. Push repository to GitHub.
2. Import project into [Vercel](https://vercel.com).
3. Set **Root Directory** to `client`.
4. Configure Build Command: `npm run build` and Output Directory: `dist`.
5. Set Environment Variable: `VITE_API_URL=https://your-backend.onrender.com/api` and `VITE_SOCKET_URL=https://your-backend.onrender.com`.
6. [client/vercel.json](client/vercel.json) already handles SPA client-side routing rewrites.

### Backend Deployment (Render)
1. Create a new **Web Service** on [Render](https://render.com).
2. Set **Root Directory** to `server`.
3. Build Command: `npm install`
4. Start Command: `node src/server.js`
5. Add Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `CLIENT_URL`: Your Vercel frontend URL (e.g. `https://lifelink.vercel.app`).
   - `JWT_SECRET`: A strong production secret key.
   - `NODE_ENV`: `production`

---

## 🩺 Blood Group Compatibility Quick Reference

| Recipient Blood Type | Compatible Donor Blood Types |
| :--- | :--- |
| **O-** | O- only *(Universal Donor for others)* |
| **O+** | O-, O+ |
| **A-** | O-, A- |
| **A+** | O-, O+, A-, A+ |
| **B-** | O-, B- |
| **B+** | O-, O+, B-, B+ |
| **AB-** | O-, A-, B-, AB- |
| **AB+** | O-, O+, A-, A+, B-, B+, AB-, AB+ *(Universal Recipient)* |

---

Built with care for humanity. Every drop counts.
