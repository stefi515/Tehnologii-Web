# Stage 12: AI log

## Tools
- Claude

## Conversations
(add the share link of the Claude conversation here)

## Key requests

### 1. Packaging the whole app with Docker Compose
- **Asked:** Help with Stage 12 on my existing PhotoGear project, following the stage guide.
- **Got:** The retry loop in `backend/src/server.js`, a `Dockerfile` and `.dockerignore` for the backend (production dependencies only, runs as the `node` user), a multi-stage `Dockerfile` for the frontend (Node builds, nginx serves), `frontend/nginx.conf` with `try_files`, and the three services in `docker-compose.yml`.
- **Changed or rejected:** Kept my own names instead of the guide's `taskflow`: database `photogear`, containers `photogear-db`, `photogear-backend`, `photogear-frontend`. The detail page to test after a refresh is `/produse/:id` (and `/shop/:id`), not `/tasks/:id`.

### 2. The old .env would stop compose
- **Asked:** Whether my `.env` from Stage 10 still works.
- **Got:** No: it had only the database values, and `${JWT_SECRET:?...}` makes compose refuse to start without a secret. `.env.example` now also has `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_PORT` and `BACKEND_PORT`, with test values that start the app as they are, because the automatic check copies it to `.env`.
- **Changed or rejected:** My local `.env` keeps the same database passwords (so the existing volume still works) and gets a generated 96-character `JWT_SECRET`. `.env` stays out of Git.

### 3. Database port no longer published
- **Asked:** Why port 3306 disappeared from the `db` service.
- **Got:** The database is used only from the compose network, and a published 3306 can clash with a MariaDB already running on the evaluator's computer.
- **Changed or rejected:** Left the `ports` lines commented in `docker-compose.yml`, to uncomment when I run the backend with `npm run dev` or connect with a SQL client.

## What I learned / what did not work
The React code runs in the browser, not in the container, so `VITE_API_URL` must be `http://localhost:3001`, the address seen from my computer; `http://backend:3001` only means something inside the compose network. Vite writes that value into the JavaScript files at build time, so it is a build argument (`ARG`), not a runtime variable. The multi-stage build keeps Node and the dev tools out of the final image, which contains only nginx and the built files. nginx does not know about React Router, so without `try_files` a refresh on `/produse/1` gives nginx's own 404. `depends_on` with `service_healthy` waits for the database healthcheck, and the retry loop in the server covers the extra seconds MariaDB needs on the first start.
