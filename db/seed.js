require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Sample shoe products
const products = [
  {
    name: 'Classic Runner Pro',
    slug: 'classic-runner-pro',
    description: 'Lightweight and breathable running shoes perfect for daily training and long-distance runs. Features responsive cushioning and durable outsole.',
    price: 129.99,
    discount_price: null,
    category: 'Running',
    brand: 'SportMax',
    sizes: ['6', '7', '8', '9', '10', '11', '12', '13'],
    colors: [
      { name: 'Black', hex: '#000000' },
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Navy Blue', hex: '#001F3F' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff', alt: 'Classic Runner Pro - Black' }
    ],
    rating: 4.5,
    reviews_count: 128,
    in_stock: true,
    featured: true
  },
  {
    name: 'Urban Street Sneaker',
    slug: 'urban-street-sneaker',
    description: 'Stylish casual sneakers with premium leather upper. Perfect for everyday wear with superior comfort and street-ready style.',
    price: 89.99,
    discount_price: 69.99,
    category: 'Casual',
    brand: 'UrbanFit',
    sizes: ['7', '8', '9', '10', '11', '12'],
    colors: [
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Gray', hex: '#808080' },
      { name: 'Tan', hex: '#D2B48C' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772', alt: 'Urban Street Sneaker - White' }
    ],
    rating: 4.3,
    reviews_count: 89,
    in_stock: true,
    featured: true
  },
  {
    name: 'Trail Master Hiking Boot',
    slug: 'trail-master-hiking-boot',
    description: 'Rugged hiking boots designed for tough terrain. Waterproof construction with excellent ankle support and aggressive tread pattern.',
    price: 159.99,
    discount_price: null,
    category: 'Hiking',
    brand: 'MountainPeak',
    sizes: ['7', '8', '9', '10', '11', '12', '13'],
    colors: [
      { name: 'Brown', hex: '#8B4513' },
      { name: 'Black', hex: '#000000' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0', alt: 'Trail Master Hiking Boot' }
    ],
    rating: 4.7,
    reviews_count: 156,
    in_stock: true,
    featured: true
  },
  {
    name: 'Elite Basketball High-Top',
    slug: 'elite-basketball-high-top',
    description: 'Professional-grade basketball shoes with superior ankle support and responsive cushioning for explosive movements on the court.',
    price: 179.99,
    discount_price: null,
    category: 'Basketball',
    brand: 'ProHoops',
    sizes: ['8', '9', '10', '11', '12', '13', '14'],
    colors: [
      { name: 'Red', hex: '#FF0000' },
      { name: 'Black', hex: '#000000' },
      { name: 'White', hex: '#FFFFFF' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5', alt: 'Elite Basketball High-Top' }
    ],
    rating: 4.6,
    reviews_count: 94,
    in_stock: true,
    featured: false
  },
  {
    name: 'Comfort Slip-On Loafer',
    slug: 'comfort-slip-on-loafer',
    description: 'Elegant slip-on loafers with memory foam insole. Perfect for business casual or smart casual occasions.',
    price: 79.99,
    discount_price: null,
    category: 'Formal',
    brand: 'ClassicComfort',
    sizes: ['7', '8', '9', '10', '11', '12'],
    colors: [
      { name: 'Black', hex: '#000000' },
      { name: 'Brown', hex: '#8B4513' },
      { name: 'Navy', hex: '#000080' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509', alt: 'Comfort Slip-On Loafer' }
    ],
    rating: 4.2,
    reviews_count: 67,
    in_stock: true,
    featured: false
  },
  {
    name: 'Speed Sprint Track Spike',
    slug: 'speed-sprint-track-spike',
    description: 'Lightweight track spikes engineered for explosive speed. Features carbon fiber plate and optimal spike configuration for sprinters.',
    price: 139.99,
    discount_price: 119.99,
    category: 'Running',
    brand: 'VelocityTrack',
    sizes: ['6', '7', '8', '9', '10', '11', '12'],
    colors: [
      { name: 'Neon Yellow', hex: '#FFFF00' },
      { name: 'Orange', hex: '#FF8C00' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1605348532760-6753d2c43329', alt: 'Speed Sprint Track Spike' }
    ],
    rating: 4.8,
    reviews_count: 43,
    in_stock: true,
    featured: false
  },
  {
    name: 'All-Terrain Cross Trainer',
    slug: 'all-terrain-cross-trainer',
    description: 'Versatile cross-training shoes suitable for gym workouts, running, and outdoor activities. Durable and flexible design.',
    price: 109.99,
    discount_price: null,
    category: 'Training',
    brand: 'FitPro',
    sizes: ['7', '8', '9', '10', '11', '12', '13'],
    colors: [
      { name: 'Black', hex: '#000000' },
      { name: 'Gray', hex: '#808080' },
      { name: 'Blue', hex: '#0000FF' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2', alt: 'All-Terrain Cross Trainer' }
    ],
    rating: 4.4,
    reviews_count: 112,
    in_stock: true,
    featured: true
  },
  {
    name: 'Skate Pro Canvas',
    slug: 'skate-pro-canvas',
    description: 'Durable canvas skateboarding shoes with reinforced toe cap and grippy sole. Classic skate style meets modern durability.',
    price: 69.99,
    discount_price: 54.99,
    category: 'Casual',
    brand: 'BoardRider',
    sizes: ['6', '7', '8', '9', '10', '11', '12'],
    colors: [
      { name: 'Black', hex: '#000000' },
      { name: 'Checkerboard', hex: '#808080' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77', alt: 'Skate Pro Canvas' }
    ],
    rating: 4.1,
    reviews_count: 78,
    in_stock: true,
    featured: false
  },
  {
    name: 'Winter Insulated Boot',
    slug: 'winter-insulated-boot',
    description: 'Warm and waterproof winter boots with thermal insulation. Keep your feet warm and dry in harsh winter conditions.',
    price: 149.99,
    discount_price: null,
    category: 'Boots',
    brand: 'WinterGuard',
    sizes: ['7', '8', '9', '10', '11', '12'],
    colors: [
      { name: 'Black', hex: '#000000' },
      { name: 'Brown', hex: '#8B4513' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f', alt: 'Winter Insulated Boot' }
    ],
    rating: 4.5,
    reviews_count: 92,
    in_stock: true,
    featured: false
  },
  {
    name: 'Summer Beach Sandal',
    slug: 'summer-beach-sandal',
    description: 'Comfortable and stylish sandals perfect for beach days and casual summer outings. Quick-drying and lightweight design.',
    price: 39.99,
    discount_price: null,
    category: 'Sandals',
    brand: 'BeachWalk',
    sizes: ['6', '7', '8', '9', '10', '11', '12'],
    colors: [
      { name: 'Navy', hex: '#000080' },
      { name: 'Brown', hex: '#8B4513' },
      { name: 'Gray', hex: '#808080' }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1603487742131-4160ec999306', alt: 'Summer Beach Sandal' }
    ],
    rating: 4.0,
    reviews_count: 54,
    in_stock: true,
    featured: false
  }
];

async function seedDatabase() {
  console.log('Starting database seed...\n');

  try {
    // Check if products already exist
    const { data: existingProducts, error: checkError } = await supabase
      .from('products')
      .select('id')
      .limit(1);

    if (checkError) {
      console.error('Error checking existing products:', checkError);
      throw checkError;
    }

    if (existingProducts && existingProducts.length > 0) {
      console.log('⚠️  Products already exist in the database.');
      console.log('Do you want to continue? This will add duplicate products.');
      console.log('To start fresh, delete all products from Supabase first.\n');
    }

    // Insert products
    console.log(`Inserting ${products.length} products...`);
    const { data, error } = await supabase
      .from('products')
      .insert(products)
      .select();

    if (error) {
      console.error('Error inserting products:', error);
      throw error;
    }

    console.log(`✅ Successfully inserted ${data.length} products!\n`);

    // Display summary
    console.log('Product Summary:');
    console.log('================');
    data.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - $${product.price}`);
      console.log(`   Category: ${product.category} | Brand: ${product.brand}`);
      console.log(`   Slug: ${product.slug}`);
      if (product.discount_price) {
        console.log(`   🏷️  On Sale! Was $${product.price}, now $${product.discount_price}`);
      }
      if (product.featured) {
        console.log(`   ⭐ Featured Product`);
      }
      console.log('');
    });

    console.log('🎉 Database seeding completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Run: npm install');
    console.log('2. Copy .env.example to .env and fill in your credentials');
    console.log('3. Run: npm run dev');
    console.log('4. Visit: http://localhost:3000');

  } catch (error) {
    console.error('\n❌ Error seeding database:', error.message);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();
