# Shoes E-Commerce Website

A modern e-commerce website for selling shoes built with Node.js, Express, EJS, Tailwind CSS, Auth0, and Supabase.

## Features

- Landing page with product catalog and search
- Guest checkout (no login required)
- Optional Auth0 authentication for rewards
- User profile with rewards points system
- Shopping cart with session persistence
- Responsive design with Tailwind CSS
- Lightweight start/stop (no heavy build process)

## Tech Stack

- **Backend**: Node.js + Express
- **Templates**: EJS (server-side rendering)
- **Styling**: Tailwind CSS (via CDN)
- **Authentication**: Auth0
- **Database**: Supabase (PostgreSQL)
- **Payment**: Stripe

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Auth0 account (free tier available)
- Supabase account (free tier available)
- Stripe account (optional, for payment processing)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your credentials:

#### Auth0 Setup
1. Go to https://auth0.com/ and create an account
2. Create a new application (Regular Web Application)
3. Copy the Domain, Client ID, and Client Secret
4. Add `http://localhost:3000/auth/callback` to Allowed Callback URLs
5. Add `http://localhost:3000` to Allowed Logout URLs

#### Supabase Setup
1. Go to https://supabase.com/ and create a new project
2. Go to Settings > API
3. Copy the Project URL and anon/public key
4. Run the database migrations (see Database Setup below)

#### Stripe Setup (Optional)
1. Go to https://stripe.com/ and create an account
2. Get your test API keys from the dashboard

### 3. Database Setup

Run the database migrations in your Supabase SQL editor:

```bash
# Copy and paste the contents of db/migrations/init.sql into Supabase SQL Editor
# Or use the Supabase CLI if you have it installed
```

Seed the database with sample products:

```bash
node db/seed.js
```

### 4. Run the Application

Development mode (with auto-restart):

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The application will be available at http://localhost:3000

## Project Structure

```
shoes/
├── src/
│   ├── index.js                 # Express app entry point
│   ├── config/                  # Configuration files
│   ├── middleware/              # Custom middleware
│   ├── routes/                  # Route handlers
│   ├── controllers/             # Business logic
│   ├── services/                # Database and external services
│   └── utils/                   # Utility functions
├── views/
│   ├── layouts/                 # EJS layouts
│   ├── partials/                # Reusable components
│   └── *.ejs                    # Page templates
├── public/
│   ├── css/                     # Custom stylesheets
│   ├── js/                      # Client-side JavaScript
│   └── images/                  # Static images
├── db/
│   ├── migrations/              # Database migrations
│   └── seed.js                  # Sample data
└── package.json
```

## Usage

### Guest Checkout Flow

1. Browse products on the landing page
2. Add items to cart (no login required)
3. Proceed to checkout
4. Enter shipping information
5. Complete payment
6. Receive order confirmation

### Authenticated User Flow

1. Click "Sign In" to login with Auth0
2. Browse and add items to cart
3. Checkout with saved information
4. Earn rewards points (10 points per $1 spent)
5. View order history and rewards in profile

## API Routes

### Public Routes
- `GET /` - Landing page
- `GET /products` - Product listing
- `GET /products/:slug` - Product detail
- `GET /cart` - Shopping cart
- `GET /checkout` - Checkout page

### Auth Routes
- `GET /auth/login` - Login with Auth0
- `GET /auth/logout` - Logout
- `GET /auth/callback` - Auth0 callback

### Protected Routes
- `GET /profile` - User profile (requires authentication)

### API Endpoints
- `GET /api/products` - Get products (with search)
- `POST /api/cart/add` - Add item to cart
- `POST /api/cart/remove` - Remove item from cart
- `POST /api/checkout/process` - Process order

## Environment Variables

See `.env.example` for a complete list of required environment variables.

## Security

- HTTP-only, secure cookies for sessions
- CSRF protection
- Input validation with Joi
- Rate limiting on sensitive endpoints
- Helmet for security headers
- Supabase Row Level Security (RLS)

## Development

- Uses nodemon for auto-restart during development
- Tailwind CSS via CDN (no build step required)
- ESLint and Prettier configuration available

## License

ISC
