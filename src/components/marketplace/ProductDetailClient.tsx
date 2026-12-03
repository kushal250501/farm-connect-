"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Map as MapIcon,
  MapPin,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import type { ProductWithProducer } from "@/types/domain";
import { createClient } from "@/lib/supabase/client";
import { formatPriceEUR, formatProducerAddress } from "@/lib/utils";
import { useCartStore } from "@/lib/cart-store";
import { useToastStore } from "@/lib/toast-store";
import { useSession } from "@/hooks/useSession";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

export default function ProductDetailClient({
  product: initialProduct,
}: {
  product: ProductWithProducer;
}) {
  const router = useRouter();
  const [stock, setStock] = useState(initialProduct.stock_quantity);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.show);
  const { profile } = useSession();
  const isFarmer = profile?.role === "farmer";
  const isOwnProduct = profile?.id === initialProduct.producer.profile_id;

  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }
    const supabase = createClient();
    const channel = supabase
      .channel(`product-${initialProduct.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "products",
          filter: `id=eq.${initialProduct.id}`,
        },
        (payload) => {
          const next = payload.new as { stock_quantity: number };
          setStock(next.stock_quantity);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [initialProduct.id]);

  const outOfStock = stock <= 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <button
        onClick={() => router.back()}
        className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.08] transition-all cursor-pointer"
      >
        <ArrowLeft size={16} /> Back to marketplace
      </button>

      <div className="grid grid-cols-1 gap-14 lg:grid-cols-2 lg:items-start">
        {/* Product photo presentation */}
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/[0.08] bg-card shadow-soft-lg">
          {initialProduct.photo_url ? (
            <Image
              src={initialProduct.photo_url}
              alt={initialProduct.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-base text-muted-foreground">
              No photo available
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Product details */}
        <div className="flex flex-col">
          <div className="mb-3.5 flex flex-wrap gap-2">
            {initialProduct.is_local_specialty && (
              <Badge variant="accent">
                <Sparkles size={13} className="text-amber-400" /> Must-try specialty
              </Badge>
            )}
            {initialProduct.is_seasonal && (
              <Badge variant="default">Seasonal Harvest</Badge>
            )}
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs text-muted-foreground capitalize font-semibold">
              {initialProduct.category}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            {initialProduct.name}
          </h1>

          <Link
            href={`/map?producer=${initialProduct.producer.id}`}
            className="mt-3.5 inline-flex items-center gap-2 text-base font-semibold text-emerald-400 hover:text-emerald-300 transition-colors w-fit"
          >
            <MapPin size={17} /> {initialProduct.producer.farm_name}
            {initialProduct.producer.town && (
              <span className="text-muted-foreground font-normal">
                &middot; {initialProduct.producer.town}
              </span>
            )}
          </Link>

          <p className="mt-6 text-lg leading-relaxed text-foreground/85">
            {initialProduct.description ||
              `Fresh ${initialProduct.category} harvested and crafted by ${initialProduct.producer.farm_name} in Karnataka.`}
          </p>

          {/* Pricing & Stock Card */}
          <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 backdrop-blur-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold text-foreground">
                  {formatPriceEUR(initialProduct.price_cents)}
                </span>
                <span className="text-base text-muted-foreground font-medium">
                  / {initialProduct.unit}
                </span>
              </div>

              {/* Stock status pill */}
              <div>
                {outOfStock ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-3.5 py-1.5 text-xs font-bold text-destructive">
                    <span className="h-2 w-2 rounded-full bg-destructive" />
                    Currently sold out
                  </span>
                ) : stock <= 3 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold text-amber-300">
                    <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                    Only {stock} remaining
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {stock} available &middot; Live Sync
                  </span>
                )}
              </div>
            </div>

            {/* Ordering controls */}
            {isFarmer ? (
              <div className="mt-7 pt-6 border-t border-white/[0.06]">
                {isOwnProduct ? (
                  <Link href={`/dashboard/products/${initialProduct.id}/edit`}>
                    <Button variant="outline" size="lg" className="w-full gap-2">
                      <Pencil size={16} /> Manage this listing in inventory
                    </Button>
                  </Link>
                ) : (
                  <p className="rounded-xl bg-white/[0.04] p-4 text-sm text-muted-foreground text-center">
                    Farmer accounts browse the catalog. Log in as a buyer to purchase items.
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-6 border-t border-white/[0.06]">
                {/* Stepper */}
                <div className="flex items-center justify-between sm:justify-start rounded-xl border border-white/10 bg-white/[0.04] p-1.5">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-14 text-center text-base font-bold text-foreground">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                    disabled={quantity >= stock}
                    className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <Button
                  size="lg"
                  disabled={outOfStock}
                  onClick={() => {
                    addItem(
                      {
                        product_id: initialProduct.id,
                        producer_id: initialProduct.producer_id,
                        name: initialProduct.name,
                        unit: initialProduct.unit,
                        price_cents: initialProduct.price_cents,
                        photo_url: initialProduct.photo_url,
                        producer_name: initialProduct.producer.farm_name,
                      },
                      quantity
                    );
                    showToast(`Added ${quantity} × ${initialProduct.name} to cart`, "success");
                    openCart();
                  }}
                  className="flex-1 shadow-glow gap-2.5 text-base font-bold"
                >
                  <ShoppingCart size={18} />
                  Add to basket &middot; {formatPriceEUR(initialProduct.price_cents * quantity)}
                </Button>
              </div>
            )}
          </div>

          {/* Producer bio and terroir badge */}
          <div className="mt-9 rounded-2xl border border-white/[0.08] bg-card/65 p-7 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldCheck size={18} />
              </span>
              <h2 className="font-display text-xl font-bold text-foreground">
                About {initialProduct.producer.farm_name}
              </h2>
            </div>
            <p className="mt-3.5 text-base leading-relaxed text-muted-foreground">
              {initialProduct.producer.bio ||
                `A passionate Karnataka grower and producer cultivating near ${formatProducerAddress(initialProduct.producer)}.`}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4 text-sm text-muted-foreground">
              <span>{formatProducerAddress(initialProduct.producer)}</span>
              <Link
                href={`/map?producer=${initialProduct.producer.id}`}
                className="text-emerald-400 hover:underline inline-flex items-center gap-1.5 font-semibold"
              >
                <MapIcon size={14} /> View on producer map
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
