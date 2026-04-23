const express = require('express');
const router = express.Router();
const { asyncHandler } = require('../middleware/errorHandler');
const { getSessionId } = require('../middleware/session');
const { supabase, supabaseAdmin } = require('../config/supabase');

// View cart
router.get('/', asyncHandler(async (req, res) => {
  const sessionId = getSessionId(req);
  let cartItems = [];

  if (sessionId) {
    // Use supabaseAdmin to bypass RLS for anonymous users
    const { data } = await supabaseAdmin
      .from('cart_sessions')
      .select('items')
      .eq('session_id', sessionId)
      .single();

    if (data && data.items && data.items.length > 0) {
      // Fetch product details for each cart item
      const productIds = data.items.map(item => item.product_id);
      const { data: products } = await supabaseAdmin
        .from('products')
        .select('*')
        .in('id', productIds);

      // Merge cart items with product details
      cartItems = data.items.map(item => {
        const product = products.find(p => p.id === item.product_id);
        return {
          ...item,
          product: product || null
        };
      });
    }
  }

  res.render('cart', {
    title: 'Shopping Cart - Shoes E-Commerce',
    cartItems
  });
}));

// Add to cart (API endpoint)
router.post('/add', asyncHandler(async (req, res) => {
  const { product_id, quantity = 1, size, color } = req.body;
  const sessionId = getSessionId(req);

  if (!sessionId) {
    return res.status(400).json({ error: 'Session not found' });
  }

  // Get or create cart session
  // Use supabaseAdmin to bypass RLS for anonymous users
  let { data: cartSession } = await supabaseAdmin
    .from('cart_sessions')
    .select('*')
    .eq('session_id', sessionId)
    .single();

  let items = cartSession ? cartSession.items : [];

  // Add or update item
  const existingIndex = items.findIndex(
    item => item.product_id === product_id && item.size === size && item.color === color
  );

  if (existingIndex >= 0) {
    items[existingIndex].quantity += quantity;
  } else {
    items.push({ product_id, quantity, size, color });
  }

  // Upsert cart session
  const { error } = await supabaseAdmin
    .from('cart_sessions')
    .upsert({
      session_id: sessionId,
      user_id: req.user.isAuthenticated ? req.user.id : null,
      items
    });

  if (error) {
    return res.status(500).json({ error: 'Failed to update cart' });
  }

  res.json({ success: true, itemCount: items.length });
}));

// Get cart count (API endpoint)
router.get('/count', asyncHandler(async (req, res) => {
  const sessionId = getSessionId(req);

  if (!sessionId) {
    return res.json({ count: 0 });
  }

  const { data: cartSession } = await supabaseAdmin
    .from('cart_sessions')
    .select('items')
    .eq('session_id', sessionId)
    .single();

  const count = cartSession && cartSession.items ? cartSession.items.length : 0;
  res.json({ count });
}));

// Remove from cart (API endpoint)
router.post('/remove', asyncHandler(async (req, res) => {
  const { product_id, size, color } = req.body;
  const sessionId = getSessionId(req);

  if (!sessionId) {
    return res.status(400).json({ error: 'Session not found' });
  }

  // Use supabaseAdmin to bypass RLS for anonymous users
  const { data: cartSession } = await supabaseAdmin
    .from('cart_sessions')
    .select('*')
    .eq('session_id', sessionId)
    .single();

  if (!cartSession) {
    return res.json({ success: true, itemCount: 0 });
  }

  let items = cartSession.items.filter(
    item => !(item.product_id === product_id && item.size === size && item.color === color)
  );

  const { error } = await supabaseAdmin
    .from('cart_sessions')
    .update({ items })
    .eq('session_id', sessionId);

  if (error) {
    console.error('Error updating cart:', error);
    return res.status(500).json({ error: 'Failed to update cart' });
  }

  res.json({ success: true, itemCount: items.length });
}));

module.exports = router;
