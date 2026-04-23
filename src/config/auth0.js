const { auth } = require('express-openid-connect');

if (!process.env.AUTH0_SECRET || !process.env.AUTH0_ISSUER_BASE_URL || !process.env.AUTH0_CLIENT_ID) {
  console.warn('⚠️  Warning: Auth0 environment variables are not set. Authentication will not work.');
}

const auth0Config = {
  authRequired: false,  // Don't require auth by default (guest access)
  auth0Logout: true,
  secret: process.env.AUTH0_SECRET,
  baseURL: process.env.AUTH0_BASE_URL || 'http://localhost:3000',
  clientID: process.env.AUTH0_CLIENT_ID,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
  clientSecret: process.env.AUTH0_CLIENT_SECRET,
  routes: {
    login: false,  // We'll handle this custom
    logout: '/auth/logout',
    callback: '/auth/callback',
    postLogoutRedirect: '/'
  },
  session: {
    rolling: true,
    rollingDuration: 60 * 60 * 24 * 7 // 7 days
  },
  authorizationParams: {
    response_type: 'code',
    scope: 'openid profile email'
  }
};

module.exports = {
  auth0Config,
  auth0Middleware: auth(auth0Config)
};
