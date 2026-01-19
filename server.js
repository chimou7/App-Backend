import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import session from 'express-session';
import MongoStore from 'connect-mongo';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.options('/', cors(corsOptions)); // Handle preflight requests
app.use(express.json());

// Session configuration
const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGODB_URI,
  collectionName: 'sessions',
  ttl: 24 * 60 * 60 // 1 day in seconds
});

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-super-secret-key-change-this-in-production',
  resave: false,
  saveUninitialized: false,
  store: sessionStore,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 1 day in milliseconds
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/'
  },
  name: 'only4you.sid' // Custom session cookie name
}));

// Health check with session info
app.get('/health', (req, res) => {
  res.json({ 
    success: true,
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    session: req.session ? 'Active' : 'None',
    userId: req.session?.userId || 'Not logged in',
    sessionId: req.sessionID
  });
});

// Import and use your routes
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  
  // Clear session on authentication errors
  if (err.message.includes('session') || err.message.includes('auth')) {
    if (req.session) {
      req.session.destroy();
    }
  }
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    
    // Clean up old sessions after a short delay to ensure store is ready
    setTimeout(async () => {
      try {
        // Get the MongoDB client from mongoose connection
        const client = mongoose.connection.getClient();
        const db = client.db();
        const sessionsCollection = db.collection('sessions');
        
        // Delete expired sessions
        const result = await sessionsCollection.deleteMany({
          expires: { $lt: new Date() }
        });
        console.log(`🧹 Cleaned up ${result.deletedCount} expired sessions`);
      } catch (error) {
        console.error('Error cleaning up expired sessions:', error);
      }
    }, 1000); // Wait 1 second for store to initialize
    
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
      console.log(`📡 Health: http://localhost:${PORT}/health`);
      console.log(`📊 Sessions stored in MongoDB collection: sessions`);
      console.log(`🍪 Session cookie name: only4you.sid`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

export default app;