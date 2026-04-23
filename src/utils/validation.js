const Joi = require('joi');

// Product validation schema
const productSchema = Joi.object({
  name: Joi.string().required().min(3).max(255),
  slug: Joi.string().required().min(3).max(255),
  description: Joi.string().allow(''),
  price: Joi.number().required().min(0),
  discount_price: Joi.number().min(0).less(Joi.ref('price')).allow(null),
  category: Joi.string().required(),
  brand: Joi.string().allow(''),
  sizes: Joi.array().items(Joi.string()),
  colors: Joi.array().items(Joi.object({
    name: Joi.string().required(),
    hex: Joi.string().required()
  })),
  in_stock: Joi.boolean()
});

// Checkout validation schema
const checkoutSchema = Joi.object({
  email: Joi.string().email().when('$isGuest', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  name: Joi.string().required().min(2).max(100),
  street: Joi.string().required().min(5).max(200),
  city: Joi.string().required().min(2).max(100),
  state: Joi.string().required().min(2).max(50),
  zip: Joi.string().required().min(5).max(10),
  country: Joi.string().required().min(2).max(50)
});

// Cart item validation schema
const cartItemSchema = Joi.object({
  product_id: Joi.string().required().uuid(),
  quantity: Joi.number().required().min(1).max(10),
  size: Joi.string().required(),
  color: Joi.string().required()
});

// Validation middleware factory
function validate(schema, options = {}) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      ...options
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }

    // Replace req.body with validated value
    req.body = value;
    next();
  };
}

// Sanitize string (remove HTML tags, trim whitespace)
function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/<[^>]*>/g, '').trim();
}

// Validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate UUID format
function isValidUUID(uuid) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

module.exports = {
  productSchema,
  checkoutSchema,
  cartItemSchema,
  validate,
  sanitizeString,
  isValidEmail,
  isValidUUID
};
