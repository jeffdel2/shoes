const express = require('express');
const router = express.Router();

// Custom login route that handles screen_hint for signup
router.get('/login', (req, res) => {
  const screenHint = req.query.screen_hint;
  const returnTo = req.query.returnTo || '/';

  // Build authorization params
  const authParams = {};

  if (screenHint === 'signup') {
    authParams.screen_hint = 'signup';
  }

  // Store return URL in session
  req.session.returnTo = returnTo;

  // Redirect to Auth0 with proper parameters
  return res.oidc.login({
    returnTo,
    authorizationParams: authParams
  });
});

// Logout route
router.get('/logout', (req, res) => {
  res.oidc.logout();
});

module.exports = router;
