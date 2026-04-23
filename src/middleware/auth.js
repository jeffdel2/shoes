const { supabaseAdmin } = require('../config/supabase');

/**
 * Middleware to check if user is authenticated (but doesn't require it)
 * Sets req.user if authenticated, otherwise null
 */
function optionalAuth(req, res, next) {
  // Auth0 middleware already sets req.oidc.user if authenticated
  if (req.oidc && req.oidc.user) {
    req.user = {
      id: req.oidc.user.sub,
      email: req.oidc.user.email,
      name: req.oidc.user.name,
      picture: req.oidc.user.picture,
      isAuthenticated: true
    };
  } else {
    req.user = {
      isAuthenticated: false
    };
  }
  next();
}

/**
 * Middleware to require authentication
 * Redirects to login if not authenticated
 */
function requireAuth(req, res, next) {
  if (!req.oidc || !req.oidc.isAuthenticated()) {
    return res.redirect('/auth/login');
  }
  next();
}

/**
 * Middleware to sync Auth0 user with Supabase users table
 * Creates or updates user record in Supabase
 * Also merges guest cart with authenticated user cart
 */
async function syncUserWithSupabase(req, res, next) {
  if (req.user && req.user.isAuthenticated && supabaseAdmin) {
    try {
      const { id, email, name, picture } = req.user;

      // Upsert user in Supabase
      const { data, error } = await supabaseAdmin
        .from('users')
        .upsert(
          {
            id,
            email,
            name,
            picture,
            last_login: new Date().toISOString()
          },
          {
            onConflict: 'id',
            ignoreDuplicates: false
          }
        )
        .select()
        .single();

      if (error) {
        console.error('Error syncing user with Supabase:', error);
      } else {
        // Attach full user data to request
        req.user.rewards_points = data.rewards_points;
        req.user.tier = data.tier;
        req.user.total_spent = data.total_spent;
      }

      // Merge guest cart with authenticated user cart
      await mergeGuestCart(req);
    } catch (error) {
      console.error('Error in syncUserWithSupabase:', error);
    }
  }
  next();
}

/**
 * Merge guest cart items into authenticated user's cart
 */
async function mergeGuestCart(req) {
  try {
    // Check if there's a guest session ID
    const guestSessionId = req.session.guestId;
    if (!guestSessionId) return;

    const userId = req.user.id;

    // Get guest cart
    const { data: guestCart } = await supabaseAdmin
      .from('cart_sessions')
      .select('*')
      .eq('session_id', guestSessionId)
      .single();

    if (!guestCart || !guestCart.items || guestCart.items.length === 0) {
      return;
    }

    // Get or create user cart
    const { data: userCart } = await supabaseAdmin
      .from('cart_sessions')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    let mergedItems = [...guestCart.items];

    if (userCart && userCart.items && userCart.items.length > 0) {
      // Merge items - combine quantities for duplicate items
      userCart.items.forEach(userItem => {
        const existingIndex = mergedItems.findIndex(
          item =>
            item.product_id === userItem.product_id &&
            item.size === userItem.size &&
            item.color === userItem.color
        );

        if (existingIndex >= 0) {
          mergedItems[existingIndex].quantity += userItem.quantity;
        } else {
          mergedItems.push(userItem);
        }
      });
    }

    // Update user's cart with merged items
    await supabaseAdmin
      .from('cart_sessions')
      .upsert({
        session_id: userId, // Use user ID as session ID for authenticated users
        user_id: userId,
        items: mergedItems
      });

    // Delete guest cart
    await supabaseAdmin
      .from('cart_sessions')
      .delete()
      .eq('session_id', guestSessionId);

    // Clear guest session ID since cart has been merged
    delete req.session.guestId;

    console.log(`Merged guest cart (${guestCart.items.length} items) into user cart for user ${userId}`);
  } catch (error) {
    console.error('Error merging guest cart:', error);
  }
}

module.exports = {
  optionalAuth,
  requireAuth,
  syncUserWithSupabase
};
