# TOURRANK

TOURRANK is a React, TypeScript, and Vite tourism application with a local Node.js authentication service.

## Run locally

Use Node.js 24 or newer, then run:

```sh
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The development server runs the Vite frontend and local authentication API together. Stop it with Ctrl+C.

## Local authentication and database

The server creates `data/tourrank.sqlite` and its tables automatically. The SQLite database is persistent and is not reset when the server restarts. Set `TOURRANK_DATABASE_PATH` to use a different local database file.

- `POST /api/auth/register` creates an account after server-side validation.
- `POST /api/auth/login` verifies credentials and issues an HTTP-only session cookie.
- `GET /api/auth/session` returns the current public user or `null`.
- `POST /api/auth/logout` invalidates the server-side session and clears the cookie.

Passwords are hashed with Node.js `scrypt`; the database never stores plaintext passwords. Session tokens are random, stored in the database only as SHA-256 hashes, and persist across server restarts. The cookie is `HttpOnly`, `SameSite=Lax`, and marked `Secure` when `NODE_ENV=production`. The app and API are bound to loopback for local development.

Usernames must be 3–32 letters, numbers, underscores, or hyphens. Passwords must be 8–128 characters and contain a letter and a number.

## Checks

```sh
npm run build
npm run test:auth
npm run test:classification
```
