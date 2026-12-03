"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, MapPin, Plus, Sparkles } from "lucide-react";
import type { ProductWithProducer } from "@/types/domain";
import { formatPriceEUR } from "@/lib/utils";
import { formatDistance } from "@/lib/geolocation";
import { useCartStore } from "@/lib/cart-store";
import { useToastStore } from "@/lib/toast-store";
import { useSession } from "@/hooks/useSession";
import Badge from "@/components/ui/Badge";

export default function ProductCard({
  product,
  distanceKm,
}: {
  product: ProductWithProducer;
  distanceKm?: number;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.show);
  const { profile } = useSession();
  const isFarmer = profile?.role === "farmer";
  const outOfStock = product.stock_quantity <= 0;
  const lowStock = !outOfStock && product.stock_quantity <= 3;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-card/85 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-500/50 hover:shadow-soft-lg hover:bg-card-hover/95"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/60">
        {product.photo_url ? (
          <Image
            src={product.photo_url}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-106"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No photo available
          </div>
        )}

        {/* Ambient gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20 pointer-events-none" />

        {/* Badges on image */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5 z-10">
          {product.is_local_specialty && (
            <Badge variant="accent">
              <Sparkles size={12} className="text-amber-300" /> Must-try
            </Badge>
          )}
          {product.is_seasonal && (
            <Badge variant="default">Seasonal</Badge>
          )}
        </div>

        {/* Out of stock overlay */}
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/75 backdrop-blur-xs z-20">
            <span className="rounded-full border border-white/20 bg-black/70 px-4 py-1.5 text-xs font-semibold text-white">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4.5">
        <h3 className="font-display text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-emerald-400">
          {product.name}
        </h3>

        <p className="mt-1 text-sm font-medium text-muted-foreground line-clamp-1">
          {product.producer.farm_name}
        </p>

        {typeof distanceKm === "number" && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <MapPin size={13} /> {formatDistance(distanceKm)} away
          </p>
        )}

        <div className="mt-auto flex items-end justify-between pt-4 border-t border-white/[0.06]">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-foreground">
                {formatPriceEUR(product.price_cents)}
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                / {product.unit}
              </span>
            </div>
            {lowStock ? (
              <p className="mt-1 text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                Only {product.stock_quantity} left
              </p>
            ) : !outOfStock ? (
              <p className="mt-1 text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                In stock &middot; Fresh
              </p>
            ) : null}
          </div>

          {!isFarmer && (
            <button
              type="button"
              disabled={outOfStock}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addItem({
                  product_id: product.id,
                  producer_id: product.producer_id,
                  name: product.name,
                  unit: product.unit,
                  price_cents: product.price_cents,
                  photo_url: product.photo_url,
                  producer_name: product.producer.farm_name,
                });
                showToast(`Added ${product.name} to cart`, "success");
                openCart();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-black shadow-md transition-all duration-200 hover:scale-110 hover:bg-emerald-400 active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              aria-label={`Add ${product.name} to cart`}
              title="Add to cart"
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
