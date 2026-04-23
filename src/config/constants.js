module.exports = {
  // Server
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  // Rewards
  POINTS_PER_DOLLAR: 10,
  TIER_THRESHOLDS: {
    BRONZE: 0,
    SILVER: 50,    // Lowered from $500 for easier testing
    GOLD: 200,     // Lowered from $2,000 for easier testing
    PLATINUM: 500  // Lowered from $5,000 for easier testing
  },

  // Cart
  CART_SESSION_EXPIRY_DAYS: 30,

  // Pagination
  PRODUCTS_PER_PAGE: 12,

  // Order Status
  ORDER_STATUS: {
    PENDING: 'pending',
    PROCESSING: 'processing',
    PAID: 'paid',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled'
  },

  // Tax and Shipping
  TAX_RATE: 0.08,  // 8% sales tax
  SHIPPING_COST: 9.99,
  FREE_SHIPPING_THRESHOLD: 100,

  // Session
  SESSION_MAX_AGE: 1000 * 60 * 60 * 24 * 30, // 30 days
};
