'use client';

import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  old_price?: number | null;
  quantity: number;
  image: string;
  slug: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (product: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

type SavedCart = Pick<CartStore, 'items'>;

function restoreItem(value: unknown): CartItem | null {
  if (!value || typeof value !== 'object') return null;

  const { id, name, price, old_price, image, slug, quantity } = value as Partial<CartItem>;
  if (typeof id !== 'string' || typeof name !== 'string' ||
      typeof price !== 'number' || !Number.isFinite(price) || price < 0 ||
      typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
    return null;
  }

  return {
    id,
    name,
    price,
    old_price: old_price === null || (typeof old_price === 'number' && Number.isFinite(old_price))
      ? old_price : undefined,
    image: typeof image === 'string' ? image : '',
    slug: typeof slug === 'string' ? slug : '',
    quantity,
  };
}

// Если браузер не разрешает доступ к localStorage, корзина работает в памяти.
const cartStorage: PersistStorage<SavedCart> = {
  getItem: name => {
    let value: string | null;
    try {
      value = window.localStorage.getItem(name);
    } catch (error) {
      console.warn('Не удалось восстановить корзину:', error);
      return null;
    }
    if (value === null) return null;

    let saved: { state?: { items?: unknown }; version?: number } | null;
    try {
      saved = JSON.parse(value);
    } catch {
      saved = null;
    }
    if (typeof saved?.version === 'number' && saved.version !== 0) return null;

    // В случае повреждения сохраняем пригодные товары и исправляем запись.
    const savedItems = saved?.state?.items;
    const items = Array.isArray(savedItems)
      ? savedItems.map(restoreItem).filter((item): item is CartItem => item !== null)
      : [];
    const restored = { state: { items }, version: 0 };
    if (JSON.stringify(savedItems) !== JSON.stringify(items)) {
      cartStorage.setItem(name, restored);
    }
    return restored;
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, JSON.stringify(value));
    } catch (error) {
      console.warn('Не удалось сохранить корзину:', error);
    }
  },
  removeItem: name => {
    try {
      window.localStorage.removeItem(name);
    } catch (error) {
      console.warn('Не удалось удалить сохранённую корзину:', error);
    }
  },
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: product => {
        const items = get().items;
        const existingItem = items.find(item => item.id === product.id);

        if (existingItem) {
          set({
            items: items.map(item =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + 1, old_price: product.old_price ?? item.old_price }
                : item
            ),
          });
        } else {
          set({ items: [...items, { ...product, quantity: 1 }] });
        }
      },
      removeItem: id => {
        set({ items: get().items.filter(item => item.id !== id) });
      },
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }

        set({
          items: get().items.map(item =>
            item.id === id ? { ...item, quantity } : item
          ),
        });
      },
      clearCart: () => {
        set({ items: [] });
      },
      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
      storage: typeof window === 'undefined' ? undefined : cartStorage,
      partialize: state => ({ items: state.items }),
    }
  )
);
