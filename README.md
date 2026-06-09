# AssetHub — Asset Booking & Inventory Management

## Project Overview

AssetHub is a comprehensive full-stack MERN application designed for efficient asset booking and inventory management. It provides organizations with a robust platform to track assets, manage booking workflows, handle approvals and returns, send notifications, and maintain audit logs. The system features role-based access control, real-time inventory tracking, and intuitive dashboards with live data visualization.

## Technology Stack

- **Frontend**: React 18 (JavaScript) + Vite + Tailwind CSS + React Router + React Query + Recharts
- **Backend**: Node.js + Express + Mongoose + JWT + Passport (Google OAuth)
- **Database**: MongoDB Atlas

## Feature List

- Email/password authentication + Google OAuth
- Role-based access (admin / user)
- Asset catalog with categories, SKU, quantity & condition tracking
- Booking workflow: request → approve/reject → return
- Real-time inventory adjustment on approval/return
- Overdue detection (auto-runs every 10 minutes)
- In-app notifications (approvals, rejections, deadlines, overdue)
- Audit logs for all critical actions
- Real dashboards with live charts (no mock data)
- Fully responsive with light & dark themes
- Seeded demo accounts and starter asset catalog

## Project Structure

```
client/   # React frontend (port 5173)
server/   # Express API   (port 5000)
```

## Setup

### 1. Server

```bash
cd server
npm install
npm run dev
```

The server reads `server/.env` (Mongo URI is already filled in). On first boot it seeds:

- Admin: `admin@asset.local` / `Admin@12345`
- User: `user@asset.local` / `User@12345`
- 18 starter assets across categories (Laptops, Monitors, Cameras, etc.)

### 2. Client

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Optional: Google OAuth

Fill `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `server/.env`. The login page will automatically enable the "Continue with Google" button.

Redirect URI to register with Google: `http://localhost:5000/api/auth/google/callback`

## API Overview

```
POST  /api/auth/register | login        -> JWT
GET   /api/auth/me                      -> current user
GET   /api/auth/google                  -> start OAuth
GET   /api/assets | /:id                -> list & detail
POST  /api/assets                       -> admin create
PATCH /api/assets/:id  DELETE /api/assets/:id  -> admin update/delete
GET   /api/bookings                     -> my bookings
GET   /api/bookings/all                 -> admin: all (filter ?status=)
POST  /api/bookings                     -> create
PATCH /api/bookings/:id/approve|reject|return|cancel
GET   /api/notifications                -> list + unread count
GET   /api/audit                        -> admin audit log
GET   /api/dashboard/stats              -> role-aware stats
```

## Notes

- All data is real — there are no mocked requests, responses, or analytics. Everything is computed from MongoDB.
- Inventory consistency is enforced server-side (quantity reserved on approve, restored on return).
- The MongoDB connection string in `server/.env` is the one provided. Rotate the DB user password before going to production.
