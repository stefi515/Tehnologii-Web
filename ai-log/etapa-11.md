# Stage 11: AI log

## Tools
- Claude

## Conversations
(add the share link of the Claude conversation here)

## Key requests


### 1. Turning the private list into a real shop
- **Asked:** Why a visitor without an account cannot see the products, since my idea was an online shop.
- **Got:** The explanation that Stage 11 makes every list private per user, so my app worked like the seller side of a marketplace. Then a public, read-only Shop page: `GET /shop` and `GET /shop/:id` show the products of all sellers with only the seller's name, no email or user id.
- **Changed or rejected:** Renamed "Catalog" to "My Listings" for the logged-in seller. The home page `/` stays the private list and `/produse` stays protected, so the Stage 11 checks still pass.

### 2. Server refused to start
- **Asked:** Why `npm run dev` stopped with "JWT_SECRET lipsește sau e prea scurt".
- **Got:** The two lines had not been saved in `backend/.env`; the check in `server.js` was doing its job.
- **Changed or rejected:** Added `JWT_SECRET` and `JWT_EXPIRES_IN` to `backend/.env` and restarted the server (changes to `.env` do not restart it automatically).

## What I learned / what did not work
I learned that bcrypt does not encrypt the password: it stores a hash, and at login it compares the typed password with the hash, so nobody can read the original password from the database. A JWT can be read by anyone, but it cannot be changed without the secret, so the user id is taken only from the token and never from the request body. Another user's product returns 404, not 403, so it does not even confirm that the product exists. The token is kept in localStorage for simplicity; a script running in the page could read it, which is why real applications prefer httpOnly cookies.

What did not work at first: the server would not start because I had not saved the new lines in `backend/.env`.
