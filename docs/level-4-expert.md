# Level 4 – Expert Documentation

## Task 7: Advanced API Usage and External API Integration

### Objectives Implemented
- **OAuth 2.0 Flow (`server/controllers/authController.js`, `server/services/externalApiService.js`)**:
  - `GET /api/auth/github` redirects to GitHub's OAuth authorization endpoint using `GITHUB_CLIENT_ID` and `GITHUB_CALLBACK_URL`.
  - `GET /api/auth/github/callback` exchanges the authorization `code` using `GITHUB_CLIENT_SECRET`, fetches the user's GitHub profile/email, upserts the user in MongoDB, logs an `Activity` entry, signs a JWT, and redirects to `${CLIENT_URL}/oauth-callback?token=...`.
- **External API Integration (`server/routes/integrationRoutes.js`)**:
  - `GET /api/integrations/github/:username` (protected by JWT) fetches public GitHub developer metadata with a 5-second `AbortSignal.timeout` and optional `GITHUB_TOKEN` from `.env`, with mapped `400`/`404`/`502` error responses.
- **API Rate Limiting (`server/middleware/rateLimiter.js`)**:
  - `apiLimiter`: 100 requests per 15-minute window across `/api/*` with `RateLimit-*` standard headers.
  - `authLimiter`: 15 requests per 15-minute window on `/api/auth/login`, `/register`, and `/forgot-password`.
- **Frontend Integration**:
  - Added "Continue with GitHub (OAuth)" on `LoginPage.jsx`, `OAuthCallbackPage.jsx` (`/oauth-callback`), and a live GitHub Developer Lookup widget on `ProfilePage.jsx`.

---

## Task 8: Advanced Server-Side Functionality
*(Upcoming final task)*

## Task 8: Advanced Server-Side Functionality

### Objectives Implemented
- **Express Request Tracking & Logging (`server/middleware/requestLogger.js`, `morgan`)**:
  - `requestTracker` attaches a UUID `X-Request-Id` and measures `X-Response-Time` in milliseconds on every response.
  - `morgan` logs HTTP requests (`dev` in development, `combined` in production).
- **Redis Server-Side Caching (`server/config/redis.js`, `server/services/cacheService.js`)**:
  - Connects to `REDIS_URL` with automatic reconnect limits and graceful fallback when Redis is offline.
  - Caches `GET /api/admin/stats` (`admin:stats`, 60s TTL) and `GET /api/integrations/github/:username` (`github:user:<username>`, 300s TTL).
- **Background Job Queue (`server/services/jobQueue.js`)**:
  - Asynchronous non-blocking job processor (`WELCOME_USER`, `INVALIDATE_STATS_CACHE`) with up to 3 retry attempts and `GET /api/admin/jobs` inspection endpoint.
- **Performance Optimizations**:
  - Mongoose `.lean()` on analytics date queries, Redis cache-aside pattern, and offloaded post-mutation cache invalidation.
