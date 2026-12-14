# Stage 9: AI log

## Tools
- Claude

## Conversations
(add the share link of the Claude conversation here)

## Key requests

### 1. Replacing json-server with an Express backend
- **Asked:** To adapt the Stage 9 guide (TaskFlow) to PhotoGear Store and replace json-server with my own server.
- **Got:** A `backend/` folder with `app.js` (Express, CORS, JSON body, 404 and error handlers) separated from `server.js` (only starts the server on port 3001), and the five REST routes for `/produse` in `routes/produse.js`: GET list, GET by id, POST, PATCH and DELETE, with the codes 200, 201, 204, 400 and 404.
- **Changed or rejected:** The resource keeps the name `produse` and the fields from `db.json` (`titlu`, `inStoc`, `conditie`), so `tw.json`, the routes in React and the `data-testid` attributes did not change. The sample products from `db.json` were moved into the server's memory.

### 2. Validation on the server
- **Asked:** What the server must check, since the React form already validates.
- **Got:** `validation.js` with a whitelist of fields: the title is required and at most 100 characters, the condition must be one of `new`, `used`, `open-box`, `inStoc` must be a boolean, and any other field is ignored. Invalid data returns 400 with `{ "error": "..." }`, which the frontend shows as it is.
- **Changed or rejected:** The values must match `frontend/src/constants.js`, so I kept the same three conditions in both places.

### 3. Cleaning the frontend
- **Asked:** What to remove from the frontend after the switch.
- **Got:** Delete `db.json`, the `api` script and the json-server dependency from `frontend/package.json`; `api.js` keeps reading the address from `VITE_API_URL`, which stays `http://localhost:3001`.
- **Changed or rejected:** Nothing; after the change the app worked with only the backend running.

## What I learned / what did not work
I learned that the browser blocks requests from `localhost:5173` to `localhost:3001` unless the server sends the CORS header, so `cors()` must allow the frontend's origin. Validation in React is only for comfort: anyone can send a request with curl, so the server has to check everything again and answer with the right HTTP code. Splitting `app.js` from `server.js` keeps the routes separate from starting the server.

What did not work at first: the data was kept in memory, so every restart of the server brought the products back to the initial list; this is fixed in Stage 10 with MariaDB.
