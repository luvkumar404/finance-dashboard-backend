# Finance Dashboard Backend

Node.js + Express + MongoDB (Mongoose) API for users, roles, financial records, and dashboard aggregations with JWT auth and RBAC.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set:

   - `MONGODB_URI` — MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/finance_dashboard`)
   - `JWT_SECRET` — long random string used to sign tokens
   - `PORT` — optional (default `3000`)
   - `JWT_EXPIRES_IN` — optional (default `7d`)

3. **Start MongoDB** locally or point `MONGODB_URI` at your cluster.

4. **Create the first admin** (only when the database has no users):

   ```bash
   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='your-secure-password' npm run seed:admin
   ```

5. **Run the server**

   ```bash
   npm start
   ```

   For file watching (Node 18+):

   ```bash
   npm run dev
   ```

6. **Health check**

   `GET http://localhost:3000/health`

## API endpoints

All routes except `POST /auth/login` require a header:

`Authorization: Bearer <jwt>`

### Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/login` | Body: `{ "email", "password" }` → `{ token, user }` |

### Users (admin only)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/users` | List users |
| POST | `/users` | Body: `{ "name", "email", "password", "role" }` — `role` is `viewer` or `analyst` |
| PATCH | `/users/:id/role` | Body: `{ "role": "viewer" \| "analyst" \| "admin" }` |
| PATCH | `/users/:id/status` | Body: `{ "status": "active" \| "inactive" }` |

### Records

| Method | Path | Roles | Description |
|--------|------|--------|-------------|
| GET | `/records` | viewer, analyst, admin | List records. Query: `type`, `category`, `startDate`, `endDate` (ISO dates) |
| POST | `/records` | analyst, admin | Create record |
| PUT | `/records/:id` | analyst, admin | Update record |
| DELETE | `/records/:id` | admin | Delete record |

Create/update body fields: `amount` (positive number), `type` (`income` \| `expense`), `category`, `date`, optional `notes`.

### Dashboard (read-only; viewer, analyst, admin)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/dashboard/summary` | Aggregated `totalIncome`, `totalExpense`, `netBalance` |
| GET | `/dashboard/category` | Per-category `income`, `expense`, `net` |
| GET | `/dashboard/recent` | Latest records (query: `limit`, default 10, max 100) |
| GET | `/dashboard/trends` | Monthly `income`, `expense`, `net` with `year`, `month`, `period` |

Dashboard metrics use **MongoDB aggregation pipelines** (no application-side loops for totals).

## Role behavior

| Role | Users API | Records | Dashboard |
|------|-----------|---------|-----------|
| **viewer** | No access | Read only (`GET /records`) | Read all dashboard routes |
| **analyst** | No access | Read, create, update | Read all dashboard routes |
| **admin** | Full user management | Read, create, update, delete | Read all dashboard routes |

- Inactive users (`status: inactive`) cannot use the API: they receive **403** on authenticated routes and cannot log in successfully.
- Missing/invalid JWT → **401**.
- Wrong role → **403**.

## Error responses

- **400** — validation or bad request (Joi, Mongoose validation, duplicate email)
- **401** — not authenticated or bad login
- **403** — forbidden (inactive account, wrong role)
- **404** — unknown route or missing resource
- **500** — unexpected server error

## Assumptions

1. **Single-tenant dashboard** — All authenticated users see the same global set of records and dashboard totals (no per-user or per-organization data scoping).
2. **First admin** — Created via `npm run seed:admin` when the user collection is empty; further admins can be promoted with `PATCH /users/:id/role`.
3. **New users via API** — Admins create accounts with role `viewer` or `analyst` only; `admin` is assigned via role update when needed.
4. **JWT** — Payload includes `sub` (user id) and `role`; each request reloads the user from the database to enforce `active` status.
5. **Dates** — Stored as BSON dates; monthly trends use MongoDB’s `$year` / `$month` (server/UTC semantics).

## Project layout

```
src/
  models/
  controllers/
  routes/
  middleware/
  validators/
  utils/
  scripts/
  app.js
  server.js
```
