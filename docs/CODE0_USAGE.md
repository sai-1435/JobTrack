# Code0 AI Development Usage Documentation — JobTrack

This document outlines five planned activities for exploring, understanding, and debugging the **JobTrack** codebase inside Visual Studio Code using the **Frigga Code0** extension.

> **Note:** Actual Code0 responses, independent verification notes, and final outcomes are intentionally left as placeholders to be completed after running each activity in Visual Studio Code.

---

## Activity 1: Understanding Project Architecture

- **Activity Description:** Use Code0 to inspect the overall JobTrack repository structure, frontend–backend separation, and how environment configuration, routes, and database connections fit together.
- **Planned Prompt / Task for Code0:**
  > *"Analyze the JobTrack workspace structure across `frontend/` and `backend/`. Explain the overall architecture, how requests flow from React components to Express routes and MongoDB Atlas, and how environment variables are separated."*
- **Expected Assistance:** A high-level architectural breakdown identifying `frontend/` (React, Vite, Context, Services, Pages) and `backend/` (Express server, routes, middleware, controllers, Mongoose models, config).
- **Actual Code0 Response:**
  `[Pending — To be completed after running Code0 in VS Code]`
- **Independent Verification:**
  `[Pending — Verify against server.js, App.jsx, and folder layout]`
- **Final Outcome:**
  `[Pending]`

---

## Activity 2: Understanding React Components and Their Relationships

- **Activity Description:** Trace how authentication state, route guards, layouts, reusable UI components, and dashboard/application pages interact on the frontend.
- **Planned Prompt / Task for Code0:**
  > *"Trace the component hierarchy starting from `frontend/src/main.jsx` and `frontend/src/App.jsx`. How do `AuthContext`, `ProtectedRoute`, `MainLayout`, `DashboardPage`, and `ApplicationsPage` share state and communicate with `services/api.js`?"*
- **Expected Assistance:** Clear explanation of provider wrapping (`BrowserRouter`, `AuthProvider`, `ToastProvider`), route protection (`ProtectedRoute` / `PublicRoute`), debounced search in `ApplicationsPage`, and reusable components (`ApplicationForm`, `ConfirmationModal`, `StatusBadge`).
- **Actual Code0 Response:**
  `[Pending — To be completed after running Code0 in VS Code]`
- **Independent Verification:**
  `[Pending — Cross-check with AuthContext.jsx, App.jsx, and ApplicationsPage.jsx]`
- **Final Outcome:**
  `[Pending]`

---

## Activity 3: Investigating Express API Request Flow

- **Activity Description:** Inspect the complete middleware and controller pipeline for authenticated API endpoints, including error handling and per-user authorization.
- **Planned Prompt / Task for Code0:**
  > *"Walk step by step through what happens when a client sends `PUT /api/jobs/:id` or `GET /api/dashboard/stats`, covering CORS, JSON parsing, `protect` middleware, `requireDbConnection`, `validateObjectId`, controller logic, and `errorHandler`."*
- **Expected Assistance:** Step-by-step lifecycle trace showing middleware execution order, ownership validation (`findOwnedJob`), aggregation queries, and centralized error responses.
- **Actual Code0 Response:**
  `[Pending — To be completed after running Code0 in VS Code]`
- **Independent Verification:**
  `[Pending — Verify middleware order in server.js, jobRoutes.js, and errorMiddleware.js]`
- **Final Outcome:**
  `[Pending]`

---

## Activity 4: Understanding MongoDB Models and Database Operations

- **Activity Description:** Examine Mongoose schema design, validation rules, password hashing hooks, compound indexes, and MongoDB aggregation pipelines.
- **Planned Prompt / Task for Code0:**
  > *"Review `backend/models/User.js`, `backend/models/JobApplication.js`, and `backend/controllers/dashboardController.js`. Explain how bcrypt password hashing works on save, why `select: false` and `toJSON` are used, and how the indexes optimize user queries and dashboard aggregations."*
- **Expected Assistance:** Detailed explanation of schema constraints, bcrypt pre-save hook behavior, user reference integrity (`ObjectId` ref), compound indexes, and `$match`/`$group` aggregations.
- **Actual Code0 Response:**
  `[Pending — To be completed after running Code0 in VS Code]`
- **Independent Verification:**
  `[Pending — Verify against User.js, JobApplication.js, and dashboardController.js]`
- **Final Outcome:**
  `[Pending]`

---

## Activity 5: Debugging and Investigating Application Errors

- **Activity Description:** Use Code0 to diagnose common failure scenarios such as `401` token expiration, `403` cross-user access, `503` database unavailability, and Axios network errors.
- **Planned Prompt / Task for Code0:**
  > *"Explain how JobTrack handles and surfaces errors when: (1) an expired or invalid JWT is sent, (2) MongoDB Atlas is unreachable (`readyState !== 1`), or (3) the backend server is offline when the React frontend makes an API request."*
- **Expected Assistance:** Exact trace through `authMiddleware.js`, `dbMiddleware.js`, `errorMiddleware.js`, and `frontend/src/services/api.js` response interceptors.
- **Actual Code0 Response:**
  `[Pending — To be completed after running Code0 in VS Code]`
- **Independent Verification:**
  `[Pending — Cross-check with docs/TESTING.md scenarios TC-14, TC-17, and TC-18]`
- **Final Outcome:**
  `[Pending]`
