# ShopSphere AI
Full-stack e-commerce MVP with React, Express, MongoDB, JWT authentication, cart, orders, admin product management, and optional Gemini shopping assistant.

## Requirements
- Node.js 22+
- MongoDB local or Atlas
- Optional Gemini API key

## Setup
### 1. Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Set `MONGO_URI`, `JWT_SECRET`, and optionally `GEMINI_API_KEY` in `server/.env`.

### 2. Frontend (new terminal)
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173

## First admin
Register normally, then promote your account in MongoDB:
`db.users.updateOne({email:"your@email.com"}, {$set:{role:"admin"}})`

## Included
- Register/login with hashed passwords and JWT
- Product catalogue, search, category filter
- Cart and checkout/order creation
- Customer order history
- Admin product create/delete and order overview
- Optional Gemini-powered shopping assistant (falls back gracefully when no key is set)

## Production notes
Configure HTTPS, strong secrets, CORS origins, rate limiting, payment provider webhooks, and proper shipping/tax rules before accepting real payments. This starter records orders but does not charge cards.
