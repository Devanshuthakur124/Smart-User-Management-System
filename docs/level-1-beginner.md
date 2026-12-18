# Level 1 – Beginner Documentation

## Task 1: HTML Structure and Basic Server Interaction

### Objectives Implemented
- Created semantic HTML5 **Registration** and **Login** forms rendered via **EJS**.
- Configured an **Express.js** server (`server/server.js`) with `express.urlencoded()` and `express.json()` middleware.
- Implemented server-side routes (`server/routes/ssrRoutes.js`) for rendering views and processing form submissions.
- Dynamically generated HTML pages (`result.ejs`, `users-ssr.ejs`) with shared layout partials (`partials/header.ejs`, `partials/footer.ejs`).
- Secured temporary in-memory passwords using Node.js `crypto.scryptSync` with per-user random salts (never storing plain-text passwords).

### Files Created
- `server/server.js` — Express app initialization, EJS view engine configuration, middleware, `/health` endpoint.
- `server/routes/ssrRoutes.js` — SSR routes (`/`, `/register`, `/login`, `/users-ssr`).
- `server/views/partials/header.ejs` & `footer.ejs` — Shared HTML5 shell and navigation.
- `server/views/index.ejs`, `register.ejs`, `login.ejs`, `result.ejs`, `users-ssr.ejs` — Dynamic EJS templates.

---

## Task 2: Inline Styles, Basic Interaction, and Server-Side Validation

### Objectives Implemented
- **Inline Styles**: Embedded clean CSS in `partials/header.ejs` and inline utility styles on forms, alerts, validation states (`.is-invalid`, `.is-valid`), and tables.
- **Client-Side JavaScript Validation**:
  - `register.ejs`: Real-time validation on `input` and `submit` for Full Name (2–60 chars), Email format, Password strength (8+ chars, uppercase, lowercase, number), and Confirm Password matching.
  - `login.ejs`: Real-time email and password presence checks.
  - **User Interactions**: Show/Hide password toggles on registration and login forms; live client-side search and role filtering on `users-ssr.ejs`; remove-user action (`POST /users-ssr/:id/delete`).
- **Server-Side Validation (`server/utils/validation.js`)**:
  - `validateRegistration()` and `validateLogin()` sanitize and validate all incoming payloads on the server, returning field-keyed error messages and HTTP `400` / `409` / `401` status codes.
- **Temporary Server Store (`server/services/tempUserStore.js`)**:
  - Encapsulates temporary in-memory user storage with `scrypt` password hashing, credential verification, listing, and deletion.

### Running & Testing Level 1
```powershell
cd server
npm run dev
```
Open `http://localhost:5000` in your browser to test:
1. `GET /register` — Test client-side live validation and server-side rejection of invalid/duplicate inputs.
2. `GET /login` — Test Show/Hide password toggle and credential verification.
3. `GET /users-ssr` — Filter registered users by name/email or role, and remove a user.
