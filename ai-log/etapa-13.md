# Final version: AI log

## Tools
- Claude

## Conversations
(add the share link of the Claude conversation here)

## Key requests

### 1. Turning the project into a real photo gear shop
- **Asked:** Suggestions to make the site a functional photography shop, with more products and photos, and then to implement them.
- **Got:** A plan in three parts (more demo products with photos, a complete listing form with photo upload, a shop with filters plus a cart), with a warning to keep `tw.json`, the `data-testid` attributes, the routes and the Docker start working for the automatic checks.
- **Changed or rejected:** Kept every existing product id and owner (ids 1-6), because the Stage 11 checks use them, and made all new form fields optional so the Stage 7 tests still add a product with only a title.

### 2. Product photos
- **Asked:** How to get real photos for the demo products.
- **Got:** A PowerShell script that downloads free Pexels photos into a folder outside the project; the matching ones were copied to `frontend/public/img` with simple names (no spaces or `+`).
- **Changed or rejected:** Product names were adjusted to what the photos actually show (for example the Nikon kit is an FG, not an FE2).

### 3. Photo upload for new listings
- **Asked:** Sellers should add a photo from their computer, not a link.
- **Got:** `POST /upload` with Multer: only JPG/PNG/WEBP up to 5 MB, a random file name chosen by the server, files kept in the `uploads` Docker volume and served from `/uploads`. The `imagine` field is validated against a whitelist of paths, and old photos are deleted from disk.
- **Changed or rejected:** The backend Dockerfile creates the `uploads` folder owned by the `node` user, because the container does not run as root.

### 4. Cart and orders
- **Asked:** A cart and a way to place an order.
- **Got:** A cart in localStorage, a checkout form and the `comenzi` / `comenzi_produse` tables. The server reads prices from the database, uses a transaction with `SELECT ... FOR UPDATE` so an item cannot be sold twice, and marks bought products as sold.
- **Changed or rejected:** A refresh on the cart page left the name field empty (the session loads after the first render); the name now falls back to the account name until the user types one.

### 5. Checking everything against the stage guides 1-12
- **Asked:** To check the whole project again against all twelve stage guides.
- **Got:** An automated run of the checks described in the guides (Stage 7 form, toggle, delete and reload; Stage 8 detail, 404 and navigation; Stage 9 codes and CORS; Stage 10 categories, SQL injection and editing from the detail page; Stage 11 accounts, 401 and 404 between users), all passing, plus three fixes.
- **Changed or rejected:** Added the missing `ai-log/etapa-09.md`; moved the file input out of the form so every field inside it stays controlled (S7-R1); gave the two new components their own `.module.css` (S8-R5); used the row id instead of the position as `key` in My Orders.

## What I learned / what did not work
Never trust prices or totals sent by the browser: the order contains only product ids and the server computes the total. A transaction keeps the order and its products together, and `FOR UPDATE` stops two buyers from getting the same used item. Uploaded files need the same care as form data: the server checks the type and size and picks the file name itself. Copying the title and price into `comenzi_produse` keeps the order history correct after a product is edited or deleted.

What did not work at first: the name in the checkout form stayed empty after a page refresh, and long prices wrapped on two lines on the shop cards.
