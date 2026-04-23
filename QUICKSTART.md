# Quick Start Guide

Get the Shoes E-Commerce site running in 5 minutes!

## Prerequisites

- Node.js installed
- Auth0 account
- Supabase account

## Setup Steps

### 1. Install Dependencies (30 seconds)

```bash
npm install
```

### 2. Setup Environment Variables (2 minutes)

```bash
cp .env.example .env
```

Edit `.env` with your credentials:
- Get Auth0 credentials from https://manage.auth0.com/
- Get Supabase credentials from https://app.supabase.com/

### 3. Setup Database (1 minute)

1. Copy contents of `db/migrations/init.sql`
2. Run in Supabase SQL Editor
3. Seed data:

```bash
node db/seed.js
```

### 4. Start the App (10 seconds)

```bash
npm run dev
```

Visit: http://localhost:3000

## Test It Out

### Guest Checkout
1. Browse products → Add to cart → Checkout as guest ✅

### User Login
1. Click "Sign In" → Create Auth0 account → See profile ✅

### Rewards
1. Login → Make purchase → Check profile for points ✅

## Need Help?

See [SETUP.md](./SETUP.md) for detailed instructions.

## Project Structure

```
shoes/
├── src/              # Backend code
│   ├── config/       # Configuration
│   ├── middleware/   # Express middleware
│   ├── routes/       # API routes
│   └── utils/        # Utilities
├── views/            # EJS templates
│   ├── layouts/      # Page layouts
│   └── partials/     # Reusable components
├── public/           # Static files
│   ├── css/          # Stylesheets
│   └── js/           # Client-side JS
└── db/               # Database files
    ├── migrations/   # SQL migrations
    └── seed.js       # Sample data
```

## Key Features

✅ Guest checkout (no login required)
✅ Auth0 authentication (optional)
✅ Rewards points system
✅ Product catalog with search
✅ Shopping cart
✅ User profile
✅ Order history
✅ Responsive design (Tailwind CSS)
✅ Lightweight (CDN, no build process)

## Environment Variables

Required:
- `AUTH0_*` - Auth0 credentials
- `SUPABASE_*` - Supabase credentials
- `SESSION_SECRET` - Random string

Optional:
- `STRIPE_*` - Stripe payment keys
- `PORT` - Server port (default: 3000)

## Troubleshooting

**Issue**: "Missing environment variables"
- **Fix**: Check `.env` file exists and has all required variables

**Issue**: "Products not showing"
- **Fix**: Run `node db/seed.js` to add sample products

**Issue**: "Auth0 not working"
- **Fix**: Verify callback URLs in Auth0 dashboard match `http://localhost:3000/auth/callback`

**Issue**: Port already in use
- **Fix**: Change `PORT` in `.env` or kill the process using port 3000

## Next Steps

1. **Customize**: Update branding, colors, and content
2. **Add Products**: Add real shoe products to Supabase
3. **Enable Payments**: Configure Stripe for real payments
4. **Deploy**: Deploy to Heroku, Railway, or DigitalOcean

## Scripts

```bash
npm start      # Start production server
npm run dev    # Start development server (auto-reload)
node db/seed.js  # Seed sample products
```

Enjoy! 🚀
