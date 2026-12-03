"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPriceEUR } from "@/lib/utils";
import Button from "@/components/ui/Button";

export default function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const closeCart = useCartStore((s) => s.closeCart);
  const lines = useCartStore((s) => s.lines);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const total = lines.reduce((sum, l) => sum + l.price_cents * l.quantity, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <button
        className="absolute inset-0 bg-black/65 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={closeCart}
        aria-label="Close cart"
      />

      <div className="absolute right-0 top-0 flex h-full w-full max-w-md animate-drawer-in flex-col border-l border-white/[0.08] bg-card/95 backdrop-blur-2xl shadow-soft-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Your Basket
            </h2>
            {lines.length > 0 && (
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                {lines.reduce((acc, l) => acc + l.quantity, 0)} items
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-muted-foreground hover:text-foreground hover:bg-white/[0.08] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] text-muted-foreground border border-white/[0.08]">
              <ShoppingBag size={30} />
            </div>
            <div>
              <p className="font-display text-xl font-semibold text-foreground">
                Your basket is empty
              </p>
              <p className="mt-2 text-sm text-muted-foreground max-w-xs">
                Explore organic Karnataka farms and add fresh harvest specialties to your order.
              </p>
            </div>
            <Button variant="outline" size="md" onClick={closeCart} className="mt-3">
              Explore marketplace
            </Button>
          </div>
        ) : (
          <>
            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="flex flex-col gap-4">
                {lines.map((line) => (
                  <div
                    key={line.product_id}
                    className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition-colors hover:border-white/[0.12] hover:bg-white/[0.04]"
                  >
                    <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl bg-muted/60">
                      {line.photo_url ? (
                        <Image
                          src={line.photo_url}
                          alt={line.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          No photo
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-base font-bold leading-snug text-foreground truncate">
                        {line.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {line.producer_name}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        {/* Stepper */}
                        <div className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.04] p-0.5">
                          <button
                            className="flex h-6.5 w-6.5 items-center justify-center rounded-md hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            onClick={() =>
                              setQuantity(line.product_id, line.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-foreground">
                            {line.quantity}
                          </span>
                          <button
                            className="flex h-6.5 w-6.5 items-center justify-center rounded-md hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            onClick={() =>
                              setQuantity(line.product_id, line.quantity + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* Price in Rupees */}
                        <span className="text-base font-bold text-foreground">
                          {formatPriceEUR(line.price_cents * line.quantity)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(line.product_id)}
                      className="ml-1 text-muted-foreground/60 hover:text-destructive transition-colors p-2 cursor-pointer"
                      aria-label={`Remove ${line.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sticky summary footer */}
            <div className="border-t border-white/[0.08] bg-card/90 p-6 backdrop-blur-md">
              <div className="mb-4 space-y-2 text-base">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-foreground font-bold text-lg">{formatPriceEUR(total)}</span>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-sm text-emerald-400 font-semibold">
                  <span>Direct farm payment</span>
                  <span>100% to Karnataka growers</span>
                </div>
              </div>

              <Link href="/cart" onClick={closeCart} className="block">
                <Button size="lg" className="w-full gap-2 shadow-glow text-base font-bold">
                  Proceed to checkout
                  <ArrowRight size={17} />
                </Button>
              </Link>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <Lock size={13} className="text-emerald-400" />
                Secure checkout &middot; Real-time inventory hold
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
