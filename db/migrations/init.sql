-- E-Commerce Shoe Store Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  discount_price DECIMAL(10, 2) CHECK (discount_price >= 0 AND discount_price < price),
  category VARCHAR(100),
  brand VARCHAR(100),
  sizes JSONB DEFAULT '[]'::jsonb,  -- ["6", "7", "8", "9", "10", "11", "12"]
  colors JSONB DEFAULT '[]'::jsonb,  -- [{"name": "Black", "hex": "#000000"}]
  images JSONB DEFAULT '[]'::jsonb,  -- [{"url": "...", "alt": "..."}]
  rating DECIMAL(2, 1) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  reviews_count INT DEFAULT 0 CHECK (reviews_count >= 0),
  in_stock BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for products
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured);
CREATE INDEX IF NOT EXISTS idx_products_in_stock ON products(in_stock);

-- Users Table (supplementary to Auth0)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,  -- Auth0 user_id
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255),
  phone VARCHAR(20),
  picture TEXT,  -- Auth0 profile picture URL
  rewards_points INT DEFAULT 0 CHECK (rewards_points >= 0),
  tier VARCHAR(50) DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),
  total_spent DECIMAL(12, 2) DEFAULT 0 CHECK (total_spent >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_tier ON users(tier);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id VARCHAR(255) REFERENCES users(id),  -- NULL for guest orders
  guest_email VARCHAR(255),
  guest_name VARCHAR(255),
  total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
  subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
  tax DECIMAL(10, 2) DEFAULT 0 CHECK (tax >= 0),
  shipping_cost DECIMAL(10, 2) DEFAULT 0 CHECK (shipping_cost >= 0),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'paid', 'shipped', 'delivered', 'cancelled')),
  payment_method VARCHAR(50),
  payment_intent_id VARCHAR(255),  -- Stripe payment intent ID
  items JSONB NOT NULL,  -- [{"product_id": "...", "name": "...", "quantity": 1, "price": 99.99, "size": "10", "color": "Black"}]
  shipping_address JSONB NOT NULL,  -- {"name": "...", "street": "...", "city": "...", "state": "...", "zip": "...", "country": "..."}
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CHECK (user_id IS NOT NULL OR (guest_email IS NOT NULL AND guest_name IS NOT NULL))
);

-- Create indexes for orders
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_guest_email ON orders(guest_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

-- Rewards History Table
CREATE TABLE IF NOT EXISTS rewards_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  points_earned INT DEFAULT 0 CHECK (points_earned >= 0),
  points_redeemed INT DEFAULT 0 CHECK (points_redeemed >= 0),
  reason VARCHAR(255),  -- 'purchase', 'referral', 'review', 'redemption'
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for rewards history
CREATE INDEX IF NOT EXISTS idx_rewards_user_id ON rewards_history(user_id);
CREATE INDEX IF NOT EXISTS idx_rewards_order_id ON rewards_history(order_id);
CREATE INDEX IF NOT EXISTS idx_rewards_created_at ON rewards_history(created_at DESC);

-- Cart Sessions Table (for guest carts)
CREATE TABLE IF NOT EXISTS cart_sessions (
  session_id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,  -- NULL for guests
  items JSONB NOT NULL DEFAULT '[]'::jsonb,  -- [{"product_id": "...", "quantity": 1, "size": "10", "color": "Black"}]
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP + INTERVAL '30 days',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for cart sessions
CREATE INDEX IF NOT EXISTS idx_cart_sessions_user_id ON cart_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_sessions_expires_at ON cart_sessions(expires_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to automatically update updated_at
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cart_sessions_updated_at BEFORE UPDATE ON cart_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
-- Note: Using Auth0 for authentication, not Supabase Auth
-- RLS is enabled but policies are permissive since auth is handled at application layer
-- The app uses service_role key which bypasses RLS for admin operations

-- Enable RLS on all tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_sessions ENABLE ROW LEVEL SECURITY;

-- Products: Public read access for everyone
CREATE POLICY "Public can view products" ON products
  FOR SELECT USING (true);

-- Products: Allow service role to insert/update
CREATE POLICY "Service role can manage products" ON products
  FOR ALL USING (true);

-- Users: Allow all access (auth handled by application with Auth0)
CREATE POLICY "Allow all users access" ON users
  FOR ALL USING (true);

-- Orders: Allow all access (auth handled by application)
CREATE POLICY "Allow all orders access" ON orders
  FOR ALL USING (true);

-- Rewards: Allow all access (auth handled by application)
CREATE POLICY "Allow all rewards access" ON rewards_history
  FOR ALL USING (true);

-- Cart Sessions: Allow all access (session handled by application)
CREATE POLICY "Allow all cart access" ON cart_sessions
  FOR ALL USING (true);

-- Function to calculate tier based on total spent
CREATE OR REPLACE FUNCTION calculate_user_tier(total_spent DECIMAL)
RETURNS VARCHAR AS $$
BEGIN
  IF total_spent >= 5000 THEN
    RETURN 'platinum';
  ELSIF total_spent >= 2000 THEN
    RETURN 'gold';
  ELSIF total_spent >= 500 THEN
    RETURN 'silver';
  ELSE
    RETURN 'bronze';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update user stats after order
CREATE OR REPLACE FUNCTION update_user_stats_after_order()
RETURNS TRIGGER AS $$
BEGIN
  -- Only update for authenticated users with paid orders
  IF NEW.user_id IS NOT NULL AND NEW.status = 'paid' THEN
    -- Update total spent
    UPDATE users
    SET
      total_spent = total_spent + NEW.total_amount,
      tier = calculate_user_tier(total_spent + NEW.total_amount),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.user_id;

    -- Add rewards points (10 points per dollar spent)
    INSERT INTO rewards_history (user_id, order_id, points_earned, reason, description)
    VALUES (
      NEW.user_id,
      NEW.id,
      FLOOR(NEW.total_amount * 10),  -- 10 points per $1
      'purchase',
      'Points earned from order #' || NEW.id
    );

    -- Update user's total rewards points
    UPDATE users
    SET rewards_points = rewards_points + FLOOR(NEW.total_amount * 10)
    WHERE id = NEW.user_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update user stats when order status changes to paid
CREATE TRIGGER update_user_stats_trigger
AFTER INSERT OR UPDATE OF status ON orders
FOR EACH ROW
WHEN (NEW.status = 'paid')
EXECUTE FUNCTION update_user_stats_after_order();

-- Function to clean up expired cart sessions
CREATE OR REPLACE FUNCTION cleanup_expired_carts()
RETURNS void AS $$
BEGIN
  DELETE FROM cart_sessions WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Database schema created successfully!';
  RAISE NOTICE 'Tables created: products, users, orders, rewards_history, cart_sessions';
  RAISE NOTICE 'Next step: Run the seed script to add sample products';
END $$;
