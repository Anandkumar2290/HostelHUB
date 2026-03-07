// OAuth Service for HostelHUB
// Supports Google, Facebook, and GitHub OAuth

class OAuthService {
  constructor() {
    this.providers = {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID || 'demo-google-client-id',
        redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback',
        scope: 'openid email profile',
        authUrl: 'https://accounts.google.com/o/oauth2/v2/auth'
      },
      facebook: {
        clientId: process.env.FACEBOOK_CLIENT_ID || 'demo-facebook-client-id',
        redirectUri: process.env.FACEBOOK_REDIRECT_URI || 'http://localhost:3000/auth/facebook/callback',
        scope: 'email public_profile',
        authUrl: 'https://www.facebook.com/v18.0/dialog/oauth'
      },
      github: {
        clientId: process.env.GITHUB_CLIENT_ID || 'demo-github-client-id',
        redirectUri: process.env.GITHUB_REDIRECT_URI || 'http://localhost:3000/auth/github/callback',
        scope: 'user:email',
        authUrl: 'https://github.com/login/oauth/authorize'
      }
    };
  }

  // Generate OAuth URL for provider
  getAuthUrl(provider, role = 'resident') {
    const providerConfig = this.providers[provider];
    if (!providerConfig) {
      throw new Error(`Unsupported OAuth provider: ${provider}`);
    }

    const state = this.generateState(provider, role);
    const params = new URLSearchParams({
      client_id: providerConfig.clientId,
      redirect_uri: providerConfig.redirectUri,
      scope: providerConfig.scope,
      response_type: 'code',
      state: state,
      access_type: 'offline', // For refresh tokens
      prompt: 'consent'
    });

    return `${providerConfig.authUrl}?${params.toString()}`;
  }

  // Generate state parameter for security
  generateState(provider, role) {
    const state = {
      provider,
      role,
      timestamp: Date.now(),
      nonce: this.generateNonce()
    };
    
    // Store state in session/cache
    this.storeState(state);
    
    return Buffer.from(JSON.stringify(state)).toString('base64');
  }

  // Generate random nonce
  generateNonce() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  // Store state temporarily (in production, use Redis or database)
  storeState(state) {
    const stateKey = `oauth_state_${state.nonce}`;
    const stateData = {
      ...state,
      expiresAt: Date.now() + 600000 // 10 minutes
    };
    
    // For demo, store in memory (in production, use Redis or database)
    if (!this.states) this.states = {};
    this.states[stateKey] = stateData;
  }

  // Verify state parameter
  verifyState(stateParam, nonce) {
    const stateKey = `oauth_state_${nonce}`;
    const storedState = this.states?.[stateKey];
    
    if (!storedState) {
      throw new Error('Invalid or expired state parameter');
    }
    
    if (Date.now() > storedState.expiresAt) {
      delete this.states[stateKey];
      throw new Error('State parameter has expired');
    }
    
    // Clean up used state
    delete this.states[stateKey];
    
    return storedState;
  }

  // Exchange authorization code for access token
  async exchangeCodeForToken(provider, code, state) {
    try {
      let tokenEndpoint, userInfoEndpoint;
      
      switch (provider) {
        case 'google':
          tokenEndpoint = 'https://oauth2.googleapis.com/token';
          userInfoEndpoint = 'https://www.googleapis.com/oauth2/v2/userinfo';
          break;
        case 'facebook':
          tokenEndpoint = 'https://graph.facebook.com/v18.0/oauth/access_token';
          userInfoEndpoint = 'https://graph.facebook.com/v18.0/me';
          break;
        case 'github':
          tokenEndpoint = 'https://github.com/login/oauth/access_token';
          userInfoEndpoint = 'https://api.github.com/user';
          break;
        default:
          throw new Error(`Unsupported provider: ${provider}`);
      }

      // Exchange code for token
      const tokenResponse = await this.fetchToken(tokenEndpoint, provider, code);
      
      // Get user information
      const userInfo = await this.fetchUserInfo(userInfoEndpoint, tokenResponse.access_token);
      
      // Create user profile
      const userProfile = this.createUserProfile(provider, userInfo, tokenResponse);
      
      return userProfile;
      
    } catch (error) {
      console.error('OAuth token exchange error:', error);
      throw new Error('Failed to authenticate with OAuth provider');
    }
  }

  // Fetch access token from provider
  async fetchToken(tokenEndpoint, provider, code) {
    const providerConfig = this.providers[provider];
    
    const body = new URLSearchParams({
      client_id: providerConfig.clientId,
      client_secret: this.getClientSecret(provider),
      code: code,
      redirect_uri: providerConfig.redirectUri,
      grant_type: 'authorization_code'
    });

    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: body.toString()
    });

    if (!response.ok) {
      throw new Error(`Token exchange failed: ${response.statusText}`);
    }

    return await response.json();
  }

  // Fetch user information from provider
  async fetchUserInfo(userInfoEndpoint, accessToken) {
    const response = await fetch(userInfoEndpoint, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user info: ${response.statusText}`);
    }

    return await response.json();
  }

  // Get client secret for provider (in production, use secure storage)
  getClientSecret(provider) {
    const secrets = {
      google: process.env.GOOGLE_CLIENT_SECRET || 'demo-google-secret',
      facebook: process.env.FACEBOOK_CLIENT_SECRET || 'demo-facebook-secret',
      github: process.env.GITHUB_CLIENT_SECRET || 'demo-github-secret'
    };
    
    return secrets[provider];
  }

  // Create standardized user profile
  createUserProfile(provider, userInfo, tokenResponse) {
    const baseProfile = {
      provider,
      oauthId: userInfo.id || userInfo.sub,
      email: userInfo.email,
      name: userInfo.name || `${userInfo.first_name} ${userInfo.last_name}`.trim(),
      picture: userInfo.picture || userInfo.avatar_url,
      accessToken: tokenResponse.access_token,
      refreshToken: tokenResponse.refresh_token,
      expiresAt: tokenResponse.expires_in ? 
        Date.now() + (tokenResponse.expires_in * 1000) : null
    };

    // Provider-specific mappings
    switch (provider) {
      case 'google':
        return {
          ...baseProfile,
          emailVerified: userInfo.verified_email
        };
      case 'facebook':
        return {
          ...baseProfile,
          emailVerified: !!userInfo.email
        };
      case 'github':
        return {
          ...baseProfile,
          username: userInfo.login,
          emailVerified: !!userInfo.email
        };
      default:
        return baseProfile;
    }
  }

  // Refresh access token
  async refreshToken(provider, refreshToken) {
    try {
      let tokenEndpoint;
      
      switch (provider) {
        case 'google':
          tokenEndpoint = 'https://oauth2.googleapis.com/token';
          break;
        case 'facebook':
          tokenEndpoint = 'https://graph.facebook.com/v18.0/oauth/access_token';
          break;
        case 'github':
          tokenEndpoint = 'https://github.com/login/oauth/access_token';
          break;
        default:
          throw new Error(`Unsupported provider: ${provider}`);
      }

      const body = new URLSearchParams({
        client_id: this.providers[provider].clientId,
        client_secret: this.getClientSecret(provider),
        refresh_token: refreshToken,
        grant_type: 'refresh_token'
      });

      const response = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: body.toString()
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      return await response.json();
      
    } catch (error) {
      console.error('Token refresh error:', error);
      throw new Error('Failed to refresh access token');
    }
  }

  // Revoke access token
  async revokeToken(provider, accessToken) {
    try {
      let revokeEndpoint;
      
      switch (provider) {
        case 'google':
          revokeEndpoint = 'https://oauth2.googleapis.com/revoke';
          break;
        case 'facebook':
          revokeEndpoint = 'https://graph.facebook.com/v18.0/me/permissions';
          break;
        case 'github':
          revokeEndpoint = 'https://api.github.com/applications/YOUR_CLIENT_ID/token';
          break;
        default:
          throw new Error(`Unsupported provider: ${provider}`);
      }

      const body = provider === 'github' ? 
        { access_token: accessToken } :
        new URLSearchParams({ token: accessToken });

      const response = await fetch(revokeEndpoint, {
        method: provider === 'github' ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': provider === 'github' ? 'application/json' : 'application/x-www-form-urlencoded'
        },
        body: provider === 'github' ? JSON.stringify(body) : body.toString()
      });

      return response.ok;
      
    } catch (error) {
      console.error('Token revocation error:', error);
      return false;
    }
  }

  // Get OAuth configuration for frontend
  getOAuthConfig() {
    return {
      providers: Object.keys(this.providers),
      config: this.providers,
      enabled: {
        google: !!process.env.GOOGLE_CLIENT_ID,
        facebook: !!process.env.FACEBOOK_CLIENT_ID,
        github: !!process.env.GITHUB_CLIENT_ID
      }
    };
  }
}

module.exports = OAuthService;
