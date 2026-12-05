import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { ProductWithDetails } from '../types/database';

export interface BagItem {
  id: string;
  slug: string;
  name: string;
  price_cents: number;
  image_url: string | null;
  size_measurements: string;
  condition: string;
  weight_grams: number;
  box_size: ProductWithDetails['box_size'];
}

interface BagContextValue {
  items: BagItem[];
  isOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  addItem: (product: ProductWithDetails) => { added: boolean; message: string };
  removeItem: (productId: string) => void;
  clearBag: () => void;
  hasItem: (productId: string) => boolean;
  subtotalCents: number;
}

const STORAGE_KEY = 'foundly_bag_v1';
const BagContext = createContext<BagContextValue | undefined>(undefined);

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BagItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignora erro de armazenamento em navegação privada restrita
    }
  }, [items]);

  const addItem = (product: ProductWithDetails) => {
    if (product.status !== 'disponivel') {
      return {
        added: false,
        message: 'Esta peça única não está mais disponível no momento.',
      };
    }

    if (items.some((item) => item.id === product.id)) {
      setIsOpen(true);
      return {
        added: false,
        message: 'Esta peça única já está na sua sacola.',
      };
    }

    const nextItem: BagItem = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      price_cents: product.price_cents,
      image_url: product.images[0]?.public_url ?? null,
      size_measurements: product.size_measurements,
      condition: product.condition,
      weight_grams: product.weight_grams,
      box_size: product.box_size,
    };

    setItems((prev) => [...prev, nextItem]);
    setIsOpen(true);
    return {
      added: true,
      message: 'Peça adicionada à sua sacola.',
    };
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearBag = () => setItems([]);
  const hasItem = (productId: string) => items.some((item) => item.id === productId);
  const subtotalCents = items.reduce((acc, item) => acc + item.price_cents, 0);

  return (
    <BagContext.Provider
      value={{
        items,
        isOpen,
        openBag: () => setIsOpen(true),
        closeBag: () => setIsOpen(false),
        addItem,
        removeItem,
        clearBag,
        hasItem,
        subtotalCents,
      }}
    >
      {children}
    </BagContext.Provider>
  );
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) {
    throw new Error('useBag deve ser usado dentro de BagProvider');
  }
  return ctx;
}
