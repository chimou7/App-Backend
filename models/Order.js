import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { 
    type: String, // CHANGED: From ObjectId to String
    required: true 
  },
  productName: { 
    type: String, 
    required: true 
  },
  productPrice: { 
    type: Number, 
    required: true,
    min: 0
  },
  productImage: { 
    type: String, 
    required: true 
  },
  quantity: { 
    type: Number, 
    required: true,
    min: 1
  }
});

const addressSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  street: { 
    type: String, 
    required: true 
  },
  city: { 
    type: String, 
    required: true 
  },
  country: { 
    type: String, 
    required: true 
  },
  phone: { 
    type: String, 
    required: true 
  },
  zipCode: { 
    type: String 
  }
});

const orderSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  items: [orderItemSchema],
  address: addressSchema,
  subtotal: { 
    type: Number, 
    required: true,
    min: 0
  },
  deliveryFee: {
    type: Number,
    required: true,
    default: 10,
    min: 0
  },
  total: { 
    type: Number, 
    required: true,
    min: 0
  },
  status: { 
    type: String, 
    default: 'pending',
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
  },
  paymentMethod: {
    type: String,
    default: 'cash',
    enum: ['cash', 'card']
  },
  paymentStatus: {
    type: String,
    default: 'pending',
    enum: ['pending', 'paid', 'failed']
  }
}, { 
  timestamps: true 
});

const Order = mongoose.model('Order', orderSchema);
export default Order;