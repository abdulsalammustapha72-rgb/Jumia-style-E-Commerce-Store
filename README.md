🛒 Jumia-Style E-Commerce Platform

A full-stack online store with a customer shopping experience and a full admin panel. Customers can browse, search, save favourites, add to cart, check out and pay with Paystack. Admins manage products, orders, payments, users, reviews and enquiries from a dashboard.

Stack: React + TypeScript + Vite · Node.js + Express + TypeScript · MongoDB (Mongoose) · Cloudinary · Paystack

📑 Table of Contents

- [🧰 Tech Stack](#-tech-stack)

✨ Features

Customer
- Accounts: register, email verification code (with resend), login, "remember me", forgot / reset password, change password, profile page
- Browsing: home page, product listing with search, category filter, price range, sorting and pagination
- Product details: image gallery with thumbnails (multiple images per product), brand, price, stock, description, related products, reviews
- Wishlist: save / remove products with a heart button
- Cart: add to cart, change quantity, remove items, live totals
- Checkout & payment: place an order and pay securely with Paystack (callback verification + webhook)
- Orders: view order history and status
- Reviews: rate and review products (shown after admin approval)
- Contact: send an enquiry to the store team
- Info pages: About and FAQ

Admin
- Dashboard: store totals at a glance (products, orders, users, revenue)
- Products: add, edit, delete; upload multiple images, add more images later, remove individual images
- Orders: view all orders and update status
- Payments: view all payments, filter by status, total paid
- Users: search and paginate all users
- Reviews: approve or delete reviews
- Enquiries: read customer messages, set status (`pending` / `contacted` / `closed`), delete

Platform
- Role-based access (`user` / `admin`) with an automatic redirect after login
- JWT access token + httpOnly refresh-token cookie
- Conditional layout: the Navbar and Footer show only where they belong; admin has its own navigation
- SEO with `react-helmet-async` (titles, descriptions, canonical URLs, product structured data)


## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, React Router, Axios |
| Backend | Node.js, Express, TypeScript (run with `tsx`) |
| Database | MongoDB with Mongoose |
| Images | Cloudinary (via Multer memory storage) |
| Payments | Paystack |
| Auth | JWT (access token) + httpOnly refresh cookie |
| SEO | react-helmet-async |

 📁 Project Structure

E-Commerce Website/
├── Backend/
│   ├── Server.ts              # Express app, CORS, route mounting
│   ├── config/                # DB connection, Cloudinary config
│   ├── controller/            # Business logic (auth, product, cart, order, payment, ...)
│   ├── middleware/            # authMiddleware, adminMiddleware, rate limiter, multer
│   ├── models/                # Mongoose models (User, Product, Cart, Order, ...)
│   └── router/                # Express routers
│
└── src/                       # React frontend
    ├── api/Axios.tsx          # Axios instance + auth interceptor
    ├── auth/                  # Login, Register, Verify email, Forgot / Reset password
    ├── component/             # Navbar, Footer, ProductCard, WishlistButton, SEO, ...
    ├── page/                  # Home, Products, ProductDetails, Cart, Checkout, Orders, Profile, ...
    │   ├── admin/             # Dashboard, Products, Orders, Payments, Users, Reviews, Enquiry
    │   └── routes/            # ProtectedRoute, AdminRoutes
    ├── App.tsx                # Routes + conditional Navbar / Footer
    └── main.tsx               # BrowserRouter + HelmetProvider

 🚀 Getting Started

Prerequisites
- Node.js 18+
- A MongoDB database (local or Atlas)
- A [Cloudinary](https://cloudinary.com) account
- A [Paystack](https://paystack.com) account (test keys are fine)

1. Clone and install

bash
git clone <your-repo-url>
cd "E-Commerce Website"

backend
cd Backend
npm install

frontend
cd
npm install


1. Add environment variables
Create a `.env` file in `Backend/` (see [Environment Variables](#-environment-variables)).

1. Run both servers

bash
Backend (auto-restarts on save)
cd Backend
npx tsx watch ./Server.ts        # → http://localhost:5500

Frontend (new terminal, project root)
npm run dev                      # → http://localhost:5173


1. Create your first admin
New accounts are always created with the role `user`. To make an admin, register normally, then change that user's `role` to `admin` directly in MongoDB (Atlas or Compass). The role is never accepted from the registration request, which is deliberate.


🔐 Environment Variables

Create `Backend/.env`. Use the exact names your code reads; the list below is the set this project needs.

env
PORT=5500
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173

JWT
JWT_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret

Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

Paystack
PAYSTACK_SECRET_KEY=sk_test_xxxxxxxxxxxx

Email (verification codes / password reset)
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password


> ⚠️ Never commit `.env`. Add it to `.gitignore`.

The frontend API base URL lives in `src/api/Axios.tsx` (`http://localhost:5500` for local development). Change it for production.

📡 API Overview

All routes are mounted in `Server.ts`:

| Prefix | Purpose |
|---|---|
| `/api/user` | Auth and profile |
| `/api/product` | Products |
| `/api/cart` | Cart |
| `/api/order` | Orders |
| `/api/payment` | Payments |
| `/api/wishlist` | Wishlist |
| `/api/review` | Reviews |
| `/api/enquiry` | Contact enquiries |
| `/api/dashboard` | Admin dashboard stats |

Key endpoints

Auth: `/api/user`

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Create account (role is always `user`) |
| POST | `/verify-email` | Public | Verify with emailed code |
| POST | `/resend-code` | Public | Resend verification code |
| POST | `/login` | Public (rate limited) | Returns access token, sets refresh cookie |
| POST | `/forgot-password` | Public | Send reset code |
| POST | `/reset-password` | Public | Reset with code |
| POST | `/refresh-token` | Cookie | Get a new access token |
| POST | `/logout` | Auth | Clear the refresh cookie |
| GET | `/profile` | Auth | Current user |
| PUT | `/profile/password` | Auth | Change password |
| GET | `/admin/all` | Admin | List users (search, pagination) |

Products: `/api/product`

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/` | Public | List with `search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` |
| GET | `/:id` | Public | Single product + related products |
| POST | `/create-product` | Admin | Create with multiple images (`multipart/form-data`, field `image`) |
| PATCH | `/:id` | Admin | Update; add new images, `keepImages` controls which existing ones stay |
| DELETE | `/:id` | Admin | Delete product and its Cloudinary images |

Cart: `/api/cart`: `POST /add-to-cart` (`{ productID, quantity }`), `PUT /update-cart/:id` (`{ quantity }`, the new total), plus get and remove routes.

Orders and payments: `PATCH /api/order/admin/:id/status`, `GET /api/payment/admin/all` (filter by `status`), Paystack verify and webhook endpoints.

Wishlist: `POST /` (`{ productID }`), `GET /`, `DELETE /:productId`.

Reviews: `GET /`, `PATCH /:id/approve`, `DELETE /:id`.

Enquiries: `POST /`, then admin only: `GET /`, `GET /:id`, `PATCH /:id/status`, `DELETE /:id`.

> See each file in `Backend/router/` for the complete, current list.

Conventions
- PATCH for changing one field (status, approve). PUT for full updates.
- GET requests carry data in `req.query`, never `req.body`.
- Successful responses return a `message` plus the data. Errors return `{ message }`.

🔒 Authentication & Security

- Access token is sent as `Authorization: Bearer <token>` (added automatically by the Axios request interceptor). It is stored in `localStorage` (when "remember me" is ticked) or `sessionStorage`.
- Refresh token lives in an httpOnly cookie and is cleared on logout.
- CORS is restricted to the frontend origin with `credentials: true`.
- Middleware: `authMiddleware` verifies the token and sets `req.user`; `adminMiddleware` restricts admin routes.
- Frontend guards (`ProtectedRoute`, `AdminRoutes`) are for user experience only. Real protection is enforced on the server by the middleware above.
- Login is rate limited. Search input is regex-escaped before reaching MongoDB. The `role` field is never accepted from the client on registration.

🧭 Frontend Routing

`App.tsx` decides what appears around each page:

| Pages | Navbar | Footer |
|---|---|---|
| Home, Products, Product details, About, FAQ, Contact | ✅ | ✅ |
| Cart, Orders, Profile, Wishlist | ✅ | ✅ |
| Checkout, Payment | ✅ | ❌ |
| Login, Register, Verify, Forgot / Reset password | ❌ | ❌ |
| `/admin/*` | Admin navigation | ❌ |

Admin routes: `/admin` (dashboard), `/admin/products`, `/admin/orders`, `/admin/payments`, `/admin/users`, `/admin/reviews`, `/admin/enquiry`.

After login, admins go to `/admin` and everyone else goes to `/`. Public pages (home, products, product details, about, FAQ, contact) sit outside `ProtectedRoute` so guests and search engines can see them.

---

🔎 SEO

- `react-helmet-async` with a reusable `<SEO />` component sets the title, description, canonical URL and Open Graph / Twitter tags per page.
- Product pages also emit schema.org Product structured data (name, brand, price in NGN, availability).
- Private pages (cart, checkout, payment, profile, orders, wishlist, auth, admin) use `noIndex`.
- Add `public/robots.txt` and a `sitemap.xml` when you deploy.

📏 Business Rules

- Stock is checked, not reserved, when adding to the cart. Adding or changing a cart quantity never changes `product.stock`.
- Stock is deducted when an order is placed or payment succeeds, and restored if payment fails or the order is cancelled.
- Cart quantity updates set the new total (`item.quantity = quantity`); they do not add to the old one.
- A product must always have at least one image.
- Product `size` is a plain string.

 🛣 Known Issues & Roadmap

- [ ] Confirm the stock rules above in `addToCart`, `updateCart` and the payment-failure path (cart quantity reduction and stock restore need verifying end-to-end)
- [ ] Paystack: verify the amount against the order total, return a sensible response for already-paid orders, and review webhook logging
- [ ] `getSingleEnquiries` should return the enquiry it finds
- [ ] Let guests send enquiries (drop `authMiddleware` from `POST /api/enquiry`)
- [ ] Automatic access-token refresh using `/refresh-token` in an Axios response interceptor
- [ ] Show an "Admin" link in the shop navbar for admins
- [ ] Generate `sitemap.xml` from the products collection
- [ ] Pre-render or SSR (e.g. Next.js) so social link previews show product details
- [ ] Reorder / pick the main image in the admin product form

 🩹 Troubleshooting

| Problem | Cause and fix |
|---|---|
| `Cannot GET /api/user/profile` | Route must be `router.get('/profile', ...)`, not `post` |
| 401 on every request | The Axios interceptor isn't adding the token; check the `token` key in storage |
| CORS error with cookies | Use `cors({ origin: CLIENT_URL, credentials: true })` and `withCredentials: true` |
| `MissingSchemaError` on `populate` | Import the referenced model in that file and make sure the `ref` matches the registered model name |
| Empty product list | The search `$or` filter must be inside `if (search)` |
| "Objects are not valid as a React child" | Store `response.data.message` in state, not the response object |
| `Cannot read properties of undefined (reading 'length')` | Use the correct response keys: `singleProduct`, `relatedProduct` |
| Images keep getting replaced | Append files in state (`[...prev, ...new]`) and push new uploads onto `product.image` in the backend |
| `No routes matched location` | The link path and the `<Route path>` don't match |
| Server won't restart after a change | `tsx watch` restarts on save; check the terminal for compile errors |

👤 Author

Your Name: abdulsalammustapha72-rgb / Abdulsalammustapha72@gmail.com.

📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.