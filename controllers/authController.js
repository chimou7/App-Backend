import User from '../models/User.js';
import asyncHandler from '../middleware/asyncHandler.js';

// Register user
export const register = asyncHandler(async (req, res) => {
  const { username, name, email, password } = req.body;

  // Check if user exists
  const existingUser = await User.findOne({ 
    $or: [{ email: email.toLowerCase() }, { username }] 
  });

  if (existingUser) {
    return res.status(400).json({
      success: false,
      error: existingUser.email === email.toLowerCase() 
        ? 'Email already registered' 
        : 'Username already taken'
    });
  }

  // Create user
  const user = await User.create({
    username,
    name,
    email: email.toLowerCase(),
    password
  });

  // Ensure session exists before setting properties
  if (!req.session) {
    console.error('No session available during registration');
    return res.status(500).json({
      success: false,
      error: 'Session initialization failed'
    });
  }

  // Clear any existing session data
  req.session.userId = undefined;
  req.session.userEmail = undefined;
  req.session.username = undefined;

  // Create new session
  req.session.userId = user._id;
  req.session.userEmail = user.email;
  req.session.username = user.username;

  // Save session
  await new Promise((resolve, reject) => {
    req.session.save((err) => {
      if (err) {
        console.error('Session save error:', err);
        reject(err);
      } else {
        resolve();
      }
    });
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    user: {
      _id: user._id,
      username: user.username,
      name: user.name,
      email: user.email
    }
  });
});

// Login user
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials'
    });
  }

  // Use checkPassword method
  const isMatch = await user.checkPassword(password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials'
    });
  }

  // Ensure session exists before setting properties
  if (!req.session) {
    console.error('No session available during login');
    return res.status(500).json({
      success: false,
      error: 'Session initialization failed'
    });
  }

  // Clear any existing session data
  req.session.userId = undefined;
  req.session.userEmail = undefined;
  req.session.username = undefined;

  // Create new session
  req.session.userId = user._id;
  req.session.userEmail = user.email;
  req.session.username = user.username;

  // Save session
  await new Promise((resolve, reject) => {
    req.session.save((err) => {
      if (err) {
        console.error('Session save error:', err);
        reject(err);
      } else {
        resolve();
      }
    });
  });

  console.log('✅ Login successful for user:', user.email);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    user: {
      _id: user._id,
      username: user.username,
      name: user.name,
      email: user.email
    }
  });
});

// Logout user
export const logout = asyncHandler(async (req, res) => {
  if (!req.session) {
    // No session to destroy, but we still clear cookies
    res.clearCookie('only4you.sid', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production'
    });
    
    return res.json({
      success: true,
      message: 'Logged out successfully'
    });
  }
  
  const sessionId = req.sessionID;
  
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({
        success: false,
        error: 'Logout failed'
      });
    }
    
    // Clear the session cookie
    res.clearCookie('only4you.sid', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production'
    });
    
    console.log('✅ Logout successful for session:', sessionId);
    
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  });
});

// Get current user
export const getMe = asyncHandler(async (req, res) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      success: false,
      error: 'Not authenticated'
    });
  }

  const user = await User.findById(req.session.userId).select('-password');
  
  if (!user) {
    // User not found but session exists - clear session
    if (req.session) {
      req.session.destroy(() => {
        res.clearCookie('only4you.sid');
      });
    }
    
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }

  res.status(200).json({
    success: true,
    user
  });
});