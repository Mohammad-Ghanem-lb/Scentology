import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "scentology_cart_v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [items]);

  const addToCart = (perfume, quantity = 1) => {
    const id = perfume.products_id ?? perfume.id;
    if (!id) return;

    const qtyToAdd = Math.max(1, Number(quantity) || 1);

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => (item.products_id ?? item.id) === id
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + qtyToAdd,
        };
        return updated;
      }

      return [
        ...prev,
        {
          products_id: id,
          products_name: perfume.products_name || perfume.name,
          price: Number(perfume.price) || 0,
          image_url: perfume.image_url || perfume.image || "",
          quantity: qtyToAdd,
        },
      ];
    });
  };

  const updateQuantity = (id, quantity) => {
    const nextQty = Number(quantity) || 0;
    if (nextQty <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        (item.products_id ?? item.id) === id
          ? { ...item, quantity: nextQty }
          : item
      )
    );
  };

  const removeFromCart = (id) => {
    setItems((prev) =>
      prev.filter((item) => (item.products_id ?? item.id) !== id)
    );
  };

  const clearCart = () => setItems([]);

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0
    );
    return { itemCount, subtotal };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        itemCount: totals.itemCount,
        subtotal: totals.subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}