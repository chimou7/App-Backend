import Wishlist from '../models/Wishlist.js';
import asyncHandler from '../middleware/asyncHandler.js';

// @desc    Get user's wishlist
// @route   GET /api/wishlist
// @access  Private (session)
export const getWishlist = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  let wishlist = await Wishlist.findOne({ user: userId });
  
  if (!wishlist) {
    // Create empty wishlist if it doesn't exist
    wishlist = await Wishlist.create({ 
      user: userId, 
      items: [] 
    });
  }
  
  res.status(200).json({
    success: true,
    wishlist
  });
});

// @desc    Add item to wishlist
// @route   POST /api/wishlist/add
// @access  Private (session)
export const addToWishlist = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const { productId, productName, productPrice, productImage } = req.body;
  
  // Validate required fields
  if (!productId || !productName || productPrice === undefined) {
    return res.status(400).json({
      success: false,
      error: 'Product ID, name, and price are required'
    });
  }
  
  let wishlist = await Wishlist.findOne({ user: userId });
  
  if (!wishlist) {
    wishlist = await Wishlist.create({ 
      user: userId, 
      items: [] 
    });
  }
  
  // Check if item already exists in wishlist
  const existingItem = wishlist.items.find(
    item => item.productId.toString() === productId.toString()
  );
  
  if (existingItem) {
    return res.status(400).json({
      success: false,
      error: 'Item already in wishlist'
    });
  }
  
  // Add new item to wishlist
  wishlist.items.push({
    productId,
    productName,
    productPrice: parseFloat(productPrice),
    productImage: productImage || ''
  });
  
  await wishlist.save();
  
  res.status(200).json({
    success: true,
    message: 'Item added to wishlist successfully',
    wishlist
  });
});

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/remove/:productId
// @access  Private (session)
export const removeFromWishlist = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const { productId } = req.params;
  
  const wishlist = await Wishlist.findOne({ user: userId });
  
  if (!wishlist) {
    return res.status(404).json({
      success: false,
      error: 'Wishlist not found'
    });
  }
  
  // Remove item from wishlist
  wishlist.items = wishlist.items.filter(
    item => item.productId.toString() !== productId.toString()
  );
  
  await wishlist.save();
  
  res.status(200).json({
    success: true,
    message: 'Item removed from wishlist successfully',
    wishlist
  });
});

// @desc    Clear wishlist
// @route   DELETE /api/wishlist/clear
// @access  Private (session)
export const clearWishlist = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const wishlist = await Wishlist.findOne({ user: userId });
  
  if (!wishlist) {
    return res.status(404).json({
      success: false,
      error: 'Wishlist not found'
    });
  }
  
  // Clear all items
  wishlist.items = [];
  await wishlist.save();
  
  res.status(200).json({
    success: true,
    message: 'Wishlist cleared successfully',
    wishlist
  });
});