# Level 3 – Advanced Documentation

## Task 5: API Integration and Front-End Interaction

### Objectives Implemented
- **RESTful API Endpoints (`server/routes/`, `server/controllers/`)**:
  - `GET /api/users`, `GET /api/users/:id`, `POST /api/users`, `PUT /api/users/:id`, `DELETE /api/users/:id`
  - `GET /api/profile`, `PUT /api/profile`
  - `GET /api/admin/stats`, `PUT /api/admin/users/:id/status`, `GET /api/admin/activities`
- **CORS & Error Handling**:
  - Configured `cors` in `server/server.js` for `CLIENT_URL` (`http://localhost:5173`).
  - Added centralized `server/middleware/errorHandler.js` for safe JSON error responses.
- **Axios Frontend Integration (`client/src/services/`)**:
  - `api.js`: Configured Axios instance with `/api` base URL, JWT request interceptor, and normalized error interceptor.
  - `userService.js`: Typed service methods wired into `App.jsx` so `DashboardPage`, `UsersPage`, `ProfilePage`, and `ActivityLogsPage` read and mutate live backend state.

---

## Task 6: Database Integration and User Authentication
*(Upcoming next step)*

## Task 6: Database Integration and User Authentication

### Objectives Implemented
- **MongoDB & Mongoose (`server/config/db.js`, `server/models/`)**:
  - `User` model: Indexed `email` (unique), `role` (`user` | `admin`), `status` (`active` | `inactive`), `timestamps`, `bcryptjs` pre-save password hashing (`saltRounds = 12`), `comparePassword()`, and `toSafeJSON()` (strips `password`, `resetPasswordToken`, `resetPasswordExpires`).
  - `Activity` model: Indexed `userId`, `activityType` (`auth` | `profile` | `admin`), `action`, `description`, `status`, and `timestamp`.
- **JWT Authentication & RBAC (`server/utils/token.js`, `server/middleware/authMiddleware.js`, `server/controllers/authController.js`)**:
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`.
  - `protect` middleware validates Bearer JWT and checks account active status.
  - `authorizeRoles('admin')` enforces Admin-only access on `/api/users/*`, `GET /api/admin/stats`, and `PUT /api/admin/users/:id/status`.
- **Protected Frontend Routes (`client/src/context/AuthContext.jsx`, `client/src/App.jsx`)**:
  - Persists JWT in `localStorage`, hydrates `/api/auth/me` on load, guards authenticated routes (`ProtectedShell`) and admin-only routes (`AdminOnlyRoute`), and adapts the Dashboard for Admin vs. User roles.
