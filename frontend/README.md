# Organize Pixels Store

A full-stack e-commerce application for selling digital products — presets, packs and courses. Built with the MERN stack, with JWT authentication, role-based access control, and Razorpay payments verified server-side.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (Mongoose ODM) |
| Authentication | JWT (jsonwebtoken) + bcryptjs |
| Payments | Razorpay with HMAC-SHA256 signature verification |
| Image storage | Cloudinary (multer) |

## Features

**Authentication and authorization**
- Passwords hashed with bcrypt (salted, cost factor 10)
- JWT-based sessions, 7-day expiry, user ID only in the payload
- Two roles — `buyer` and `admin` — enforced by Express middleware
- Role read from the database on every request, so permission changes take effect immediately

**Product management**
- Public catalogue with category filtering
- Admin-only create, update and delete
- Image upload to Cloudinary; MongoDB stores only the returned URL

**Payments**
- Order amount is looked up server-side from the database, never accepted from the client
- Razorpay Checkout for UPI, cards and net banking
- **Payment signature verified server-side with HMAC-SHA256 before any file is released**
- Orders persisted with `created` / `paid` / `failed` status as an audit trail

## Security Notes

A few decisions worth calling out:

**Payment verification is server-side.** The client sends only a product ID; the server looks up the price and creates the Razorpay order. After payment, the server independently recomputes the HMAC-SHA256 signature using a secret that never leaves the backend. A forged client-side "payment successful" message cannot pass this check.

**Download links are gated.** The public product endpoints exclude `fileUrl` via `.select('-fileUrl')`. The download link is returned in exactly one place — the payment verification endpoint, after the signature check passes, to the user who owns the order.

**Card data never touches this application.** Card entry happens inside Razorpay's iframe, keeping the app out of PCI-DSS scope.

**Hiding admin UI is not the security boundary.** The admin link is conditionally rendered, but enforcement is entirely server-side — every admin route requires `protect` and `adminOnly` middleware.

## Project Structure

```
backend/
├── config/       Cloudinary + multer setup
├── controllers/  Business logic (auth, product, order)
├── middleware/   protect, adminOnly
├── models/       User, Product, Order schemas
├── routes/       URL to controller mapping
└── server.js     Entry point

frontend/
└── src/
    ├── components/  Navbar, ProductCard
    ├── context/     AuthContext
    ├── pages/       Home, Login, Register, ProductDetail, Admin
    └── api.js       axios instance with JWT interceptor
```

## API Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Authenticate, receive token |
| GET | `/api/auth/me` | Protected | Current user |
| GET | `/api/products` | Public | List products (`fileUrl` excluded) |
| GET | `/api/products/:id` | Public | Single product (`fileUrl` excluded) |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| POST | `/api/upload` | Admin | Upload image to Cloudinary |
| POST | `/api/orders/create` | Protected | Create a Razorpay order |
| POST | `/api/orders/verify` | Protected | Verify signature, release file |
| GET | `/api/orders/my-orders` | Protected | Purchase history |

## Running Locally

### Prerequisites
Node.js 18+, a MongoDB Atlas cluster, a Cloudinary account, and Razorpay test credentials.

### Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
PORT=5001
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

Then:

```bash
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173`.

### Creating an admin

New accounts default to `buyer`. To create an admin, register normally and change the `role` field to `admin` directly in MongoDB Atlas, then log out and back in.

### Testing payments

Razorpay test mode uses no real money.

- **UPI:** `success@razorpay` (or `failure@razorpay` to test the failure path)
- **Card:** `5267 3181 8797 5449`, any future expiry, any CVV

## Known Limitations

Honest gaps, with the intended fixes:

**No payment webhook.** Order confirmation currently depends on the browser calling `/orders/verify`. If a user closes the tab immediately after paying, the order stays `created` despite the charge succeeding. The fix is a Razorpay webhook — a server-to-server callback that fires regardless of the browser — with client-side verification kept as a fast path for UX.

**JWTs cannot be revoked.** A stolen token remains valid until it expires. Mitigations would be short-lived access tokens with refresh tokens, and httpOnly cookies instead of localStorage to reduce XSS exposure.

**Download links are permanent.** Once a buyer has the file URL it can be shared freely. Signed, time-limited URLs or streaming through an authenticated endpoint would fix this.

**Validation errors return 500.** Mongoose `ValidationError` should map to 400 with the offending field named. A central error-handling middleware would resolve this.

**Order history has no UI.** The `/orders/my-orders` endpoint exists but the frontend does not consume it yet.

**API base URL is hardcoded** in `frontend/src/api.js` rather than read from an environment variable.

## Author

**Abhilekh Singh** — B.Tech Computer Science, Pranveer Singh Institute of Technology
[GitHub](https://github.com/AbhilekhSingh-CS)