import Cart from '../models/Cart.js';
import asyncHandler from '../middleware/asyncHandler.js';

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private (session)
export const getCart = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  let cart = await Cart.findOne({ user: userId });
  
  if (!cart) {
    // Create empty cart if it doesn't exist
    cart = await Cart.create({ 
      user: userId, 
      items: [] 
    });
  }
  
  res.status(200).json({
    success: true,
    cart
  });
});

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private (session)
export const addToCart = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const { productId, productName, productPrice, productImage, quantity = 1 } = req.body;
  
  // Validate required fields
  if (!productId || !productName || productPrice === undefined) {
    return res.status(400).json({
      success: false,
      error: 'Product ID, name, and price are required'
    });
  }
  
  let cart = await Cart.findOne({ user: userId });
  
  if (!cart) {
    cart = await Cart.create({ 
      user: userId, 
      items: [] 
    });
  }
  
  // Check if item already exists in cart
  const existingItemIndex = cart.items.findIndex(
    item => item.productId.toString() === productId.toString()
  );
  
  if (existingItemIndex > -1) {
    // Update quantity if item exists
    cart.items[existingItemIndex].quantity += parseInt(quantity);
  } else {
    // Add new item to cart
    cart.items.push({
      productId,
      productName,
      productPrice: parseFloat(productPrice),
      productImage: productImage || '',
      quantity: parseInt(quantity)
    });
  }
  
  await cart.save();
  
  res.status(200).json({
    success: true,
    message: 'Item added to cart successfully',
    cart
  });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:productId
// @access  Private (session)
export const removeFromCart = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const { productId } = req.params;
  
  const cart = await Cart.findOne({ user: userId });
  
  if (!cart) {
    return res.status(404).json({
      success: false,
      error: 'Cart not found'
    });
  }
  
  // Remove item from cart
  cart.items = cart.items.filter(
    item => item.productId.toString() !== productId.toString()
  );
  
  await cart.save();
  
  res.status(200).json({
    success: true,
    message: 'Item removed from cart successfully',
    cart
  });
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/update/:productId
// @access  Private (session)
export const updateCartItem = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const { productId } = req.params;
  const { quantity } = req.body;
  
  if (!quantity || quantity < 1) {
    return res.status(400).json({
      success: false,
      error: 'Quantity must be at least 1'
    });
  }
  
  const cart = await Cart.findOne({ user: userId });
  
  if (!cart) {
    return res.status(404).json({
      success: false,
      error: 'Cart not found'
    });
  }
  
  const itemIndex = cart.items.findIndex(
    item => item.productId.toString() === productId.toString()
  );
  
  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Item not found in cart'
    });
  }
  
  // Update quantity
  cart.items[itemIndex].quantity = parseInt(quantity);
  
  await cart.save();
  
  res.status(200).json({
    success: true,
    message: 'Cart item updated successfully',
    cart
  });
});

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private (session)
export const clearCart = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const cart = await Cart.findOne({ user: userId });
  
  if (!cart) {
    return res.status(404).json({
      success: false,
      error: 'Cart not found'
    });
  }
  
  // Clear all items
  cart.items = [];
  await cart.save();
  
  res.status(200).json({
    success: true,
    message: 'Cart cleared successfully',
    cart
  });
});