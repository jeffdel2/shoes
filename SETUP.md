# Shoes E-Commerce - Setup Guide

This guide will walk you through setting up the e-commerce website from scratch.

## Prerequisites

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn**
- **Auth0 account** - [Sign up](https://auth0.com/) (free tier available)
- **Supabase account** - [Sign up](https://supabase.com/) (free tier available)
- **Stripe account** (optional) - [Sign up](https://stripe.com/)

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages:
- Express (web server)
- EJS (templating)
- Auth0 (authentication)
- Supabase (database)
- And other dependencies

## Step 2: Configure Auth0

### 2.1 Create Auth0 Application

1. Go to [Auth0 Dashboard](https://manage.auth0.com/)
2. Click "Applications" → "Create Application"
3. Name: "Shoes E-Commerce"
4. Type: "Regular Web Application"
5. Click "Create"

### 2.2 Configure Application Settings

In your Auth0 application settings:

**Allowed Callback URLs:**
```
http://localhost:3000/auth/callback
```

**Allowed Logout URLs:**
```
http://localhost:3000
```

**Allowed Web Origins:**
```
http://localhost:3000
```

### 2.3 Get Your Credentials

From the "Settings" tab, copy:
- **Domain** (e.g., `your-domain.auth0.com`)
- **Client ID**
- **Client Secret**

## Step 3: Configure Supabase

### 3.1 Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Click "New Project"
3. Fill in project details:
   - Name: "shoes-ecommerce"
   - Database Password: (create a strong password)
   - Region: (choose closest to you)
4. Click "Create new project"
5. Wait for project to be ready (~2 minutes)

### 3.2 Get Your Credentials

1. Go to Project Settings → API
2. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key**
   - **service_role key** (keep this secret!)

### 3.3 Setup Database Schema

1. Go to "SQL Editor" in Supabase dashboard
2. Click "New Query"
3. Copy the entire contents of `db/migrations/init.sql`
4. Paste into the SQL editor
5. Click "Run" (bottom right)
6. You should see success messages

### 3.4 Seed Sample Products

After setting up your `.env` file (next step), run:

```bash
node db/seed.js
```

This will add 10 sample shoe products to your database.

## Step 4: Configure Environment Variables

### 4.1 Create .env File

```bash
cp .env.example .env
```

### 4.2 Edit .env File

Open `.env` in your text editor and fill in your credentials:

```env
# Server
NODE_ENV=development
PORT=3000

# Auth0 (from Step 2)
AUTH0_ISSUER_BASE_URL=https://your-domain.auth0.com
AUTH0_CLIENT_ID=your_client_id_here
AUTH0_CLIENT_SECRET=your_client_secret_here
AUTH0_BASE_URL=http://localhost:3000
AUTH0_SECRET=a_long_random_string_at_least_32_characters_long

# Supabase (from Step 3)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_KEY=your_service_key_here

# Stripe (Optional - for payments)
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...

# Session Secret (generate a random string)
SESSION_SECRET=another_long_random_string_for_sessions
```

### 4.3 Generate Secret Keys

For `AUTH0_SECRET` and `SESSION_SECRET`, generate random strings:

**On Mac/Linux:**
```bash
openssl rand -base64 32
```

**On Windows (PowerShell):**
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
```

## Step 5: Configure Supabase Row Level Security (RLS)

The migration script includes RLS policies, but you can verify them:

1. Go to Supabase Dashboard → Authentication → Policies
2. You should see policies for:
   - Products (public read)
   - Users (own data only)
   - Orders (own orders only)
   - Rewards (own rewards only)
   - Cart sessions (own cart only)

## Step 6: Start the Application

### Development Mode (with auto-restart)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The application will start on `http://localhost:3000`

## Step 7: Test the Application

### 7.1 Test Guest Checkout

1. Visit `http://localhost:3000`
2. Click "Shop Now" or "Products"
3. Click on a product
4. Select size and color
5. Click "Add to Cart"
6. Go to cart (top right)
7. Click "Proceed to Checkout"
8. Fill in shipping information (as guest)
9. Click "Place Order"
10. You should see order confirmation

### 7.2 Test Auth0 Login

1. Click "Sign In" (top right)
2. You'll be redirected to Auth0 login
3. Create an account or sign in
4. You'll be redirected back to the site
5. Your profile picture should appear in navbar

### 7.3 Test Rewards System

1. While logged in, add items to cart
2. Complete checkout
3. Go to "My Profile"
4. You should see:
   - Your Auth0 profile info
   - Rewards points earned
   - Tier status (Bronze/Silver/Gold/Platinum)
   - Order history
   - Rewards history

## Step 8: Verify Database

Check your Supabase tables to verify data:

1. Go to Supabase Dashboard → Table Editor
2. Check these tables:
   - **products** - should have 10 shoes
   - **orders** - should have your test orders
   - **users** - should have your Auth0 user
   - **rewards_history** - should show points earned

## Troubleshooting

### "Missing Supabase environment variables"

- Make sure `.env` file exists
- Check that `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set
- Restart the server after changing `.env`

### "Auth0 authentication not working"

- Verify callback URLs in Auth0 dashboard match exactly
- Make sure `AUTH0_SECRET` is at least 32 characters
- Check that all Auth0 variables in `.env` are correct

### "Database connection failed"

- Check Supabase project is running (not paused)
- Verify `SUPABASE_URL` is correct
- Check API keys are valid

### "Products not showing"

- Run the seed script: `node db/seed.js`
- Check Supabase Table Editor to verify products exist
- Check browser console for errors

### Port already in use

If port 3000 is already in use:
```bash
# Change PORT in .env file
PORT=3001
```

## Next Steps

### Customize the Site

1. **Update branding:**
   - Edit `views/partials/navbar.ejs` to change logo
   - Edit `views/partials/footer.ejs` for footer content

2. **Add real product images:**
   - Upload images to Supabase Storage
   - Update product records with image URLs

3. **Configure Stripe payments:**
   - Add Stripe keys to `.env`
   - Implement payment processing in checkout route

4. **Customize email notifications:**
   - Add email service (SendGrid, Mailgun, etc.)
   - Send order confirmations to customers

### Deploy to Production

1. **Choose a hosting provider:**
   - Heroku
   - Railway
   - DigitalOcean
   - AWS

2. **Update environment variables:**
   - Change `NODE_ENV` to `production`
   - Update `AUTH0_BASE_URL` to your domain
   - Use production Stripe keys

3. **Setup custom domain:**
   - Update Auth0 callback URLs
   - Update Auth0 logout URLs

## Support

For issues or questions:
- Check the README.md
- Review Supabase logs
- Check browser console for errors
- Verify all environment variables are set correctly

## Security Notes

- **Never commit `.env` file to git**
- Keep `SUPABASE_SERVICE_KEY` secret
- Rotate secrets regularly in production
- Use HTTPS in production
- Enable Auth0 MFA for admin accounts
