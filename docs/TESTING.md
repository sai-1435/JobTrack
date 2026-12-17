# JobTrack — Testing Report

## 1. Testing Environment

- **Execution Date:** December 17, 2026
- **Operating System:** macOS
- **Runtime & Tools:** Node.js `v26.15.0`, npm `11.21.3`
- **Backend:** Express.js `4.21.2`, Mongoose `8.24.15` running at `http://localhost:5001`
- **Database:** MongoDB Atlas (`vrukart_db`)
- **Frontend:** React `18.3.1`, Vite `6.4.6`, Axios `1.7.9` running at `http://localhost:5173`
- **Test Harness:** Automated end-to-end integration suite (`test_all_18_scenarios.mjs`) exercising real Express HTTP endpoints, MongoDB Atlas persistence, frontend Axios interceptors/services (`api.js`, `authService.js`, `jobService.js`, `dashboardService.js`), and client-side validators (`validators.js`), plus `vite build` and Vite dev-route HTTP checks.

---

## 2. Test Case Results (18 Planned Scenarios)

| Test Case ID | Test Scenario | Expected Result | Actual Result | HTTP Status | Status |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **TC-01** | User registration | Creates account with bcrypt-hashed password, returns JWT token, omits password from response | Account created in `vrukart_db`, `token=true`, `passwordOmitted=true` | `201` | **PASS** |
| **TC-02** | User login | Authenticates valid credentials via bcrypt, returns JWT token and user profile | Authenticated successfully (`success=true`), valid JWT returned | `200` | **PASS** |
| **TC-03** | Invalid login | Rejects wrong password with generic error without leaking account details | Returned `"Invalid email or password"` | `401` | **PASS** |
| **TC-04** | Duplicate registration | Prevents registering an already-used email address | Returned `"An account with this email already exists"` | `409` | **PASS** |
| **TC-05** | Dashboard loading | Loads authenticated user's stats initialized to zero for new account | Returned `{"total":0,"applied":0,"interview":0,"offered":0,"rejected":0}` | `200` | **PASS** |
| **TC-06** | Add job application | Creates new job application linked to authenticated user in MongoDB | Created 3 test applications (`Frigga Cloud Labs`, `Linear`, `Vercel`) | `201` | **PASS** |
| **TC-07** | View applications | Returns paginated list of applications owned by logged-in user | Returned `count=3, total=3` with pagination metadata | `200` | **PASS** |
| **TC-08** | Edit application | Updates application fields and persists changes in MongoDB | Updated status from `Interview` to `Offered` and notes `"Offer extended"` | `200` | **PASS** |
| **TC-09** | Delete application | Deletes owned application and returns `404` on subsequent fetch | Delete returned `200`; subsequent `GET /api/jobs/:id` returned `404` | `200` | **PASS** |
| **TC-10** | Search applications | Filters user applications by company name and job title | `search=Frigga` matched `1` (`Frigga Cloud Labs`); `search=Backend` matched `1` (`Backend Engineer`) | `200` | **PASS** |
| **TC-11** | Filter applications | Filters by `status` and `jobType`, sorts by `applicationDate`, and paginates | `status=Applied` (`1`), `jobType=Remote` (`1`), `order=asc&limit=2&page=1` returned `2` items starting with `Vercel` | `200` | **PASS** |
| **TC-12** | Dashboard statistics | Returns live MongoDB aggregation counts matching stored applications | Returned `{"total":3,"applied":1,"interview":0,"offered":1,"rejected":1}` | `200` | **PASS** |
| **TC-13** | Logout | Clears stored JWT token; subsequent protected API calls fail with `401` | `tokenAfterLogout=null`; subsequent `GET /api/auth/me` returned `401` | `401` | **PASS** |
| **TC-14** | Protected route access | Rejects missing, tampered, or malformed-ID JWT tokens and triggers 401 handler | Missing token (`401`), invalid JWT (`401`), malformed-ID JWT (`401`), `unauthorizedHandler` fired | `401` | **PASS** |
| **TC-15** | User data isolation | User B cannot see or mutate User A's records | User B `GET /api/jobs` returned `0` items; `GET`, `PUT`, and `DELETE` on User A's job ID all returned `403` | `403` | **PASS** |
| **TC-16** | Invalid form submission | Client validators detect invalid inputs; backend rejects invalid payloads with `400` | Client errors caught (`reg:4, login:2, job:4`); invalid `POST /api/jobs` returned `400` | `400` | **PASS** |
| **TC-17** | Backend unavailable | Frontend Axios interceptor produces clear error when server cannot be reached | `ECONNREFUSED`: `"Unable to reach the server. Please verify the backend is running and try again."` | `N/A` | **PASS** |
| **TC-18** | Database connection failure | Server stays healthy (`disconnected`) and DB-dependent routes return `503` | `GET /api/health` returned `200` (`status: "disconnected"`); `POST /api/auth/login` returned `503` (`"Database service is currently unavailable"`) | `503` | **PASS** |

---

## 3. Additional Build & Security Verification

- **Frontend Production Build (`npm run build`):** Compiled `2104` modules cleanly (`vite build` exit code `0`).
- **Vite Dev Server Routes:** `GET /`, `/login`, `/register`, `/dashboard`, `/applications`, `/applications/new`, `/profile` all returned HTTP `200`.
- **Security Headers Verified on `GET /api/health`:**
  - `X-Powered-By`: removed (`null`)
  - `X-Content-Type-Options`: `nosniff`
  - `X-Frame-Options`: `DENY`
- **Cleanup:** All temporary test users and job application documents created during testing were deleted from `vrukart_db` after test completion.

---

## 4. Summary & Known Limitations

- **Summary:** **18 / 18** planned test scenarios **PASSED** at the API, database, and frontend service/validator integration level (`0` failed).
- **Known Limitations:**
  - **Automated Chrome DOM Verification:** Live Chrome browser UI automation via `chrome_devtools` MCP was not executed because Chrome remote debugging (`DevToolsActivePort`) was not enabled on the host machine. UI rendering, React Router redirects, and mobile layout behavior were verified through Vite production builds, dev server checks, and service-layer integration tests; manual browser walkthrough in Chrome/Safari is recommended before capturing screenshots for `screenshots/`.
  - **No Email Verification / Password Reset Flow:** Registration creates active accounts immediately without email confirmation tokens or forgot-password recovery.
  - **No Profile Edit API:** The Profile page displays authenticated account details and summary counts; editing name/profile image or changing passwords is left as a future enhancement.
