# Node.js API + Angular SPA

It split cleanly into two independent apps:

```
.
├── server.js, src/, tests/   # Node.js / Express REST API (this folder)
└── client/                   # Angular 18 + NgRx SPA  → see client/README.md
```

The backend is **API-only**. It serves JSON over HTTP and does **not** render
any HTML, CSS, or JavaScript. The entire user interface lives in the Angular
project under `client/`.

## Prerequisites

- Node.js **18+** (tested on Node 22)

## Setup

```bash
npm install
cp .env.example .env   # optional; edit JWT_SECRET to taste
```

## Run the API

```bash
npm start
# API listening on http://localhost:3000
```

For development with auto-reload:

```bash
npm run dev
```

There is no UI on `:3000` — opening `http://localhost:3000` in a browser will
return `404 { "error": { "code": "NOT_FOUND" } }`. Hit the API directly (e.g.
`GET http://localhost:3000/api/health`) or run the Angular SPA below.

## Run the Angular SPA

```bash
cd client
npm install
npm start         # → http://localhost:4200
```

The SPA expects the API to be running on `:3000` and is allowed through CORS
by default (see `CORS_ORIGINS` below). See [`client/README.md`](client/README.md)
for the full SPA documentation.

### Environment variables

| Variable           | Default                                       | Description                                                  |
| ------------------ | --------------------------------------------- | ------------------------------------------------------------ |
| `PORT`             | `3000`                                        | HTTP port                                                    |
| `JWT_SECRET`       | `dev-only-secret-change-me`                   | **Required in production**                                   |
| `JWT_EXPIRES_IN`   | `2h`                                          | JWT lifetime (any `ms`-compatible value)                     |
| `CORS_ORIGINS`     | `http://localhost:4200,http://127.0.0.1:4200` | Comma-separated allowed origins (use `*` to allow any)       |
| `ALLOW_TEST_RESET` | _(unset)_                                     | When `true`, exposes `POST /api/test/reset` for integration tests |

## Run the tests

### Backend unit + integration tests (TDD)

```bash
npm test
```

Coverage report:

```bash
npm run test:coverage
```

> End-to-end UI tests now live with the SPA in `client/` — they are not run
> from this package. See `client/README.md` for SPA testing instructions.

## API

| Method | Path                 | Auth | Body                            | Response                        |
| ------ | -------------------- | ---- | ------------------------------- | ------------------------------- |
| POST   | `/api/auth/register` | no   | `{ name, email, password }`     | `201 { user, token }`           |
| POST   | `/api/auth/login`    | no   | `{ email, password }`           | `200 { user, token }`           |
| GET    | `/api/auth/me`       | yes  | _(none)_                        | `200 { user }`                  |
| GET    | `/api/favorites`     | yes  | _(none)_                        | `200 { favorites: Favorite[] }` |
| POST   | `/api/favorites`     | yes  | `{ id, name, url }`             | `201 { favorite }`              |
| DELETE | `/api/favorites/:id` | yes  | _(none)_                        | `204`                           |
| GET    | `/api/health`        | no   | _(none)_                        | `200 { status: "ok" }`          |

Any non-API path returns `404 { "error": { "code": "NOT_FOUND" } }`.

Errors come back as:

```json
{ "error": { "code": "INVALID_CREDENTIALS", "message": "Incorrect email or password." } }
```

Codes you'll see: `INVALID_EMAIL`, `WEAK_PASSWORD`, `INVALID_NAME`,
`EMAIL_TAKEN`, `INVALID_CREDENTIALS`, `INVALID_TOKEN`, `UNAUTHENTICATED`,
`INVALID_FAVORITE`, `FAVORITE_EXISTS`, `FAVORITE_NOT_FOUND`, `NOT_FOUND`.

## TDD notes

Every backend file under `src/` was preceded by a failing test in `tests/`:

1. `userStore.test.js` → `src/store/userStore.js`
2. `authService.test.js` → `src/services/authService.js`
3. `auth.routes.test.js` → `src/app.js`, `src/routes/auth.js`, `src/middleware/authMiddleware.js`
4. `favorites.routes.test.js` → `src/store/favoritesStore.js`, `src/routes/favorites.js`, `src/middleware/corsMiddleware.js`

Each round followed the standard **RED → GREEN** rhythm — write the test,
watch it fail, implement the minimum to make it green, repeat.
