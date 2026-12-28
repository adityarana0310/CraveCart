import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import Button from '../components/Button';
import { useToast } from './ToastContext';

const STORAGE_KEY = 'cravecart_cart_v1';
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { restaurantId: null, restaurantName: null, items: [] };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.items)) {
      return { restaurantId: null, restaurantName: null, items: [] };
    }
    return {
      restaurantId: parsed.restaurantId || null,
      restaurantName: parsed.restaurantName || null,
      items: parsed.items,
    };
  } catch {
    return { restaurantId: null, restaurantName: null, items: [] };
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadInitialCart);
  const [pendingDish, setPendingDish] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const addDishToCart = (dish, targetCart) => {
    const existing = targetCart.items.find((item) => item.id === dish.id);
    if (existing) {
      return {
        ...targetCart,
        items: targetCart.items.map((item) =>
          item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        ),
      };
    }
    return {
      restaurantId: dish.restaurantId,
      restaurantName: dish.restaurant,
      items: [
        ...targetCart.items,
        {
          id: dish.id,
          name: dish.name,
          pricePaise: dish.pricePaise,
          imageUrl: dish.imageUrl,
          isVeg: dish.isVeg,
          restaurantId: dish.restaurantId,
          restaurant: dish.restaurant,
          quantity: 1,
        },
      ],
    };
  };

  const addItem = (dish) => {
    if (
      cart.items.length > 0 &&
      cart.restaurantId &&
      dish.restaurantId &&
      cart.restaurantId !== dish.restaurantId
    ) {
      setPendingDish(dish);
      return;
    }
    setCart((prev) => addDishToCart(dish, prev));
    addToast(`Added ${dish.name} to cart`);
  };

  const confirmReplaceCart = () => {
    if (!pendingDish) return;
    setCart(
      addDishToCart(pendingDish, {
        restaurantId: pendingDish.restaurantId,
        restaurantName: pendingDish.restaurant,
        items: [],
      })
    );
    setPendingDish(null);
    addToast(`Cart updated with ${pendingDish.name}`);
  };

  const cancelReplaceCart = () => setPendingDish(null);

  const updateQuantity = (dishId, nextQty) => {
    setCart((prev) => {
      if (nextQty <= 0) {
        const items = prev.items.filter((item) => item.id !== dishId);
        return items.length === 0
          ? { restaurantId: null, restaurantName: null, items: [] }
          : { ...prev, items };
      }
      return {
        ...prev,
        items: prev.items.map((item) =>
          item.id === dishId ? { ...item, quantity: nextQty } : item
        ),
      };
    });
  };

  const removeItem = (dishId) => updateQuantity(dishId, 0);

  const clearCart = () =>
    setCart({ restaurantId: null, restaurantName: null, items: [] });

  const totals = useMemo(() => {
    const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalPaise = cart.items.reduce(
      (sum, item) => sum + item.pricePaise * item.quantity,
      0
    );
    const deliveryFeePaise =
      subtotalPaise === 0 ? 0 : subtotalPaise >= 29900 ? 0 : 4000;
    const taxPaise = Math.round(subtotalPaise * 0.05);
    const totalPaise = subtotalPaise + deliveryFeePaise + taxPaise;
    return { itemCount, subtotalPaise, deliveryFeePaise, taxPaise, totalPaise };
  }, [cart.items]);

  const value = {
    cart,
    ...totals,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}

      {/* Confirm before mixing restaurants */}
      {pendingDish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="replace-cart-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl">
            <h2
              id="replace-cart-title"
              className="text-lg font-extrabold text-primary"
            >
              Replace cart items?
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Your cart already has items from{' '}
              <span className="font-semibold text-text">
                {cart.restaurantName}
              </span>
              . Do you want to clear it and add{' '}
              <span className="font-semibold text-text">
                {pendingDish.name}
              </span>{' '}
              from{' '}
              <span className="font-semibold text-text">
                {pendingDish.restaurant}
              </span>
              ?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button variant="outline" size="sm" onClick={cancelReplaceCart}>
                Keep current
              </Button>
              <Button variant="primary" size="sm" onClick={confirmReplaceCart}>
                Replace cart
              </Button>
            </div>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}

