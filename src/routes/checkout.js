const express = require('express');
const router = express.Router();
const { asyncHandler } = require('../middleware/errorHandler');
const { getSessionId, isAuthenticated } = require('../middleware/session');
const { supabase, supabaseAdmin } = require('../config/supabase');
const { TAX_RATE, SHIPPING_COST, FREE_SHIPPING_THRESHOLD } = require('../config/constants');

// Checkout page
router.get('/', asyncHandler(async (req, res) => {
  const sessionId = getSessionId(req);
  let cartItems = [];
  let cartTotal = 0;

  if (sessionId) {
    // Use supabaseAdmin to bypass RLS for anonymous users
    const { data } = await supabaseAdmin
      .from('cart_sessions')
      .select('items')
      .eq('session_id', sessionId)
      .single();

    if (data && data.items && data.items.length > 0) {
      cartItems = data.items;

      // Fetch product details to calculate total
      const productIds = data.items.map(item => item.product_id);
      const { data: products } = await supabaseAdmin
        .from('products')
        .select('*')
        .in('id', productIds);

      // Calculate cart subtotal
      cartItems.forEach(item => {
        const product = products.find(p => p.id === item.product_id);
        if (product) {
          const price = product.discount_price || product.price;
          cartTotal += price * item.quantity;
        }
      });
    }
  }

  if (cartItems.length === 0) {
    return res.redirect('/cart');
  }

  // Calculate potential rewards (10 points per $1)
  const potentialRewards = Math.floor(cartTotal * 10);

  res.render('checkout', {
    title: 'Checkout - Shoes E-Commerce',
    cartItems,
    cartTotal,
    potentialRewards,
    stripePublicKey: process.env.STRIPE_PUBLIC_KEY
  });
}));

// Process checkout (API endpoint)
router.post('/process', asyncHandler(async (req, res) => {
  const {
    email,
    name,
    street,
    city,
    state,
    zip,
    country
  } = req.body;

  const sessionId = getSessionId(req);
  const authenticated = isAuthenticated(req);

  // Get cart items
  // Use supabaseAdmin to bypass RLS for anonymous users
  const { data: cartData } = await supabaseAdmin
    .from('cart_sessions')
    .select('items')
    .eq('session_id', sessionId)
    .single();

  if (!cartData || !cartData.items || cartData.items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  // Get product details and calculate total
  const productIds = cartData.items.map(item => item.product_id);
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .in('id', productIds);

  let subtotal = 0;
  const orderItems = cartData.items.map(cartItem => {
    const product = products.find(p => p.id === cartItem.product_id);
    const price = product.discount_price || product.price;
    subtotal += price * cartItem.quantity;

    return {
      product_id: product.id,
      name: product.name,
      quantity: cartItem.quantity,
      price,
      size: cartItem.size,
      color: cartItem.color
    };
  });

  const tax = subtotal * TAX_RATE;
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal + tax + shipping;

  // Create order
  // Note: Setting status to 'paid' immediately since we don't have real payment processing yet
  // In production, this would be 'pending' until payment is confirmed
  const { data: order, error } = await supabaseAdmin
    .from('orders')
    .insert({
      user_id: authenticated ? req.user.id : null,
      guest_email: authenticated ? null : email,
      guest_name: authenticated ? null : name,
      subtotal,
      tax,
      shipping_cost: shipping,
      total_amount: total,
      status: 'paid',  // Changed from 'pending' to trigger rewards
      items: orderItems,
      shipping_address: { name, street, city, state, zip, country }
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating order:', error);
    return res.status(500).json({ error: 'Failed to create order' });
  }

  // Clear cart
  await supabaseAdmin
    .from('cart_sessions')
    .delete()
    .eq('session_id', sessionId);

  res.json({
    success: true,
    orderId: order.id
  });
}));

// Order confirmation
router.get('/confirmation/:orderId', asyncHandler(async (req, res) => {
  const { orderId } = req.params;

  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single();

  if (error || !order) {
    return res.status(404).render('error', {
      title: '404 - Order Not Found',
      error: {
        status: 404,
        message: 'Order not found'
      }
    });
  }

  res.render('order-confirmation', {
    title: 'Order Confirmation - Shoes E-Commerce',
    order
  });
}));

module.exports = router;
