const express = require('express');
const router = express.Router();
const { asyncHandler } = require('../middleware/errorHandler');
const { supabase } = require('../config/supabase');
const { PRODUCTS_PER_PAGE } = require('../config/constants');

// Product listing with search
router.get('/', asyncHandler(async (req, res) => {
  const { search, category, page = 1 } = req.query;
  const offset = (page - 1) * PRODUCTS_PER_PAGE;

  let query = supabase
    .from('products')
    .select('*', { count: 'exact' })
    .eq('in_stock', true);

  // Apply search filter
  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,brand.ilike.%${search}%`);
  }

  // Apply category filter
  if (category) {
    query = query.eq('category', category);
  }

  // Apply pagination
  query = query
    .range(offset, offset + PRODUCTS_PER_PAGE - 1)
    .order('created_at', { ascending: false });

  const { data: products, error, count } = await query;

  if (error) {
    throw error;
  }

  const totalPages = Math.ceil(count / PRODUCTS_PER_PAGE);

  res.render('products', {
    title: 'Products - Shoes E-Commerce',
    products: products || [],
    search: search || '',
    category: category || '',
    currentPage: parseInt(page),
    totalPages
  });
}));

// Product detail
router.get('/:slug', asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !product) {
    return res.status(404).render('error', {
      title: '404 - Product Not Found',
      error: {
        status: 404,
        message: 'Product not found'
      }
    });
  }

  res.render('product-detail', {
    title: `${product.name} - Shoes E-Commerce`,
    product
  });
}));

module.exports = router;
