# Peer help

`Peer help` is a MERN-based peer-to-peer lending platform with an off-white and blue UI, JWT authentication, KYC-aware profiles, marketplace matching, and repayment tracking.

## What is included

- JWT user registration and login
- Lender, borrower, and hybrid user roles
- KYC stage, city, occupation, income, and lending-capacity profile fields
- Trust/readiness scoring on the dashboard
- Lending offers and borrower request listings
- Marketplace filters, category tagging, borrower score bands, funding speed, and collateral notes
- Loan agreement creation when a listing is matched
- Repayment mode, estimated installment, closing date, and late-fee context
- Repayment entry tracking with remaining balance updates
- Settlement profile management for bank and payout details

## Stack

- Frontend: React, Vite, Tailwind CSS, Zustand, React Router
- Backend: Express, MongoDB, Mongoose, JWT
- Workspace: npm workspaces for `client` and `server`

## Project structure

```text
client/   React + Tailwind + Zustand app
server/   Express + MongoDB API
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create environment files:

   - Copy `server/.env.example` to `server/.env`
   - Copy `client/.env.example` to `client/.env`

3. Make sure MongoDB is running locally or update `MONGO_URI` in `server/.env`.

4. Start both apps:

   ```bash
   npm run dev
   ```

5. Open the frontend:

   - `http://localhost:5173`

## Important routes

- Frontend app: `/app/dashboard`
- API health: `/api/health`

## Main business flows

### 1. User onboarding

- Register or log in with JWT auth
- Complete KYC, trust, and settlement details in Profile

### 2. Lending marketplace

- Publish a `borrow` request or `lend` offer
- Add category, funding urgency, collateral comfort, repayment mode, and borrower score context
- Filter open opportunities by search, type, risk, speed, and category
- Match another user listing
- Automatically create a loan agreement

### 3. Repayment operations

- Track total paid amount
- See remaining balance and next payment date
- Review estimated installments and agreement closure dates
- Maintain repayment history per agreement

## Verification already completed

- Server-side JavaScript syntax check passed
- Frontend production build passed with `npm run build --prefix client`

## Notes

- The backend expects a valid MongoDB connection before it can start fully.
