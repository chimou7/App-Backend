import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import asyncHandler from '../middleware/asyncHandler.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (session)
export const createOrder = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const { address, paymentMethod = 'cash' } = req.body;
  
  // Validate address
  if (!address || !address.name || !address.street || !address.city || !address.country || !address.phone) {
    return res.status(400).json({
      success: false,
      error: 'Complete address information is required'
    });
  }
  
  // Get user's cart
  const cart = await Cart.findOne({ user: userId });
  
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Cart is empty'
    });
  }
  
  // Calculate totals
  const subtotal = cart.items.reduce((sum, item) => {
    return sum + (item.productPrice * item.quantity);
  }, 0);
  
  const deliveryFee = 10; // Fixed delivery fee
  const total = subtotal + deliveryFee;
  
  // Create order
  const order = await Order.create({
    user: userId,
    items: cart.items.map(item => ({
      productId: item.productId,
      productName: item.productName,
      productPrice: item.productPrice,
      productImage: item.productImage,
      quantity: item.quantity
    })),
    address,
    subtotal,
    deliveryFee,
    total,
    paymentMethod,
    status: 'pending'
  });
  
  // Clear cart after successful order
  cart.items = [];
  await cart.save();
  
  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    order
  });
});

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private (session)
export const getOrders = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const orders = await Order.find({ user: userId })
    .sort({ createdAt: -1 });
  
  res.status(200).json({
    success: true,
    count: orders.length,
    orders
  });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private (session)
export const getOrderById = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const order = await Order.findOne({
    _id: req.params.id,
    user: userId
  });
  
  if (!order) {
    return res.status(404).json({
      success: false,
      error: 'Order not found'
    });
  }
  
  res.status(200).json({
    success: true,
    order
  });
});

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private (session)
export const cancelOrder = asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }
  
  const order = await Order.findOne({
    _id: req.params.id,
    user: userId
  });
  
  if (!order) {
    return res.status(404).json({
      success: false,
      error: 'Order not found'
    });
  }
  
  // Check if order can be cancelled
  if (order.status !== 'pending') {
    return res.status(400).json({
      success: false,
      error: `Cannot cancel order with status: ${order.status}`
    });
  }
  
  order.status = 'cancelled';
  await order.save();
  
  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully',
    order
  });
});