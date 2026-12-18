# Smart User Management System (SUMS)

A production-ready full-stack **Smart User Management System** built progressively across all **8 Cognifyz Technologies Full Stack Development Internship** tasks (Beginner to Expert).

## Architecture

- **`client/`**: React 18 (Vite), React Router v7, Axios, custom responsive SaaS CSS design system with Light/Dark theme support.
- **`server/`**: Node.js, Express.js, EJS SSR (Level 1), MongoDB + Mongoose, `bcryptjs` + JWT RBAC, GitHub OAuth & REST integration, `express-rate-limit`, `morgan`, Redis caching, and background job queue.
- **`docs/`**:
  - [Level 1 – Beginner](docs/level-1-beginner.md) (Tasks 1 & 2)
  - [Level 2 – Intermediate](docs/level-2-intermediate.md) (Tasks 3 & 4)
  - [Level 3 – Advanced](docs/level-3-advanced.md) (Tasks 5 & 6)
  - [Level 4 – Expert](docs/level-4-expert.md) (Tasks 7 & 8)
  - [API Documentation](docs/api-documentation.md)

## Setup & Installation

1. **Configure environment variables** at the project root:
   ```powershell
   copy .env.example .env
   ```
   Fill in `MONGODB_URI`, `JWT_SECRET`, and optional `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` / `REDIS_URL`.

2. **Install & run the backend (`server/`)**:
   ```powershell
   cd server
   npm install
   npm run dev
   ```
   - EJS SSR (Level 1): `http://localhost:5000/`
   - REST API: `http://localhost:5000/api/...`

3. **Install & run the frontend (`client/`)**:
   ```powershell
   cd client
   npm install
   npm run dev
   ```
   - React SaaS App: `http://localhost:5173`

## Production Deployment

1. Build the React frontend:
   ```powershell
   cd client
   npm run build
   ```
   Deploy `client/dist/` to Vercel, Netlify, or Cloudflare Pages, or serve it behind a reverse proxy (Nginx) alongside the Express API.
2. Deploy `server/` to Render, Railway, or a Node.js VPS with `NODE_ENV=production`, a MongoDB Atlas `MONGODB_URI`, a strong `JWT_SECRET`, and managed Redis (`REDIS_URL`).
3. Set `CLIENT_URL` in `.env` to your deployed frontend origin so CORS and OAuth redirects target production.
