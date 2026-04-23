const express = require('express');
const router = express.Router();
const { asyncHandler } = require('../middleware/errorHandler');
const { requireAuth } = require('../middleware/auth');
const { supabase } = require('../config/supabase');

// Profile page (requires authentication)
router.get('/', requireAuth, asyncHandler(async (req, res) => {
  const userId = req.user.id;

  // Get user data
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (userError) {
    console.error('Error fetching user data:', userError);
  }

  // Get user's orders
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (ordersError) {
    console.error('Error fetching orders:', ordersError);
  }

  // Get rewards history
  const { data: rewardsHistory, error: rewardsError } = await supabase
    .from('rewards_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10);

  if (rewardsError) {
    console.error('Error fetching rewards history:', rewardsError);
  }

  res.render('profile', {
    title: 'My Profile - Shoes E-Commerce',
    userData: userData || {},
    orders: orders || [],
    rewardsHistory: rewardsHistory || []
  });
}));

module.exports = router;
