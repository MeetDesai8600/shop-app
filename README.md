# Shop App — Admin & User (Node.js + Express + MongoDB)

A full-stack shop app with JWT-based auth, admin/user roles, and a plain HTML/CSS/JS frontend
served directly by the backend.

## Features
- **Sorting** — products list sortable by price, name, stock, newest/oldest (`GET /api/products?sort=...`)
- **Update** — admin can edit any product
- **Delete** — admin can delete any product
- **Add to cart** — logged-in users can add products with a quantity
- **Cart total price** — cart view computes and displays the total price of all items

## Project structure
```
shop-app/
  backend/        Express API + MongoDB models
  frontend/       Static HTML/CSS/JS (served by the backend)
```

## Setup

1. **Install MongoDB** locally (or use a MongoDB Atlas connection string).

2. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # edit .env: set MONGO_URI and a strong JWT_SECRET
   ```

4. **Seed demo data** (creates an admin, a user, and sample products)
   ```bash
   npm run seed
   ```
   Creates:
   - Admin login: `admin@shop.com` / `admin123`
   - User login: `user@shop.com` / `user123`

5. **Run the server**
   ```bash
   npm start
   # or for auto-reload during development:
   npm run dev
   ```

6. Open **http://localhost:5000** in your browser.
   - Log in as **admin** → lands on `admin.html` → add/edit/delete products, sort the list.
   - Log in as **user** (or register a new account) → lands on `products.html` → sort/search
     products, add to cart → go to `cart.html` to update quantities, remove items, and see
     the **total price**.

## API Overview

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register (role defaults to `user`) |
| POST | `/api/auth/login` | Login, returns JWT |

### Products (JWT required; write ops require admin)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products?sort=price_asc\|price_desc\|name_asc\|name_desc\|newest\|oldest\|stock_asc\|stock_desc&search=&category=` | List + **sort** |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products` | **Add** (admin) |
| PUT | `/api/products/:id` | **Update** (admin) |
| DELETE | `/api/products/:id` | **Delete** (admin) |

### Cart (JWT required)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | View cart with per-item subtotal and **total price** |
| POST | `/api/cart/add` | **Add to cart** `{ productId, quantity }` |
| PUT | `/api/cart/:productId` | Update item quantity |
| DELETE | `/api/cart/:productId` | Remove one item |
| DELETE | `/api/cart` | Clear cart |

## Notes / next steps for production
- Registration currently accepts a `role` field for convenience in this demo — in production,
  restrict admin creation (e.g. only an existing admin can create another admin).
- Add rate limiting, input validation (e.g. `express-validator`), and HTTPS.
- Move the JWT secret and Mongo URI to a secrets manager rather than a plain `.env` in production.
