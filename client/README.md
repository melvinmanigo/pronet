# Aurora SPA — Angular + NgRx

A single-page application that browses the houses of Westeros using
[An API of Ice and Fire](https://anapioficeandfire.com), with per-user
favorites persisted by the companion Node.js backend.

## Tech stack

- **Angular 18** (standalone components, lazy-loaded routes)
- **NgRx 18** for state management (`@ngrx/store`, `@ngrx/effects`, `@ngrx/entity`, `@ngrx/store-devtools`)
- **RxJS** for async data flow
- **SCSS** with custom-properties theming, mobile-first responsive layout

## Pages

| Route               | Description                                          | Auth required |
| ------------------- | ---------------------------------------------------- | ------------- |
| `/houses`           | **List page** — paginated, debounced search bar      | no            |
| `/houses/:id`       | **Detail page** — full info, add/remove favorite     | no            |
| `/favorites`        | **Favorites page** — view & manage saved houses      | yes           |
| `/login`, `/register` | Auth pages (delegated to the Node backend)         | guests only   |

## State (NgRx)

Feature slices:

- `auth` — login / register / restore session / logout, with effects to call the backend, persist to `localStorage`, and route on success.
- `houses` — fetches all pages of houses from the Ice & Fire API into an entity adapter; selectors derive the filtered + paginated view.
- `favorites` — loads, adds, and removes favorites against the Node backend; cleared on logout.

The auth interceptor (`core/interceptors/auth.interceptor.ts`) automatically
attaches `Authorization: Bearer <token>` to backend calls.

## Folder structure

```
src/app/
├── app.component.ts           # Shell + responsive nav
├── app.config.ts              # Providers (Router, HttpClient, Store, Effects, DevTools)
├── app.routes.ts              # Lazy routes + guards
├── core/
│   ├── models/                # House, Favorite, AuthUser
│   ├── services/              # AuthService, HousesService, FavoritesService
│   ├── interceptors/          # authInterceptor
│   └── guards/                # authGuard, guestGuard
├── store/
│   ├── auth/                  # actions / reducer / selectors / effects
│   ├── houses/                # actions / reducer / selectors / effects
│   └── favorites/             # actions / reducer / selectors / effects
└── features/
    ├── auth/{login,register}-page/
    ├── houses/{houses-list,house-detail}-page/
    └── favorites/favorites-page/
```

## Prerequisites

- Node.js **18+** (tested on Node 22)
- The companion Node.js backend running on <http://localhost:3000> with
  CORS enabled (the backend already allows `http://localhost:4200`).

## Setup

```bash
cd client
npm install
```

## Run

In one terminal, start the backend (from the **repo root**):

```bash
# PowerShell
$env:JWT_SECRET="dev-secret"; npm start
# bash/zsh
JWT_SECRET=dev-secret npm start
```

In another terminal, start the Angular dev server:

```bash
cd client
npm start
# open http://localhost:4200
```

## Build

```bash
npm run build
# Output in client/dist/client/
```

Deploy `client/dist/client/browser/` to any static host
(Nginx, S3 + CloudFront, Netlify, Vercel, etc.). The Node backend is
API-only and does **not** serve the SPA bundle — keep the two deployments
independent and configure the SPA's `authApiUrl` to point at the deployed
API.

## Configuration

API URLs live in `src/environments/`:

```ts
authApiUrl: 'http://localhost:3000/api',
iceAndFireApiUrl: 'https://anapioficeandfire.com/api',
```

Change `authApiUrl` to point at your deployed backend in
`environment.prod.ts`.
