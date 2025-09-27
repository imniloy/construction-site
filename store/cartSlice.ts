import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Helper to get the cart key
const getCartKey = (userId: number | null) => `cart-${userId ?? "guest"}`;

// Save cart to localStorage
const saveCart = (userId: number | null, cart: CartItem[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(getCartKey(userId), JSON.stringify(cart));
  }
};

// Load cart from localStorage
const loadCart = (userId: number | null): CartItem[] => {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(getCartKey(userId));
    return data ? JSON.parse(data) : [];
  }
  return [];
};

export interface CartItem {
  productId: number;
  quantity: number;
  title?: string;
  price?: number;
  image?: string;
  shopId: number;
  conversationId?: number;
  store?: {
    id: number;
    name: string;
    ownerId: number;
    ownerType: string;
  };
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(
      state,
      action: PayloadAction<{ userId: number | null; item: CartItem }>
    ) {
      const { userId, item } = action.payload;

      const isEmpty = state.items.length === 0;
      const isSameShop =
        isEmpty || state.items.every((i) => i.shopId === item.shopId);

      if (!isSameShop) {
        // ❌ Prevent adding items from a different shop
        console.warn("Cannot add items from different shops.");
        // Optionally show a UI message instead of just logging
        return;
      }

      const existing = state.items.find((i) => i.productId === item.productId);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        state.items.push(item);
      }

      saveCart(userId, state.items);
    },
    removeFromCart(
      state,
      action: PayloadAction<{ userId: number | null; productId: number }>
    ) {
      const { userId, productId } = action.payload;
      state.items = state.items.filter((item) => item.productId !== productId);
      saveCart(userId, state.items);
    },

    syncCartFromStorage(
      state,
      action: PayloadAction<{ userId: number | null }>
    ) {
      const { userId } = action.payload;
      state.items = loadCart(userId);
    },

    clearCart(state, action: PayloadAction<{ userId: number | null }>) {
      const { userId } = action.payload;
      state.items = [];
      if (typeof window !== "undefined") {
        localStorage.removeItem(getCartKey(userId));
      }
    },

    updateCartItemConversation(
      state,
      action: PayloadAction<{
        userId: number | null;
        productId: number;
        conversationId: number;
      }>
    ) {
      const { userId, productId, conversationId } = action.payload;
      const item = state.items.find((i) => i.productId === productId);
      if (item) {
        item.conversationId = conversationId;
        saveCart(userId, state.items);
      }
    },
    increaseQuantity(
      state,
      action: PayloadAction<{ userId: number | null; productId: number }>
    ) {
      const { userId, productId } = action.payload;
      const item = state.items.find((i) => i.productId === productId);
      if (item) {
        item.quantity += 1;
        saveCart(userId, state.items);
      }
    },

    decreaseQuantity(
      state,
      action: PayloadAction<{ userId: number | null; productId: number }>
    ) {
      const { userId, productId } = action.payload;
      const item = state.items.find((i) => i.productId === productId);
      if (item && item.quantity > 1) {
        item.quantity -= 1;
        saveCart(userId, state.items);
      }
    },
  },
});

// ✅ Export actions
export const {
  syncCartFromStorage,
  updateCartItemConversation,
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
