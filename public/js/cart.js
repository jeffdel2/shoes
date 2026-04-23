// Cart management client-side logic

// Load cart count on page load
document.addEventListener('DOMContentLoaded', function() {
  updateCartCount();
});

// Update cart count in navbar by fetching from server
async function updateCartCount() {
  try {
    const cartCountElement = document.getElementById('cart-count');
    if (!cartCountElement) return;

    // Fetch cart count from server
    const response = await fetch('/cart/count');
    if (response.ok) {
      const data = await response.json();
      cartCountElement.textContent = data.count || 0;
    } else {
      // Fallback to localStorage
      const cartItems = getLocalCart();
      cartCountElement.textContent = cartItems.length;
    }
  } catch (error) {
    console.error('Error updating cart count:', error);
    // Fallback to localStorage
    const cartItems = getLocalCart();
    cartCountElement.textContent = cartItems.length;
  }
}

// Get cart from local storage (fallback)
function getLocalCart() {
  try {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  } catch (error) {
    console.error('Error getting local cart:', error);
    return [];
  }
}

// Add to local cart (fallback)
function addToLocalCart(item) {
  try {
    const cart = getLocalCart();
    const existingIndex = cart.findIndex(
      i => i.product_id === item.product_id && i.size === item.size && i.color === item.color
    );

    if (existingIndex >= 0) {
      cart[existingIndex].quantity += item.quantity;
    } else {
      cart.push(item);
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
  } catch (error) {
    console.error('Error adding to local cart:', error);
  }
}

// Remove from local cart (fallback)
function removeFromLocalCart(productId, size, color) {
  try {
    let cart = getLocalCart();
    cart = cart.filter(
      item => !(item.product_id === productId && item.size === size && item.color === color)
    );
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
  } catch (error) {
    console.error('Error removing from local cart:', error);
  }
}

// Clear cart
function clearCart() {
  try {
    localStorage.removeItem('cart');
    updateCartCount();
  } catch (error) {
    console.error('Error clearing cart:', error);
  }
}

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    updateCartCount,
    getLocalCart,
    addToLocalCart,
    removeFromLocalCart,
    clearCart
  };
}
