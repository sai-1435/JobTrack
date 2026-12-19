# JobTrack — Job Application Tracking System

JobTrack is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application for centralizing, managing, and analyzing job applications in a single authenticated workspace.

- **GitHub Repository:** [https://github.com/sai-1435/JobTrack](https://github.com/sai-1435/JobTrack)
- **Live Frontend (Vercel):** [https://jobtrac-smoky.vercel.app](https://jobtrac-smoky.vercel.app)
- **Live Backend (Render):** [https://jobtrack-sa2c.onrender.com](https://jobtrack-sa2c.onrender.com)
- **Backend Health Endpoint:** [https://jobtrack-sa2c.onrender.com/api/health](https://jobtrack-sa2c.onrender.com/api/health)

---

## 1. Project Overview

- **What JobTrack does:** Provides a multi-user SaaS-style workspace to log job applications, track pipeline stages (`Applied`, `Interview`, `Offered`, `Rejected`), schedule interview dates, store job posting URLs and prep notes, and monitor search progress via live dashboard charts.
- **Problem it solves:** Job seekers applying across multiple job boards, referrals, and career portals often rely on ad-hoc spreadsheets and scattered email threads, making it easy to lose application dates, job descriptions, or status history and difficult to measure progress over time.
- **Intended users:** Students, fresh graduates, and active job seekers managing concurrent applications across internships, full-time, part-time, remote, and contract roles.
- **Key value:** Combines strict per-user data isolation, dual client/server validation, fast search/filtering/sorting/pagination, and real-time MongoDB aggregation analytics in one responsive React interface.

---

## 2. Implemented Features

Only features verified directly in the current codebase are listed below:

- **User Registration & Login:** Public registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with client-side and server-side validation, `bcryptjs` password hashing, duplicate email protection (`409 Conflict`), and `accountStatus === 'active'` enforcement.
- **JWT Authentication & Protected Routes:**
  - Frontend route guards (`ProtectedRoute` and `PublicRoute`) manage redirects between public auth screens and authenticated workspace routes (`/dashboard`, `/applications`, `/applications/new`, `/applications/:id/edit`, `/profile`).
  - Backend `protect` middleware validates `Authorization: Bearer <token>`, verifies database readiness, and attaches the authenticated `User` (excluding `password`) to `req.user`.
- **Job Application Management (CRUD):** Create, view in a keyboard-accessible details modal (`ApplicationDetailsModal`), edit, and delete (with `ConfirmationModal`) job applications containing `companyName`, `jobTitle`, `location`, `jobType`, `applicationDate`, `status`, `jobUrl`, `salaryRange`, `interviewDate`, `description`, and `notes`.
- **Dashboard & Application Statistics:** Live summary cards (`Total`, `Applied`, `Interviews`, `Offered`, `Rejected`) that link directly to filtered views, a Recharts status distribution donut chart, a 6-month monthly application activity bar chart, and a feed of the 5 most recent applications backed by MongoDB aggregations (`GET /api/dashboard/stats`).
- **Search, Filtering, Sorting & Pagination:**
  - Debounced (`300ms`) search by `companyName` or `jobTitle` with server-side regex escaping.
  - Filtering by `status` and `jobType`.
  - Sorting by `applicationDate` (`Newest First` / `Oldest First` in UI; backend also permits `createdAt` and `companyName` via `sortBy`).
  - URL search parameter synchronization (`useSearchParams`) and server-backed pagination (`limit=8` in the UI, capped at `100` on the backend).
- **Profile Overview (Read-Only):** Displays the authenticated user's name, email, avatar/initial, `accountStatus`, `createdAt` ("Member Since"), total/interview application counts, and logout button. *Profile editing and password changes are not yet implemented.*
- **Form Validation & Error Handling:** Field-level validation on both client and server (`frontend/src/utils/validators.js` and `backend/utils/validators.js`), strict calendar/ISO date validation, toast notifications (`ToastContext`), and centralized Express error mapping (`400`, `401`, `403`, `404`, `409`, `500`, and `503`).
- **Session Persistence & Authentication Error Handling:**
  - JWTs are stored in `localStorage` (`jobtrack_token`) and restored on app load via `GET /api/auth/me`.
  - The Axios response interceptor ([frontend/src/services/api.js](frontend/src/services/api.js)) acts as the single source of truth for `401` cleanup—clearing the stored token and triggering `unauthorizedHandler` only on `401` responses from non-login/register endpoints—while generating user-friendly error messages for network failures.
  - In [frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx), `getCurrentUser` defers `401` token cleanup to `api.js` and preserves the stored JWT and existing user state across transient non-`401` errors (network failures, timeouts, `403`, `500`, `503`).

---

## 3. Technology Stack

Versions reflect the declarations in [frontend/package.json](frontend/package.json) and [backend/package.json](backend/package.json) (with resolved lockfile versions noted):

| Layer | Technology | Declared Version (`package.json`) | Lockfile Version | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend UI** | React (`react`, `react-dom`) | `^18.3.1` | `18.3.1` | Component-based SPA UI |
| **Routing** | `react-router-dom` | `^7.1.1` | `7.18.8` | Client-side routing & route guards |
| **Build Tool** | Vite (`vite`, `@vitejs/plugin-react`) | `^6.0.7` / `^4.3.4` | `6.4.6` / `4.7.0` | Dev server & production bundling |
| **Styling** | Tailwind CSS (`tailwindcss`, `@tailwindcss/vite`) | `^4.0.0` | `4.3.5` | Utility-first responsive styling |
| **HTTP Client** | Axios (`axios`) | `^1.7.9` | `1.22.0` | REST API calls & JWT/error interceptors |
| **Charts & Icons** | `recharts`, `lucide-react` | `^2.15.0`, `^0.469.0` | `2.15.4`, `0.469.0` | Dashboard charts & UI icons |
| **Backend Runtime** | Node.js & Express (`express`) | `^4.21.2` | `4.22.3` | ESM REST API server |
| **Database & ODM** | MongoDB Atlas & Mongoose (`mongoose`) | `^8.9.5` | `8.24.15` | Document persistence & aggregations |
| **Auth & Security** | `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv` | `^9.0.2`, `^2.4.3`, `^2.8.5`, `^16.4.7` | `9.0.3`, `2.4.3`, `2.8.6`, `16.6.1` | JWT signing/verification, password hashing, CORS, env config |

---

## 4. Architecture

### System Overview

```mermaid
flowchart LR
  User["Browser Client (React 18 + Vite SPA)"]
  ApiClient["Axios Client (services/api.js + Bearer JWT)"]
  Express["Express REST API (backend/server.js)"]
  Middleware["Middleware (CORS, protect JWT, requireDbConnection, validateObjectId, errorHandler)"]
  Controllers["Controllers (auth, jobs, dashboard)"]
  Mongo["MongoDB Atlas (vrukart_db: users, jobapplications)"]

  User --> ApiClient
  ApiClient -->|"HTTPS JSON + Authorization: Bearer"| Express
  Express --> Middleware
  Middleware --> Controllers
  Controllers -->|"Mongoose ODM & Aggregations"| Mongo
```

### Frontend Architecture
- **Entry & Providers:** [frontend/src/main.jsx](frontend/src/main.jsx) wraps `<App />` in `BrowserRouter`, `AuthProvider`, and `ToastProvider`.
- **Routing & Layouts:** [frontend/src/App.jsx](frontend/src/App.jsx) separates public routes (`LandingPage`, `LoginPage`, `RegisterPage` via `PublicRoute`) from authenticated routes (`DashboardPage`, `ApplicationsPage`, `AddApplicationPage`, `EditApplicationPage`, `ProfilePage` via `ProtectedRoute` and `MainLayout`).
- **Component Organization:**
  - `components/common/`: `Sidebar` (desktop fixed sidebar + mobile drawer), `Navbar`, `FormInput`, `StatusBadge`, `ConfirmationModal`, `LoadingSpinner`, `EmptyState`, `ErrorMessage`, `ProtectedRoute`, `PublicRoute`.
  - `components/dashboard/`: `DashboardCards`, `StatusDistributionChart`, `MonthlyActivityChart`, `RecentApplications`.
  - `components/applications/`: `SearchBar`, `FilterDropdown`, `ApplicationTable` (desktop table + mobile cards), `ApplicationDetailsModal`, `ApplicationForm`.
- **API Communication:** [frontend/src/services/api.js](frontend/src/services/api.js) configures an Axios client with `VITE_API_URL` (defaulting to `http://localhost:5001/api`), a `10000ms` timeout, a request interceptor that injects `Authorization: Bearer <token>`, and a response interceptor for `401` handling and friendly error messages. Feature-specific modules (`authService.js`, `jobService.js`, `dashboardService.js`) sit on top of `api.js`.

### Backend Architecture
- **Server & Hardening ([backend/server.js](backend/server.js)):** Disables `X-Powered-By`, sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`, enforces a comma-separated `CLIENT_URL` CORS allowlist, caps JSON bodies at `100kb`, exposes `GET /api/health`, mounts `/api/auth`, `/api/jobs`, and `/api/dashboard`, and ends with `notFound` and `errorHandler`.
- **Middleware Pipeline:**
  - `protect` ([backend/middleware/authMiddleware.js](backend/middleware/authMiddleware.js)): Verifies the Bearer JWT, validates `decoded.id` as a MongoDB `ObjectId`, checks `mongoose.connection.readyState === 1` (`503` if disconnected), fetches the user (`-password`), and requires `accountStatus === 'active'`.
  - `requireDbConnection` ([backend/middleware/dbMiddleware.js](backend/middleware/dbMiddleware.js)): Returns `503` if MongoDB is disconnected.
  - `validateObjectId` ([backend/middleware/validateObjectId.js](backend/middleware/validateObjectId.js)): Returns `400` if `:id` is not a valid `ObjectId`.
  - `errorHandler` ([backend/middleware/errorMiddleware.js](backend/middleware/errorMiddleware.js)): Normalizes malformed JSON, Mongoose `ValidationError`, `CastError`, duplicate key (`11000` -> `409`), JWT errors (`401`), and `500` responses (hiding error internals when `NODE_ENV === 'production'`).
- **Models & Storage:**
  - `User` ([backend/models/User.js](backend/models/User.js)): Stores `name`, unique lowercase `email`, `password` (`select: false`, hashed on save with `bcryptjs` salt rounds `10`), optional `profileImage` URL, and `accountStatus` (`active`, `inactive`, `suspended`). Strips `password` and `__v` in `toJSON`.
  - `JobApplication` ([backend/models/JobApplication.js](backend/models/JobApplication.js)): References `User` via `user` (`ObjectId`) and stores application metadata with compound indexes `{ user: 1, applicationDate: -1 }`, `{ user: 1, status: 1 }`, `{ user: 1, jobType: 1 }`, and `{ user: 1, companyName: 1, jobTitle: 1 }`.
- **Ownership Validation:** `getJobs` and `getDashboardStats` filter all queries/aggregations by `req.user._id`. Single-item endpoints (`GET/PUT/DELETE /api/jobs/:id`) call `findOwnedJob` in [backend/controllers/jobController.js](backend/controllers/jobController.js), returning `404` if missing and `403 Forbidden` if `job.user` does not match `req.user._id`.

### API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server status and MongoDB connection state (`status`, `dbName`) |
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`, optional `confirmPassword`) and return JWT + user |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`) and return JWT + user |
| `GET` | `/api/auth/me` | Private | Return currently authenticated user profile |
| `POST` | `/api/jobs` | Private | Create a job application owned by `req.user._id` |
| `GET` | `/api/jobs` | Private | List owned applications (`search`, `status`, `jobType`, `sortBy`, `order`, `page`, `limit`) |
| `GET` | `/api/jobs/:id` | Private | Retrieve a single owned application |
| `PUT` | `/api/jobs/:id` | Private | Update an owned application |
| `DELETE` | `/api/jobs/:id` | Private | Delete an owned application |
| `GET` | `/api/dashboard/stats` | Private | Return summary counts, status/job-type distributions, 6-month activity, and 5 recent applications |

---

## 5. Live Deployment

| Component | Platform | URL |
| :--- | :--- | :--- |
| **Frontend (React + Vite)** | Vercel | [https://jobtrac-smoky.vercel.app](https://jobtrac-smoky.vercel.app) |
| **Backend (Express REST API)** | Render | [https://jobtrack-sa2c.onrender.com](https://jobtrack-sa2c.onrender.com) |
| **Health Check** | Render | [https://jobtrack-sa2c.onrender.com/api/health](https://jobtrack-sa2c.onrender.com/api/health) |
| **Database** | MongoDB Atlas | Hosted cluster (`vrukart_db`, connection via `MONGO_URI`) |

- The frontend on Vercel communicates with the Render API via `VITE_API_URL`.
- The Render backend connects to MongoDB Atlas (`vrukart_db`) and restricts browser CORS origins using `CLIENT_URL`.
- All `.env` files are excluded via [.gitignore](.gitignore); no database credentials, JWT secrets, or live environment values are committed to the repository.

---

## 6. Local Installation and Setup

### Prerequisites
- **Node.js** (v18+ with built-in `node:test`; verified on `v26.15.0`) and **npm**
- A **MongoDB Atlas** cluster (or compatible MongoDB instance) with network access enabled for your machine

### 1. Clone the Repository
```bash
git clone https://github.com/sai-1435/JobTrack.git
cd JobTrack
```

### 2. Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Configure Environment Variables

#### Backend (`backend/.env`)
Copy [backend/.env.example](backend/.env.example) to `backend/.env` and replace placeholder values with your own credentials:
```env
PORT=5001
MONGO_URI=mongodb+srv://<db_username>:<db_password>@<cluster-host>/vrukart_db?retryWrites=true&w=majority
MONGO_DB_NAME=vrukart_db
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_URL=http://localhost:5173
```
- `PORT`: Backend HTTP port (defaults to `5001` in `server.js` to avoid macOS AirPlay conflicts on `5000`).
- `MONGO_URI` & `MONGO_DB_NAME`: MongoDB Atlas connection string and target database name (`vrukart_db` default in [backend/config/db.js](backend/config/db.js)).
- `JWT_SECRET`: Secret key used to sign and verify JWTs. [backend/utils/generateToken.js](backend/utils/generateToken.js) explicitly rejects missing or placeholder values (`replace_with_a_strong_random_secret`).
- `JWT_EXPIRES_IN` *(optional)*: Token lifetime supported by `generateToken.js` (defaults to `7d` if unset).
- `CLIENT_URL`: Comma-separated list of allowed CORS origins (defaults to `http://localhost:5173`).

#### Frontend (`frontend/.env`)
Copy [frontend/.env.example](frontend/.env.example) to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5001/api
```

### 4. Start the Application Locally

Start the backend (from `backend/`):
```bash
cd backend
npm run dev    # node --watch server.js (or: npm start)
```

Start the frontend (in a separate terminal, from `frontend/`):
```bash
cd frontend
npm run dev    # vite on http://localhost:5173
```

### 5. Run Tests & Build for Production

Run unit tests (from repository root):
```bash
node --test backend/utils/dateValidation.test.js frontend/src/utils/formatters.test.js
```

Run the backend API integration smoke test (requires backend running at `http://localhost:5001` and valid Atlas credentials in `backend/.env`):
```bash
node --test backend/sample.test.js
```

Build and preview the frontend for production (from `frontend/`):
```bash
cd frontend
npm run build
npm run preview
```

---

## 7. Testing and Verification

JobTrack uses Node's built-in `node:test` runner alongside manual verification and documented integration scenarios. Full automated test coverage is **not** claimed—key distinctions are below:

### Automated Unit Tests (Checked In & Verified)
Executed with `node --test backend/utils/dateValidation.test.js frontend/src/utils/formatters.test.js` (**9/9 passing**):
- [backend/utils/dateValidation.test.js](backend/utils/dateValidation.test.js) (3 tests): Verifies `validateJobApplicationInput` rejects impossible calendar dates and malformed timestamps, confirms agreement with frontend `validateJobForm`, and verifies `JobApplication` defaults omitted `applicationDate` to UTC midnight.
- [frontend/src/utils/formatters.test.js](frontend/src/utils/formatters.test.js) (6 tests): Verifies `toDateInputValue`, `formatDate`, `getTodayDateInputValue`, and `validateJobForm` across `YYYY-MM-DD`, UTC `Z`, timezone offsets, and invalid inputs.

### Automated Backend Integration Smoke Test (Checked In)
- [backend/sample.test.js](backend/sample.test.js) (1 test): Sends live HTTP requests to `POST /api/auth/register`, `POST /api/jobs`, and `GET /api/jobs/:id` against `http://localhost:5001` and cleans up created records via Mongoose.
- *Execution prerequisite:* Requires the local backend server running and valid MongoDB Atlas credentials in `backend/.env`. (Without valid local Atlas credentials, `POST /api/auth/register` returns `500`.)

### Production Build & Live Health Verification
- **Frontend Production Build:** `npm run build` in `frontend/` compiled `2,104` modules via `vite build` with exit code `0`.
- **Live Backend Health Check:** `GET https://jobtrack-sa2c.onrender.com/api/health` verified returning HTTP `200` with `{"success":true,"message":"JobTrack API server is running","database":{"status":"connected","dbName":"vrukart_db"}}`.

### Documented Scenario Report & Manual Testing
- **18-Scenario Integration Report:** [docs/TESTING.md](docs/TESTING.md) documents `18 / 18` passing scenarios (`TC-01` through `TC-18`) covering auth, CRUD, search/filter/sort/pagination, dashboard aggregations, `401`/`403`/`400`/`503` error paths, security headers, and Vite dev routes, executed on December 17, 2026 via an external `test_all_18_scenarios.mjs` script (not stored in the repository).
- **Manual UI Verification:** Application screens were walked through manually in the browser on `http://localhost:5173` (captured in [screenshots/](screenshots/)). Automated browser DOM/E2E tests (e.g., Playwright or Cypress) are not currently part of the repository.

---

## 8. CodeZero and AI-Assisted Development Experience

CodeZero (**Frigga Code0**) was used during development for two targeted activities, documented in detail in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md). Exact verbatim CodeZero IDE prompt/response transcripts are not stored in the repository and are explicitly noted as unavailable rather than fabricated.

### Activity 1: Authentication Session Preservation Investigation and Implementation
- **Problem:** In `AuthContext.getCurrentUser()`, catching any error during `/api/auth/me` session hydration previously cleared `jobtrack_token`, logging users out on transient network errors, timeouts, or `500`/`503` outages.
- **CodeZero Assistance vs. Implementation:** CodeZero was used to investigate the interaction between [frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx) and [frontend/src/services/api.js](frontend/src/services/api.js) (verbatim response transcript unavailable). The resulting code change was authored and committed by the developer (`sai-1435`) in commit `6a7836f` on `fix/p2-preserve-auth-session` and merged via PR #1 (`2fc7998`).
- **Independent Verification & Result:**
  - Verified in [frontend/src/services/api.js](frontend/src/services/api.js) that the response interceptor is the single source of truth for HTTP `401` cleanup (excluding `/auth/login` and `/auth/register`) and leaves tokens intact on non-`401` or network errors.
  - Verified in [frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx) that `getCurrentUser()` does not re-clear tokens on `401` and preserves `jobtrack_token` and existing user state across transient non-`401` errors (`403`, `500`, `503`, timeouts, network failures).
  - Verified `npm run build` in `frontend/` passes cleanly (`2,104` modules) after PR #1. Automated unit/E2E tests mocking `AuthContext.getCurrentUser()` transient failure paths are not yet present in the repository.

### Activity 2: Security and API Reliability Audit
- **Problem / Scope:** Auditing the Express middleware pipeline, validation rules, MongoDB readiness handling, and Axios error handling against unauthorized access, malformed inputs, and backend/database failure modes.
- **CodeZero Assistance vs. Implementation:** CodeZero was used to conduct a security and API reliability audit of the backend and API client layers (verbatim audit transcript unavailable; CodeZero is credited strictly with audit/recommendations, not direct code authoring).
- **Independent Verification & Result:**
  - **Verified implemented controls:** `bcryptjs` (salt rounds `10`), `password` `select: false` + `toJSON` stripping, placeholder `JWT_SECRET` rejection, `accountStatus === 'active'` checks, disabled `X-Powered-By`, security headers (`nosniff`, `DENY`, `Referrer-Policy`), `CLIENT_URL` CORS allowlist, `100kb` JSON body limit, `validateObjectId`, `escapeRegex`, strict date/URL validation, `findOwnedJob` (`403`/`404`) ownership isolation, `requireDbConnection` (`503` guard), and centralized `errorMiddleware.js`.
  - **Available test evidence:** `9/9` unit tests pass (`dateValidation.test.js`, `formatters.test.js`); [docs/TESTING.md](docs/TESTING.md) records `18/18` passing API/service scenarios (including `TC-14`–`TC-18` and `GET /api/health` security headers, run Dec 17, 2026 via an external script); and live `GET https://jobtrack-sa2c.onrender.com/api/health` returns `200` with `vrukart_db` connected.
  - **Pending recommendations (not yet implemented):** Rate limiting on `/api/auth/login` and `/api/auth/register`, `helmet` middleware, and refresh-token / token revocation support.

---

## 9. Development Decisions and Improvements

Key engineering decisions observed in the implementation and commit history:

- **Date and Timezone Consistency *(Implemented — commit `8881e6c`)*:**
  - `JobApplication` defaults omitted `applicationDate` values to UTC midnight (`getDefaultUtcDate`) instead of local/clock timestamps.
  - Both [backend/utils/validators.js](backend/utils/validators.js) and [frontend/src/utils/validators.js](frontend/src/utils/validators.js) validate calendar components (`isValidCalendarParts`) and strict regex patterns so impossible dates like `2026-02-31` or `2025-02-29` are rejected instead of silently rolling over.
  - [frontend/src/utils/formatters.js](frontend/src/utils/formatters.js) formats date-only and UTC-midnight values in UTC (`{ utc: true }`) across `ApplicationForm`, `ApplicationTable`, `ApplicationDetailsModal`, and `RecentApplications` to prevent off-by-one-day shifts across client timezones.
- **Authentication Session Preservation *(Implemented — commit `6a7836f` / PR #1)*:**
  - [frontend/src/services/api.js](frontend/src/services/api.js) ignores `/auth/login` and `/auth/register` `401` responses when triggering `unauthorizedHandler` and serves as the single cleanup path for `401` responses on protected endpoints.
  - [frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx) avoids re-clearing `jobtrack_token` on `401` and preserves the stored JWT and existing user state on transient non-`401` errors (network failures, timeouts, `403`, `500`, `503`).
  - *Pending UI improvement:* On a fresh page load where `user` is not yet hydrated in memory (`isAuthenticated` is `false` until `/api/auth/me` succeeds), surfacing an explicit retryable offline/unavailable screen instead of redirecting to `/login` remains a future improvement.
- **Input Validation *(Implemented)*:**
  - Dual client/server validation enforces field lengths, required fields, `APPLICATION_STATUSES` and `JOB_TYPES` enums, HTTP/HTTPS URL schemes (`jobUrl`, `profileImage`), and `ObjectId` parameter format (`validateObjectId`).
- **API Error Handling *(Implemented)*:**
  - `requireDbConnection` returns `503` when Mongoose is disconnected while keeping `GET /api/health` operational for diagnostics.
  - `errorMiddleware.js` translates malformed JSON, Mongoose `ValidationError`, `CastError`, duplicate keys (`409`), and JWT errors (`401`) into uniform `{ success: false, message }` payloads and suppresses internal `500` details in production.
- **Security Hardening *(Implemented & Pending Recommendations)*:**
  - *Implemented:* `bcryptjs` hashing (`salt` rounds `10`), `password` `select: false` + `toJSON` stripping, placeholder-secret rejection in `generateToken.js`, `CLIENT_URL` CORS allowlist, `X-Powered-By` disabled, `nosniff`/`DENY`/`Referrer-Policy` headers, `100kb` JSON limit, `escapeRegex` for search queries, and `findOwnedJob` ownership checks.
  - *Pending Recommendations:* Rate limiting on `/api/auth/login` and `/api/auth/register`, `helmet` middleware, and token refresh/revocation support.

---

## 10. Screenshots

Captured from the running local workspace (`http://localhost:5173`):

### Dashboard Overview
![JobTrack Dashboard](screenshots/dashboard.jpg)

### Job Applications Management
![JobTrack Applications](screenshots/applications.jpg)

### Add Job Application Form
![JobTrack Add Application](screenshots/add-application.jpg)

### User Profile & Account
![JobTrack Profile](screenshots/profile.jpg)

---

## 11. Project Structure

```text
JobTrack/
├── backend/
│   ├── config/
│   │   └── db.js                        # MongoDB Atlas connection & status helper
│   ├── controllers/
│   │   ├── authController.js            # Register, login, getMe handlers
│   │   ├── dashboardController.js       # MongoDB aggregation stats
│   │   └── jobController.js             # Job CRUD, search, filter, sort, pagination, ownership
│   ├── middleware/
│   │   ├── authMiddleware.js            # JWT Bearer verification & active user check
│   │   ├── dbMiddleware.js              # 503 guard when DB is disconnected
│   │   ├── errorMiddleware.js           # 404 & centralized error responses
│   │   └── validateObjectId.js          # ObjectId validation for :id routes
│   ├── models/
│   │   ├── JobApplication.js            # JobApplication schema & compound indexes
│   │   └── User.js                      # User schema & bcrypt pre-save hook
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── jobRoutes.js
│   ├── utils/
│   │   ├── dateValidation.test.js       # Date validation & schema unit tests (node:test)
│   │   ├── generateToken.js             # JWT signing & secret validation
│   │   └── validators.js                # Auth & job payload validators
│   ├── .env.example
│   ├── package.json
│   ├── sample.test.js                   # Backend integration smoke test (node:test)
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── applications/            # ApplicationDetailsModal, ApplicationForm, ApplicationTable, FilterDropdown, SearchBar
│   │   │   ├── common/                  # ConfirmationModal, EmptyState, ErrorMessage, FormInput, LoadingSpinner, Navbar, ProtectedRoute, PublicRoute, Sidebar, StatusBadge
│   │   │   └── dashboard/               # DashboardCards, MonthlyActivityChart, RecentApplications, StatusDistributionChart
│   │   ├── context/                     # AuthContext, ToastContext
│   │   ├── hooks/                       # useAuth, useDebounce
│   │   ├── layouts/                     # AuthLayout, MainLayout
│   │   ├── pages/                       # Landing, Login, Register, Dashboard, Applications, AddApplication, EditApplication, Profile, NotFound
│   │   ├── services/                    # api.js, authService.js, dashboardService.js, jobService.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── formatters.js
│   │   │   ├── formatters.test.js       # Date formatter & validator unit tests (node:test)
│   │   │   └── validators.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── CODE0_USAGE.md                   # CodeZero (Code0) AI-assisted activities log
│   └── TESTING.md                       # 18-scenario testing report
├── screenshots/
│   ├── add-application.jpg
│   ├── applications.jpg
│   ├── dashboard.jpg
│   └── profile.jpg
├── .gitignore
└── README.md
```

---

## 12. Future Improvements (Not Yet Implemented)

- **Offline / Transient Startup Retry UI:** Surface a retryable connection-error state when initial `/api/auth/me` hydration fails due to a network or `503` error while a `jobtrack_token` is present in `localStorage`.
- **Profile Editing & Password Management:** Add `PUT /api/auth/profile` and password change/reset flows.
- **Email Verification & Account Recovery:** Add email verification tokens and forgot-password recovery.
- **Auth Rate Limiting & Security Middleware:** Add `express-rate-limit` on `/api/auth/*` and `helmet` headers.
- **Application Data Export & Reminders:** Add CSV/JSON export for tracked applications, interview reminder notifications, and resume/cover-letter attachment tracking.
- **Expanded Automated Testing:** Add isolated API integration tests (using an in-memory or dedicated test database) and browser E2E tests (e.g., Playwright).
