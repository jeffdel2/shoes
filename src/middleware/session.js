const { v4: uuidv4 } = require('uuid');

/**
 * Middleware to handle guest sessions
 * Creates a session ID for guests if they don't have one
 */
function handleGuestSession(req, res, next) {
  // If authenticated user, no need for guest session
  if (req.user && req.user.isAuthenticated) {
    return next();
  }

  // Check if guest has a session ID
  if (!req.session.guestId) {
    // Generate new guest session ID
    req.session.guestId = uuidv4();
  }

  // Attach guest session to request
  req.guestSession = {
    id: req.session.guestId,
    isGuest: true
  };

  next();
}

/**
 * Get the session identifier (user ID or guest session ID)
 * For authenticated users, use their user ID as the session ID
 * For guests, use the guest session ID from the session
 */
function getSessionId(req) {
  if (req.user && req.user.isAuthenticated) {
    // For authenticated users, the session_id in cart_sessions is their user_id
    return req.user.id;
  }
  return req.session.guestId || null;
}

/**
 * Check if request is from authenticated user
 */
function isAuthenticated(req) {
  return req.user && req.user.isAuthenticated;
}

module.exports = {
  handleGuestSession,
  getSessionId,
  isAuthenticated
};
