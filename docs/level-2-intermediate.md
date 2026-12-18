# Level 2 – Intermediate Documentation

## Task 3: Advanced CSS Styling and Responsive Design

### Objectives Implemented
- **Modern SaaS Design System (`client/src/assets/styles.css`)**:
  - CSS custom properties for **Light** and **Dark** themes (`[data-theme="dark"]`).
  - Smooth CSS transitions (`--transition`), subtle card hover elevation (`.card-hover`), and page entrance animation (`@keyframes fadeIn`).
  - Responsive layout breakpoints:
    - **Desktop (`> 1024px`)**: Fixed `252px` sidebar, 4-column stats grid, 2-column analytics/recent split.
    - **Tablet (`<= 1024px`)**: 2-column stats grid, stacked analytics/recent panels.
    - **Mobile (`<= 860px` / `<= 560px`)**: Off-canvas slide-over sidebar drawer with backdrop, compact topbar, 1-column stats grid, horizontally scrollable tables.
- **Theme Management (`client/src/context/ThemeContext.jsx`)**:
  - Persists user theme preference in `localStorage` (`sums_theme`) and updates `document.documentElement[data-theme]`.
- **SaaS Layout & Reusable Components**:
  - `client/src/layouts/DashboardLayout.jsx` — Sidebar (`Dashboard`, `Users`, `My Profile`, `Settings`, `Activity Logs`, `Logout`) and Top Navigation (search bar, theme toggle, notifications button, user profile pill).
  - `client/src/components/Icons.jsx` — Lightweight inline SVG icon set.
  - `client/src/components/StatCard.jsx` & `AnalyticsChart.jsx` — Metric cards and CSS-animated bar chart.
  - `client/src/pages/DashboardPage.jsx` — Dashboard overview with stats cards, analytics chart, recent registrations, and user activity table.

### Running & Testing Task 3
```powershell
cd client
npm run dev
```
Open `http://localhost:5173` and test:
1. Light/Dark theme toggle in the top navigation bar.
2. Responsive sidebar drawer behavior at mobile/tablet viewport widths.

---

## Task 4: Complex Form Validation and Dynamic DOM Manipulation
*(Upcoming next step)*

## Task 4: Complex Form Validation and Dynamic DOM Manipulation

### Objectives Implemented
- **Complex Validation Rules (`client/src/utils/validators.js`)**:
  - `evaluatePasswordStrength(password)` evaluates 5 criteria (8+ chars, uppercase, lowercase, number, special character) and computes a `0–4` score and label (`Too weak`, `Weak`, `Fair`, `Good`, `Strong`).
  - `validateRegisterForm`, `validateLoginForm`, `validateProfileForm`, and `validatePasswordChangeForm` provide real-time, per-field validation.
- **Password Strength Indicator (`client/src/components/PasswordStrengthMeter.jsx`)**:
  - Live 4-segment visual meter and dynamic requirement checklist that updates on every keystroke.
- **Dynamic DOM & Interactive Components**:
  - `client/src/components/Modal.jsx` — Accessible modal dialog with `Escape` key and backdrop close.
  - `client/src/context/ToastContext.jsx` — Auto-dismissing toast notification stack.
  - `client/src/pages/ProfilePage.jsx` — Live profile completion progress bar (`0–100%`), avatar preview upload, and tabbed Personal Info / Change Password forms.
  - `client/src/pages/UsersPage.jsx` — Live search, role & status filters, Add/Edit User modal, Activate/Deactivate toggle, and Delete action.
- **Client-Side Routing (`React Router`)**:
  - Configured `BrowserRouter`, `Routes`, `Route`, `NavLink`, and `Outlet` in `client/src/App.jsx` and `client/src/layouts/DashboardLayout.jsx` across `/dashboard`, `/users`, `/profile`, `/settings`, `/activity`, `/login`, `/register`, and `/forgot-password`.
