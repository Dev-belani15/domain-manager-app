# DomainPortal — Multi-Tenant Domain Management

[![Build and checks](https://github.com/Dev-belani15/domain-manager-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Dev-belani15/domain-manager-app/actions/workflows/ci.yml)

**A client submission portal and administrator workspace for domain portfolios.**


> Deployment security: set `JWT_SECRET` to a unique, high-entropy value (at least 32 characters). Configure `ADMIN_EMAILS` explicitly. Never commit `.env` or use sample secrets in production. Without a configured JWT secret, local development sessions expire on restart; production requires a configured secret.

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FC8E?logo=supabase&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black)
![Multi-Tenant](https://img.shields.io/badge/Multi--Tenant-SaaS-blue)

DomainPortal combines a Vite frontend, Express API, Supabase PostgreSQL storage and Firebase/Google sign-in flows. It is designed to separate client records and provide an administrator view of domain submissions.

---

## Features

- **Client portal** — submit, review, filter and manage domain entries.
- **Administrative dashboard** — inspect submissions and manage domain status across tenants.
- **Search and reporting** — sort domains by asking price, review portfolio totals and export tabular records.
- **Authentication and authorization** — account sign-in, role-based endpoints and tenant-scoped queries.
- **Multi-tenant data model** — associate domain submissions with their owning client IDs.

## Architecture & data isolation

### How Do Multiple Clients Only See Their Specific Data?

1. **Unique Client Identity (Tenancy Partitioning)**:
   - Each client registers through Firebase Authentication or Portal Sign-Up and receives a unique cryptographic user ID (`uid`) and Client Reference (e.g. `Client #105` or custom company name).
2. **Database Row Ownership**:
   - In Supabase (PostgreSQL), the `domains` table includes a `user_id` foreign key referencing `users(id)`, alongside `client_ref` and `user_email`.
3. **Partitioned Scoped Queries**:
   - Whenever Client A queries the portal (`GET /api/domains`), the backend server executes:
     ```sql
     SELECT * FROM domains WHERE user_id = :authenticated_client_id ORDER BY date_added DESC;
     ```
   - Tenant filters are intended to limit the response to the authenticated client. Verify end-to-end authorization and isolation before production deployment.
   - Client metrics (Total Domains, Total Asking Value, Available, Pending, Sold) are computed solely from the client's own isolated dataset.
4. **Administrator Multi-Tenant Oversight**:
   - Only accounts with `role = 'admin'` (or designated in `ADMIN_EMAILS`) can access the Admin Dashboard (`/api/admin/*`).
   - Administrators see the cross-tenant master table with client attribution badges, client-specific filter dropdowns, edit capabilities, and CSV export.

---

## Supabase database setup

DomainPortal includes Supabase PostgreSQL integration and a schema for Row-Level Security (RLS). Review the deployed policies and server-side access checks before connecting real client data.

### Setup Supabase:

1. Create a project at [supabase.com](https://supabase.com).
2. Open your Supabase project dashboard &rarr; click **SQL Editor** &rarr; **New Query**.
3. Copy and paste the contents of [`supabase-schema.sql`](./supabase-schema.sql) and click **Run**.
4. In Supabase **Project Settings** &rarr; **API**, copy your **Project URL** and **Service Role Key** (or Anon Key).
5. Add them to your `.env` file:
   ```env
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...your-service-role-key
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...your-anon-key
   ```
6. *Resilience Note:* If Supabase credentials are not yet entered, DomainPortal automatically operates on its fast local SQLite engine so you can test immediately offline!

---

## Firebase authentication setup

Supports Email/Password Sign Up, Sign In, and Google OAuth popup.

### Setup Firebase:

1. In the [Firebase Console](https://console.firebase.google.com), create or open your Firebase project.
2. Under **Authentication** &rarr; **Sign-in method**, enable:
   - **Email/Password**
   - **Google**
3. Under **Project Settings** &rarr; **General** &rarr; **Your apps**, create a Web App (`</>`) and copy the config values.
4. Add them to your `.env` file:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSy...your-firebase-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
   VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
   ```

---

## Getting started

1. **Install dependencies**:
   ```bash
   npm ci
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in your keys:
   ```bash
   cp .env.example .env
   ```

3. **Create Master Administrator Account (First Time Setup)**:
   ```bash
   npm run create-admin
   ```

4. **Run Security & Multi-Tenancy Automated Tests**:
   ```bash
   npm test
   ```
   Runs the repository's security and sign-up test scripts. Passing these tests does not replace a full authentication and authorization review.

5. **Start Application**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`


## Tech stack

- **Frontend:** Vite, JavaScript, HTML, CSS
- **Backend:** Node.js, Express, bcrypt, JWT
- **Data and identity:** Supabase PostgreSQL, Firebase Authentication, Google OAuth
- **Exports:** XLSX

## Security & deployment

Use unique deployment secrets and configure administrator emails explicitly. Keep service-role keys server-side; only expose public client configuration. Use synthetic records for development. Complete an authentication and authorization security review before public deployment with actual customer data.

## Author

Built by [Dev Belani](https://github.com/Dev-belani15).

## License

MIT — see [LICENSE](LICENSE).

## Project guidelines

[Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md)
