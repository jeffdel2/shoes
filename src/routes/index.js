const express = require('express');
const router = express.Router();
const { asyncHandler } = require('../middleware/errorHandler');
const { supabase } = require('../config/supabase');

// Home page
router.get('/', asyncHandler(async (req, res) => {
  // Get featured products
  const { data: featuredProducts, error } = await supabase
    .from('products')
    .select('*')
    .eq('featured', true)
    .eq('in_stock', true)
    .limit(8);

  if (error) {
    console.error('Error fetching featured products:', error);
  }

  res.render('index', {
    title: 'Home - Shoes E-Commerce',
    products: featuredProducts || []
  });
}));

module.exports = router;
