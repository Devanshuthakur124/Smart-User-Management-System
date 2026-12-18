# SUMS API Documentation

Base URL: `http://localhost:5000`

## 1. Level 1 SSR Endpoints (EJS)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Render SSR Home page with user count |
| `GET` | `/register` | Render HTML registration form |
| `POST` | `/register` | Validate and store user in temporary Level 1 store |
| `GET` | `/login` | Render HTML login form |
| `POST` | `/login` | Verify credentials and render result view |
| `GET` | `/users-ssr` | Render dynamic HTML table of registered users |
| `POST` | `/users-ssr/:id/delete` | Remove user from temporary store |

## 2. Authentication API (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public (Rate Limited) | Register user, hash password with bcrypt, return JWT |
| `POST` | `/api/auth/login` | Public (Rate Limited) | Authenticate user and return JWT |
| `POST` | `/api/auth/logout` | Bearer JWT | Log sign-out activity |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user |
| `POST` | `/api/auth/forgot-password` | Public (Rate Limited) | Generate 15-minute password reset token |
| `POST` | `/api/auth/reset-password` | Public | Reset password using valid token |
| `GET` | `/api/auth/github` | Public | Redirect to GitHub OAuth 2.0 consent screen |
| `GET` | `/api/auth/github/callback` | Public | Handle GitHub OAuth callback and issue JWT |

## 3. Users API (`/api/users` — Admin Only)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | Admin JWT | List/search/filter users (`?search=&role=&status=`) |
| `GET` | `/api/users/:id` | Admin JWT | Get single user profile |
| `POST` | `/api/users` | Admin JWT | Create a new user |
| `PUT` | `/api/users/:id` | Admin JWT | Update user details/role/status |
| `DELETE` | `/api/users/:id` | Admin JWT | Delete user account |

## 4. Profile API (`/api/profile`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/profile` | Bearer JWT | Get own profile |
| `PUT` | `/api/profile` | Bearer JWT | Update name, email, phone, location, bio, avatar |
| `PUT` | `/api/profile/password` | Bearer JWT | Change password (verifies current password) |

## 5. Admin, Integrations & Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin JWT | User counts, 7-day analytics, recent users (Redis-cached) |
| `PUT` | `/api/admin/users/:id/status` | Admin JWT | Activate or deactivate a user |
| `GET` | `/api/admin/activities` | Bearer JWT | Activity logs (all for Admin, own for User) |
| `GET` | `/api/admin/jobs` | Admin JWT | Background job queue history |
| `GET` | `/api/integrations/github/:username` | Bearer JWT | Fetch public GitHub profile (Redis-cached) |
| `GET` | `/health` | Public | Health check with `X-Request-Id` & `X-Response-Time` |
