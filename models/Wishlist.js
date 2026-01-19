import mongoose from 'mongoose';

const wishlistItemSchema = new mongoose.Schema({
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
  }
}, { 
  timestamps: true 
});

const wishlistSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    unique: true
  },
  items: [wishlistItemSchema]
}, { 
  timestamps: true 
});

const Wishlist = mongoose.model('Wishlist', wishlistSchema);
export default Wishlist;