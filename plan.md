# Asset Booking & Inventory Management — MERN Build Plan

## Important note up front
This project is scaffolded as TanStack Start (React + TypeScript on Cloudflare Workers). You're asking for a classic MERN app (React JS + Express + MongoDB Atlas) split into `client/` and `server/`. I will build it as two standalone folders at the repo root, ignoring the existing TanStack scaffold for runtime. You'll run it locally with `npm run dev` in each folder — it will **not** run inside the  preview iframe ('s preview only serves the TanStack app). That's fine for a take-home submission, but worth knowing.

Also: the Mongo URI you pasted contains a real password. I'll drop it into `server/.env` as requested, but you should rotate that DB user password after the project is graded.

## Tech stack
- **client/**: React 18 + JavaScript (Vite), Tailwind CSS, React Router, Axios, React Query, Recharts, lucide-react, react-hot-toast, dark/light theme via class strategy.
- **server/**: Node.js + Express, Mongoose, JWT auth, bcrypt, Passport (Google OAuth 2.0), express-validator, helmet, cors, morgan, dotenv, nodemailer (optional notifications).
- **DB**: MongoDB Atlas (your URI).

## Folder layout
```
client/
  package.json, vite.config.js, tailwind.config.js, postcss.config.js, index.html, .env
  src/
    main.jsx, App.jsx, index.css
    api/axios.js
    context/{AuthContext.jsx, ThemeContext.jsx}
    components/
      layout/{Sidebar.jsx, Topbar.jsx, DashboardLayout.jsx, ThemeToggle.jsx}
      ui/{Button.jsx, Card.jsx, Input.jsx, Modal.jsx, Table.jsx, Badge.jsx, EmptyState.jsx}
      ProtectedRoute.jsx, RoleRoute.jsx
    pages/
      Login.jsx, Register.jsx, OAuthCallback.jsx
      user/{Dashboard.jsx, BrowseAssets.jsx, MyBookings.jsx, Profile.jsx, Notifications.jsx}
      admin/{Dashboard.jsx, Assets.jsx, AssetForm.jsx, Bookings.jsx, Users.jsx, AuditLogs.jsx}
    hooks/{useAuth.js, useTheme.js}
    utils/{formatDate.js, constants.js}
server/
  package.json, .env, server.js
  src/
    app.js, config/{db.js, passport.js}
    models/{User.js, Asset.js, Booking.js, Notification.js, AuditLog.js}
    middleware/{auth.js, role.js, error.js, validate.js, audit.js}
    controllers/{authController.js, assetController.js, bookingController.js, userController.js, notificationController.js, auditController.js, dashboardController.js}
    routes/{auth.js, assets.js, bookings.js, users.js, notifications.js, audit.js, dashboard.js}
    services/{notificationService.js, mailer.js}
    utils/{asyncHandler.js, ApiError.js, seed.js}
```

## Data models (Mongoose)
- **User**: name, email (unique), passwordHash (optional for OAuth), googleId, role ('admin'|'user'), avatar, createdAt.
- **Asset**: name, category, description, sku, totalQuantity, availableQuantity, condition ('good'|'fair'|'damaged'), images[], createdBy, timestamps.
- **Booking**: user (ref), asset (ref), quantity, startDate, endDate, status ('pending'|'approved'|'rejected'|'returned'|'overdue'), approvedBy, rejectionReason, returnedAt, notes.
- **Notification**: user, type, title, message, read, link, createdAt.
- **AuditLog**: actor (user ref), action, entityType, entityId, metadata, createdAt.

## Core features (all real data, no mocks)
1. **Auth**: email/password (bcrypt + JWT in httpOnly cookie + Authorization header), Google OAuth via Passport, seeded admin + demo user shown on login page hint card.
2. **Asset catalog (admin)**: CRUD + quantity tracking + condition flag.
3. **Browse & request (user)**: filter/search assets, request a quantity for a date range; system validates availability.
4. **Approval workflow (admin)**: pending queue, approve/reject with reason; on approve, `availableQuantity` decrements atomically.
5. **Returns**: admin marks returned → quantity restored; overdue cron-ish check on each request (lightweight scheduled function with `setInterval` in server.js).
6. **Dashboard**: real aggregates — total assets, available, active bookings, pending approvals, overdue; recent bookings table; small charts powered by real Mongo aggregations.
7. **In-app notifications**: created on approve/reject/return/overdue; bell in topbar with unread badge.
8. **Audit logs**: middleware writes log entries for create/update/approve/reject/return; admin page lists them.
9. **Specific product list seeded**: a starter catalog (laptops, monitors, projectors, cameras, mics, HDMI cables, whiteboards, chairs, etc.) with realistic quantities, seeded once on first boot if collection is empty. These are real DB rows, not dummy API responses.
10. **Theme toggle**: Tailwind `dark` class on `<html>`, persisted in localStorage; professional palette (slate/zinc neutrals + indigo primary + emerald/amber/rose status accents).
11. **Responsive**: mobile sidebar drawer, responsive tables → cards on small screens.

## Pages & routes
- Public: `/login`, `/register`, `/oauth/callback`
- User (role=user|admin): `/dashboard`, `/assets`, `/bookings`, `/notifications`, `/profile`
- Admin only: `/admin/assets`, `/admin/assets/new`, `/admin/assets/:id/edit`, `/admin/bookings`, `/admin/users`, `/admin/audit`

## API surface (REST, prefix `/api`)
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`, `GET /auth/google`, `GET /auth/google/callback`
- `GET/POST /assets`, `GET/PATCH/DELETE /assets/:id`
- `GET /bookings` (self) / `GET /bookings/all` (admin), `POST /bookings`, `PATCH /bookings/:id/approve|reject|return`
- `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`
- `GET /audit` (admin)
- `GET /dashboard/stats` (role-aware)
- `GET /users` (admin)

## .env files (created directly)
`server/.env`:
```
PORT=5000
JWT_SECRET=<generated>
JWT_EXPIRES=7d
CLIENT_URL=http://localhost:5173
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
SEED_ADMIN_EMAIL=admin@asset.local
SEED_ADMIN_PASSWORD=Admin@12345
SEED_USER_EMAIL=user@asset.local
SEED_USER_PASSWORD=User@12345
```
Login page will display these seeded credentials in a small "Demo accounts" card. Google OAuth route exists but stays disabled until you fill in client id/secret — UI shows a tooltip if not configured.

`client/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

## How you'll run it
```
cd server && npm install && npm run dev   # nodemon on :5000, auto-seeds DB on first boot
cd client && npm install && npm run dev   # vite on :5173
```

## What's intentionally out of scope (to keep quality high)
- Email sending is wired but disabled unless SMTP env vars are set (in-app notifications always work).
- QR codes, maintenance/damage tracking, Docker, design PDF, demo video — these were listed as **optional**. I'll skip them unless you say otherwise so I can ship a polished core. Tell me if you want any added.

## Open questions before I build
1. Confirm skipping the optional items above (QR, health tracking, Docker, PDF, video). Want any of them in?
2. Google OAuth — leave it stubbed (button visible, server route ready, needs your client id/secret later), or omit the button entirely until configured?
