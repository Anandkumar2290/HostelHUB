const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const OAuthService = require('../services/oauthService');
const { users } = require('../data/sampleData');
const { body, validationResult } = require('express-validator');

const oauthService = new OAuthService();
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';

// Get OAuth configuration
router.get('/config', (req, res) => {
  try {
    const config = oauthService.getOAuthConfig();
    res.json(config);
  } catch (error) {
    console.error('OAuth config error:', error);
    res.status(500).json({ message: 'Failed to get OAuth configuration' });
  }
});

// Get OAuth authorization URL
router.get('/:provider/auth', (req, res) => {
  try {
    const { provider } = req.params;
    const { role = 'resident' } = req.query;
    
    const authUrl = oauthService.getAuthUrl(provider, role);
    
    res.json({
      authUrl,
      provider,
      role
    });
  } catch (error) {
    console.error('OAuth auth URL error:', error);
    res.status(400).json({ message: error.message });
  }
});

// OAuth callback handler
router.get('/:provider/callback', async (req, res) => {
  try {
    const { provider } = req.params;
    const { code, state } = req.query;
    
    if (!code) {
      return res.status(400).json({ message: 'Authorization code not provided' });
    }
    
    if (!state) {
      return res.status(400).json({ message: 'State parameter not provided' });
    }
    
    // Decode and verify state
    let decodedState;
    try {
      decodedState = JSON.parse(Buffer.from(state, 'base64').toString());
    } catch (error) {
      return res.status(400).json({ message: 'Invalid state parameter' });
    }
    
    // Verify state (this will check nonce and expiration)
    const verifiedState = oauthService.verifyState(state, decodedState.nonce);
    
    // Exchange code for tokens and get user info
    const userProfile = await oauthService.exchangeCodeForToken(provider, code, verifiedState);
    
    // Find or create user in our system
    let user = users.find(u => u.email === userProfile.email);
    
    if (!user) {
      // Create new user from OAuth profile
      user = {
        _id: Date.now().toString(),
        name: userProfile.name,
        email: userProfile.email,
        role: verifiedState.role, // Use role from state
        picture: userProfile.picture,
        isActive: true,
        oauthProvider: provider,
        oauthId: userProfile.oauthId,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastLogin: new Date()
      };
      
      // In production, save to database
      users.push(user);
    } else {
      // Update existing user with OAuth info
      user.oauthProvider = provider;
      user.oauthId = userProfile.oauthId;
      user.picture = userProfile.picture;
      user.lastLogin = new Date();
      user.updatedAt = new Date();
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id,
        email: user.email,
        role: user.role,
        oauthProvider: provider
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Return user data and token
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      picture: user.picture,
      oauthProvider: user.oauthProvider
    };
    
    // In production, redirect to frontend with token
    // For demo, return JSON response
    res.json({
      message: 'OAuth authentication successful',
      token,
      user: userData,
      provider
    });
    
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Refresh OAuth token
router.post('/refresh', [
  body('provider').notEmpty().withMessage('Provider is required'),
  body('refreshToken').notEmpty().withMessage('Refresh token is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { provider, refreshToken } = req.body;
    
    const tokenResponse = await oauthService.refreshToken(provider, refreshToken);
    
    res.json({
      message: 'Token refreshed successfully',
      accessToken: tokenResponse.access_token,
      expiresIn: tokenResponse.expires_in,
      refreshToken: tokenResponse.refresh_token
    });
    
  } catch (error) {
    console.error('OAuth refresh error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Revoke OAuth token
router.post('/revoke', [
  body('provider').notEmpty().withMessage('Provider is required'),
  body('accessToken').notEmpty().withMessage('Access token is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { provider, accessToken } = req.body;
    
    const revoked = await oauthService.revokeToken(provider, accessToken);
    
    if (revoked) {
      res.json({ message: 'Token revoked successfully' });
    } else {
      res.status(500).json({ message: 'Failed to revoke token' });
    }
    
  } catch (error) {
    console.error('OAuth revoke error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Link OAuth account to existing user
router.post('/link', [
  body('provider').notEmpty().withMessage('Provider is required'),
  body('code').notEmpty().withMessage('Authorization code is required'),
  body('userId').notEmpty().withMessage('User ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { provider, code, userId } = req.body;
    
    // Exchange code for user profile
    const userProfile = await oauthService.exchangeCodeForToken(provider, code);
    
    // Find user to link
    const user = users.find(u => u._id === userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if OAuth account is already linked
    const existingUser = users.find(u => 
      u.oauthProvider === provider && u.oauthId === userProfile.oauthId
    );
    
    if (existingUser) {
      return res.status(400).json({ 
        message: 'OAuth account is already linked to another user' 
      });
    }
    
    // Link OAuth account
    user.oauthProvider = provider;
    user.oauthId = userProfile.oauthId;
    user.picture = userProfile.picture;
    user.updatedAt = new Date();
    
    res.json({
      message: 'OAuth account linked successfully',
      provider,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        picture: user.picture,
        oauthProvider: user.oauthProvider
      }
    });
    
  } catch (error) {
    console.error('OAuth link error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Unlink OAuth account
router.post('/unlink', [
  body('userId').notEmpty().withMessage('User ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { userId } = req.body;
    
    // Find user
    const user = users.find(u => u._id === userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Store OAuth info before unlinking
    const previousProvider = user.oauthProvider;
    
    // Unlink OAuth account
    user.oauthProvider = null;
    user.oauthId = null;
    user.updatedAt = new Date();
    
    res.json({
      message: 'OAuth account unlinked successfully',
      previousProvider,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        picture: user.picture
      }
    });
    
  } catch (error) {
    console.error('OAuth unlink error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get OAuth providers for user
router.get('/providers/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    // Find user
    const user = users.find(u => u._id === userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get available providers
    const config = oauthService.getOAuthConfig();
    
    // Mark linked provider
    const providers = config.providers.map(provider => ({
      name: provider,
      enabled: config.enabled[provider],
      linked: user.oauthProvider === provider,
      config: config.config[provider]
    }));
    
    res.json({
      providers,
      linkedProvider: user.oauthProvider
    });
    
  } catch (error) {
    console.error('OAuth providers error:', error);
    res.status(500).json({ message: 'Failed to get OAuth providers' });
  }
});

module.exports = router;
