# JobTrack — Job Application Tracking System

JobTrack is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application built to help students, fresh graduates, and job seekers centralize, track, and analyze their job applications in one clean SaaS workspace.

---

## Problem Statement

Job seekers frequently apply to dozens of companies across job boards, referrals, and career portals, making it difficult to remember application dates, job descriptions, interview timelines, and current statuses. Spreadsheets quickly become messy and lack real-time progress insights.

## Project Objectives

- Provide a secure, multi-user authentication system using JWT and bcrypt password hashing.
- Enable full CRUD management for job applications with strict per-user data isolation.
- Offer live dashboard analytics (status breakdowns, monthly application trends, and recent submissions) backed by MongoDB aggregations.
- Deliver fast search, status/job-type filtering, date sorting, and pagination in a responsive, accessible React interface.

---

## Key Features

- **Authentication & Session Persistence:** Registration, login, logout, protected/public routes, and automatic session restoration on refresh via `GET /api/auth/me`.
- **Dashboard Analytics:** Live summary cards (Total, Applied, Interviews, Offered, Rejected), Recharts status distribution donut chart, 6-month activity bar chart, and recent applications feed.
- **Job Application Management (CRUD):** Create, view details modal, edit, and delete (with confirmation modal) applications including company name, job title, location, job type, application date, status, job URL, salary range, interview date, description, and notes.
- **Search, Filter, Sort & Pagination:** Debounced search by company or job title, filters by status and job type, sorting by application date (newest/oldest), and paginated results.
- **Responsive SaaS UI:** Desktop fixed sidebar, mobile slide-over drawer, top navbar, toast notifications, loading spinners, empty states, and a profile overview page.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript, Tailwind CSS v4, React Router DOM v7, Axios, Recharts, Lucide React |
| **Backend** | Node.js, Express.js, REST APIs, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors` |
| **Database** | MongoDB Atlas, Mongoose ODM |

---

## System Architecture

```text
React + Vite Frontend (http://localhost:5173)
  │  Axios + JWT Bearer Interceptor (frontend/src/services/api.js)
  ▼
Express REST API (http://localhost:5001)
  ├─ Security Headers, CORS, JSON Body Limit (100kb)
  ├─ Routes: /api/health, /api/auth, /api/jobs, /api/dashboard
  ├─ Middleware: protect (JWT), requireDbConnection, validateObjectId, errorHandler
  ▼
MongoDB Atlas (Database: vrukart_db)
  ├─ users collection (indexed unique email, bcrypt-hashed passwords)
  └─ jobapplications collection (user ObjectId ref, compound query/aggregation indexes)
```

---

## Project Folder Structure

```text
JobTrack/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection & status helper
│   ├── controllers/
│   │   ├── authController.js       # Register, login, current user handlers
│   │   ├── dashboardController.js  # MongoDB aggregation stats
│   │   └── jobController.js        # Job CRUD, search, filter, sort, pagination
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT Bearer verification
│   │   ├── dbMiddleware.js         # 503 guard when DB is unavailable
│   │   ├── errorMiddleware.js      # 404 & centralized error mapping
│   │   └── validateObjectId.js     # MongoDB ObjectId validation
│   ├── models/
│   │   ├── User.js                 # User schema + bcrypt pre-save hook
│   │   └── JobApplication.js       # JobApplication schema + compound indexes
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── jobRoutes.js
│   ├── utils/
│   │   ├── generateToken.js        # JWT signing helper
│   │   └── validators.js           # Request payload validators
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── applications/       # Form, Table, SearchBar, FilterDropdown, DetailsModal
│   │   │   ├── common/             # Sidebar, Navbar, StatusBadge, Modal, Spinner, Guards
│   │   │   └── dashboard/          # Summary Cards, Recharts Charts, RecentApplications
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── hooks/                  # useAuth, useDebounce
│   │   ├── layouts/                # AuthLayout, MainLayout
│   │   ├── pages/                  # Landing, Register, Login, Dashboard, Applications, Add/Edit, Profile, 404
│   │   ├── services/               # api.js, authService.js, jobService.js, dashboardService.js
│   │   ├── utils/                  # constants.js, formatters.js, validators.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── CODE0_USAGE.md              # Planned Code0 AI investigation activities
│   └── TESTING.md                  # 18-scenario testing report
├── screenshots/                    # Reserved for application screenshots
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested on Node `v26.15.0`) and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

---

## MongoDB Atlas Configuration

1. Create a cluster and database user in MongoDB Atlas.
2. Under **Network Access**, allow your development IP address (or `0.0.0.0/0` for local testing).
3. Obtain your `mongodb+srv://` connection string and target the `vrukart_db` database.

---

## Environment Variable Setup

### Backend (`backend/.env`)
Copy [backend/.env.example](file:///Users/cherry/.gemini/antigravity/scratch/JobTrack/backend/.env.example) to `backend/.env` and configure:

```env
PORT=5001
MONGO_URI=mongodb+srv://<db_username>:<db_password>@<cluster-host>/vrukart_db?retryWrites=true&w=majority
MONGO_DB_NAME=vrukart_db
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_URL=http://localhost:5173
```

> **Note:** Port `5001` is used by default to avoid macOS AirPlay Receiver conflicts on port `5000`. Never commit `.env` files or real credentials.

### Frontend (`frontend/.env`)
Copy [frontend/.env.example](file:///Users/cherry/.gemini/antigravity/scratch/JobTrack/frontend/.env.example) to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5001/api
```

---

## Installation & Execution

### 1. Backend Setup
```bash
cd backend
npm install
npm run dev    # or: npm start
```
The API server starts on `http://localhost:5001` and verifies the MongoDB connection on boot.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server starts on `http://localhost:5173`.

To build the frontend for production:
```bash
cd frontend
npm run build
```

---

## API Documentation

### Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns server status and current database connection status |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register with `name`, `email`, `password` (`confirmPassword` optional); returns JWT + user |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` and `password`; returns JWT + user |
| `GET` | `/api/auth/me` | Private | Returns authenticated user's profile (requires `Bearer <token>`) |

### Job Applications
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/jobs` | Private | Create a job application owned by the authenticated user |
| `GET` | `/api/jobs` | Private | List user's applications (`search`, `status`, `jobType`, `sortBy`, `order`, `page`, `limit`) |
| `GET` | `/api/jobs/:id` | Private | Fetch a single owned application (`400` invalid ID, `403` forbidden, `404` missing) |
| `PUT` | `/api/jobs/:id` | Private | Update an owned application |
| `DELETE` | `/api/jobs/:id` | Private | Delete an owned application |

### Dashboard
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Private | Returns summary counts, status/job-type distributions, 6-month activity, and 5 recent applications |

---

## Authentication & Security Details

- **Password Security:** Passwords are hashed using `bcryptjs` (salt rounds `10`) in a Mongoose `pre('save')` hook; `password` uses `select: false` and is stripped in `toJSON`.
- **JWT Authorization:** Protected routes require `Authorization: Bearer <token>`. Tokens are signed with `JWT_SECRET` from `backend/.env` with `7d` expiration.
- **Per-User Data Isolation:** All queries and mutations on `/api/jobs` and `/api/dashboard/stats` filter by `req.user._id`, returning `403 Forbidden` if a user requests another user's application ID.
- **API Hardening:** `X-Powered-By` disabled, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `100kb` JSON body limit, regex-escaped search inputs, HTTP/HTTPS URL validation on `jobUrl`/`profileImage`, and centralized error handling.

---

## Testing & Code0 Documentation

- **Testing Report:** See [docs/TESTING.md](file:///Users/cherry/.gemini/antigravity/scratch/JobTrack/docs/TESTING.md) for all 18 test scenarios, HTTP status codes, and known limitations.
- **Code0 Usage Plan:** See [docs/CODE0_USAGE.md](file:///Users/cherry/.gemini/antigravity/scratch/JobTrack/docs/CODE0_USAGE.md) for the 5 planned Code0 exploration and debugging activities.

---

## Screenshots

Screenshots have not been captured yet. After launching the application locally at `http://localhost:5173`, save UI screenshots to `screenshots/` and link them below:

- `screenshots/landing-page.png` *(placeholder)*
- `screenshots/dashboard.png` *(placeholder)*
- `screenshots/applications-list.png` *(placeholder)*
- `screenshots/add-edit-application.png` *(placeholder)*

---

## Future Enhancements

- Profile update & password change endpoints (`PUT /api/auth/profile`)
- Email verification and password reset flow
- Export job applications to CSV
- Interview reminder notifications and calendar integration
- Resume/cover-letter attachment tracking

---

## Contribution Guidelines

1. Fork the repository and create a feature branch (`git checkout -b feature/your-feature`).
2. Keep frontend and backend concerns modular and never commit `.env` files or secrets.
3. Run `npm run build` in `frontend/` and verify API checks before opening a pull request.
