# LITE / HEAVY – Unused Airline Baggage Marketplace (MVP)

> **"Your unused baggage. Someone else's savings."**

A peer-to-peer marketplace concept connecting airline passengers who have unused baggage capacity (**LITE**) with passengers who need extra baggage capacity (**HEAVY**) on the exact same flight.

---

> [!WARNING]
> **SIMULATION NOTICE**: This application is a Minimum Viable Product (MVP) created for concept validation and marketplace experimentation only. Unused baggage allowances are **not legally transferable** between separate passengers without explicit airline approval. **Never carry, check in, or accept unidentified third-party luggage.** All financial transactions and bookings in this application are simulated.

---

## ✈️ Core Value Proposition

- **LITE Passengers (Supply)**: Monetize unused checked baggage allowance (e.g., has 15 kg allowance, uses 3 kg, lists 12 kg at ₹100/kg → earns ₹1,200).
- **HEAVY Passengers (Demand)**: Save substantially compared to high airline excess baggage fees (typically ₹300-500/kg) by matching with LITE passengers on the exact same flight.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express, TypeScript, tsx
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Email & password authentication with bcrypt hashing (12 rounds) & secure session cookies (`express-session` with `connect-pg-simple`)
- **Validation**: Zod schema validation on frontend and backend
- **Security**: Helmet, rate limiting on auth endpoints, parameter sanitization

---

## 🔑 Demo Accounts

Use these pre-seeded accounts to immediately test both sides of the marketplace:

| Role | Email | Password | Details |
|------|-------|----------|---------|
| **Admin** | `admin@liteheavy.com` | `admin1234` | Full access to users, listings, bookings, policies & platform stats |
| **LITE** | `arjun@demo.com` | `demo1234` | Has active listings on IndiGo 6E-345 & Akasa Air QP-1403 |
| **LITE** | `priya@demo.com` | `demo1234` | Active listing on IndiGo 6E-345 & Air India AI-660 |
| **LITE** | `rohit@demo.com` | `demo1234` | Active listing on Air India AI-657 (Mumbai → Bangalore) |
| **HEAVY** | `deepa@demo.com` | `demo1234` | Pending booking request on IndiGo 6E-345 |
| **HEAVY** | `sanjay@demo.com` | `demo1234` | Accepted booking on Air India AI-657 |
| **HEAVY** | `meera@demo.com` | `demo1234` | Completed transaction history |

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL database instance running locally or via cloud (Neon, Supabase, Railway, etc.)

### 1. Environment Setup

Copy or verify `.env` in the root directory:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/liteheavy
SESSION_SECRET=your_super_secret_session_key_2024
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 2. Install Dependencies

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 3. Push Database Schema & Seed Data

```bash
cd server
npm run db:push
npm run db:seed
```

### 4. Run the Application

Run server and client concurrently or in separate terminals:

```bash
# Terminal 1: Backend API (port 5000)
cd server
npm run dev

# Terminal 2: Frontend Vite App (port 5173)
cd client
npm run dev
```

Visit **http://localhost:5173** in your browser.

---

## 🗺️ Application Architecture & Pages

1. **Landing Page** (`/`): Value proposition, LITE vs. HEAVY explanation, quick role CTAs, demo statistics, and aviation safety disclaimer.
2. **Registration** (`/register`): Role-aware sign-up (LITE or HEAVY) with validation.
3. **Login** (`/login`): Quick 1-click credentials fill for demo accounts (Admin, LITE, HEAVY).
4. **LITE Dashboard** (`/lite/dashboard`): Active listings overview, pending requests alert, simulated earnings counter, and quick listing creation CTA.
5. **Create Listing** (`/lite/create-listing`): Automatic available capacity calculation (`allowance - planned usage`), per-kg pricing, potential earnings preview, flight details.
6. **My Listings** (`/lite/listings`): Listing management (pause/activate, soft delete, review bookings per listing).
7. **LITE Requests** (`/lite/bookings`): Incoming booking requests from HEAVY passengers with Accept / Reject workflows and capacity deduction.
8. **HEAVY Dashboard** (`/heavy/dashboard`): Active searches, active bookings, previous transactions summary.
9. **Flight Search** (`/heavy/search`): Exact flight matching engine (`Airline` + `Flight Number` + `Origin` + `Destination` + `Departure Date`), capacity and budget filters.
10. **Listing Details** (`/listings/:id`): Full flight details, baggage capacity breakdown, LITE passenger profile, and Send Request modal.
11. **HEAVY Bookings** (`/heavy/bookings`): Active simulated bookings, cancel requests, transaction breakdown.
12. **Booking Details** (`/bookings/:id`): Transaction receipts, notes between buyer and seller, and state progression (`Pending` → `Accepted` → `Completed`).
13. **In-App Notifications** (`/notifications`): Real-time notification feed with read/unread tracking and badge count in navbar.
14. **User Profile** (`/profile`): Role switching (`LITE` ↔ `HEAVY`), mock phone verification, profile editing, and transaction stats.
15. **Admin Panel** (`/admin`): Metrics overview, user suspension/activation, listing moderation, booking inspection, and airline policy compliance status.
16. **Safety & Terms** (`/safety`): Full legal disclosures, DGCA/aviation guidelines, and privacy statement.

---

## 🛡️ Airline Policy & Compliance Engine

A dedicated `airline_policies` table maintains verified statuses for airlines:
- `UNKNOWN`: Default state requiring official verification
- `SAME_PNR_ONLY`: Permitted only for group tickets on the same PNR
- `SEPARATE_PNR_ALLOWED`: Explicitly permitted across separate tickets
- `NOT_ALLOWED`: Strictly prohibited by airline terms of carriage

---

## 🔒 Security Measures

- **No PNR/Passport Storage**: The application intentionally avoids collecting sensitive aviation IDs, government identifiers, or payment details.
- **Password Protection**: Passwords salted and hashed with `bcryptjs` (cost factor 12).
- **Session Security**: HttpOnly, SameSite cookies with PostgreSQL backing store.
- **Role Isolation**: Middleware guards (`requireAuth`, `requireAdmin`, role checks) prevent unauthorized listing updates and cross-user data manipulation.
- **Race Condition Prevention**: Capacity decrement and overbooking prevention verified server-side.
