import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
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
    min: 1,
    default: 1 
  }
}, { 
  timestamps: true 
});

const cartSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    unique: true
  },
  items: [cartItemSchema]
}, { 
  timestamps: true 
});

const Cart = mongoose.model('Cart', cartSchema);
export default Cart;