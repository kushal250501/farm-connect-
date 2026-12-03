import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine, FulfillmentType } from "@/types/domain";

interface ProducerFulfillment {
  type: FulfillmentType;
  notes: string;
}

interface CartState {
  lines: CartLine[];
  fulfillmentByProducer: Record<string, ProducerFulfillment>;
  isOpen: boolean;
  addItem: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  setFulfillment: (producerId: string, fulfillment: ProducerFulfillment) => void;
  clear: () => void;
  totalCents: () => number;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      fulfillmentByProducer: {},
      isOpen: false,
      addItem: (line, quantity = 1) => {
        set((state) => {
          const existing = state.lines.find(
            (l) => l.product_id === line.product_id
          );
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.product_id === line.product_id
                  ? { ...l, quantity: l.quantity + quantity }
                  : l
              ),
            };
          }
          return { lines: [...state.lines, { ...line, quantity }] };
        });
      },
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      removeItem: (productId) => {
        set((state) => ({
          lines: state.lines.filter((l) => l.product_id !== productId),
        }));
      },
      setQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          lines: state.lines.map((l) =>
            l.product_id === productId ? { ...l, quantity } : l
          ),
        }));
      },
      setFulfillment: (producerId, fulfillment) => {
        set((state) => ({
          fulfillmentByProducer: {
            ...state.fulfillmentByProducer,
            [producerId]: fulfillment,
          },
        }));
      },
      clear: () => set({ lines: [], fulfillmentByProducer: {} }),
      totalCents: () =>
        get().lines.reduce((sum, l) => sum + l.price_cents * l.quantity, 0),
    }),
    {
      name: "farm-connect-cart",
      partialize: (state) => ({
        lines: state.lines,
        fulfillmentByProducer: state.fulfillmentByProducer,
      }),
    }
  )
);
