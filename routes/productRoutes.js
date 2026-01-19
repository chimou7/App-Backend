import express from 'express';

const router = express.Router();

// Mock products (same as your frontend)
const products = [
  {
    _id: '1',
    name: 'Elegant Pink Dress',
    price: 189.99,
    category: 'dresses',
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&h=1000&fit=crop',
    description: 'Beautiful pink evening dress perfect for special occasions.',
    fullDescription: 'This elegant pink dress is perfect for evening events, parties, and special occasions. Made from high-quality satin fabric with lace detailing.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Pink', 'Rose Gold', 'Blush'],
    availableSizes: ['S', 'M', 'L'],
    material: 'Premium Satin & Lace',
    care: 'Dry clean only',
    shipping: 'Free shipping on orders above 300 TND',
    rating: 4.8,
    reviews: 128,
    inStock: true
  },
  {
    _id: '2',
    name: 'Casual Summer Top',
    price: 79.99,
    category: 'tops',
    image: 'https://images-na.ssl-images-amazon.com/images/I/41ovLShH5wL._UL500_.jpg',
    description: 'Comfortable cotton top for everyday wear',
    fullDescription: 'Perfect for summer days, this casual cotton top is made from 100% organic cotton.',
    colors: ['White', 'Beige', 'Sky Blue', 'Mint'],
    sizes: ['XS', 'S', 'M', 'L'],
    availableSizes: ['XS', 'S', 'M', 'L'],
    material: '100% Organic Cotton',
    care: 'Machine wash cold',
    rating: 4.5,
    reviews: 89,
    inStock: true
  },
  {
    _id: '3',
    name: 'Designer Handbag',
    price: 299.99,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&h=1000&fit=crop',
    description: 'Premium leather handbag with gold accents',
    fullDescription: 'Elevate your style with this designer handbag made from genuine leather.',
    colors: ['Black', 'Brown', 'Navy'],
    sizes: ['One Size'],
    availableSizes: ['One Size'],
    material: 'Genuine Leather',
    care: 'Wipe clean with damp cloth',
    rating: 4.9,
    reviews: 256,
    inStock: true
  },
  {
    _id: '4',
    name: 'Comfortable Jeans',
    price: 129.99,
    category: 'bottoms',
    image: 'https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'High-quality denim jeans with perfect fit',
    fullDescription: 'These comfortable jeans are made from premium stretch denim.',
    colors: ['Blue', 'Black', 'Light Wash'],
    sizes: ['36', '38', '40', '42'],
    availableSizes: ['36', '38', '40'],
    material: '98% Cotton, 2% Elastane',
    care: 'Machine wash inside out',
    rating: 4.7,
    reviews: 167,
    inStock: true
  },
  {
    _id: '5',
    name: 'Silk Evening Gown',
    price: 349.99,
    category: 'dresses',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&h=1000&fit=crop',
    description: 'Luxurious silk gown for formal events',
    fullDescription: 'Make a statement at any formal event with this luxurious silk evening gown.',
    colors: ['Navy', 'Black', 'Burgundy'],
    sizes: ['S', 'M', 'L'],
    availableSizes: ['S', 'M', 'L'],
    material: '100% Pure Silk',
    care: 'Dry clean only',
    rating: 4.9,
    reviews: 94,
    inStock: true
  },
  {
    _id: '6',
    name: 'Casual T-Shirt',
    price: 49.99,
    category: 'tops',
    image: 'https://plus.unsplash.com/premium_photo-1718913936342-eaafff98834b?w=700&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8dCUyMHNoaXJ0fGVufDB8fDB8fHww',
    description: 'Basic cotton t-shirt for daily wear',
    fullDescription: 'A wardrobe essential, this casual t-shirt is made from soft, breathable cotton.',
    colors: ['Gray', 'White', 'Black', 'Navy'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    material: '100% Cotton',
    care: 'Machine wash',
    rating: 4.4,
    reviews: 203,
    inStock: true
  }
];

// Get all products
router.get('/', (req, res) => {
  const { category, search } = req.query;
  let filtered = [...products];
  
  if (category && category !== 'all') {
    filtered = filtered.filter(p => p.category === category.toLowerCase());
  }
  
  if (search) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  res.json({ 
    success: true, 
    count: filtered.length,
    products: filtered 
  });
});

// Get single product
router.get('/:id', (req, res) => {
  const product = products.find(p => p._id === req.params.id);
  
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }
  
  res.json({ success: true, product });
});

// Get featured products
router.get('/featured', (req, res) => {
  const featured = products.slice(0, 3);
  res.json({ success: true, products: featured });
});

export default router;