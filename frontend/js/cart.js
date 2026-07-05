const AeroCart = (() => {
  const CART_KEY = 'aero_cart';

  const getCart = () => {
    const cartJson = localStorage.getItem(CART_KEY);
    return cartJson ? JSON.parse(cartJson) : [];
  };

  const saveCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  };

  const addToCart = (item) => {
    const cart = getCart();
    const existing = cart.find(x => x.id === item.id);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        qty: 1
      });
    }
    saveCart(cart);
  };

  const updateQuantity = (id, delta) => {
    let cart = getCart();
    const existing = cart.find(x => x.id === id);

    if (existing) {
      existing.qty += delta;
      if (existing.qty <= 0) {
        cart = cart.filter(x => x.id !== id);
      }
      saveCart(cart);
    }
  };

  const clearCart = () => {
    saveCart([]);
  };

  const getCartCount = () => {
    const cart = getCart();
    return cart.reduce((sum, item) => sum + item.qty, 0);
  };

  const updateCartBadge = () => {
    const badges = document.querySelectorAll('#cart-count');
    const count = getCartCount();
    badges.forEach(badge => {
      badge.innerText = count;
      // Triggers animation if count changes
      badge.style.display = count > 0 ? 'inline-block' : 'none';
    });
  };

  // Automatically update on document ready
  document.addEventListener('DOMContentLoaded', updateCartBadge);

  return {
    getCart,
    addToCart,
    updateQuantity,
    clearCart,
    getCartCount,
    updateCartBadge
  };
})();
