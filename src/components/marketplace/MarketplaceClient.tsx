"use client";

import { useMemo, useState } from "react";
import { LocateFixed, Navigation, RotateCcw, Search, X } from "lucide-react";
import type { ProductWithProducer, ProductCategory } from "@/types/domain";
import { PRODUCT_CATEGORIES } from "@/types/domain";
import { distanceKm } from "@/lib/geolocation";
import { useGeolocation } from "@/hooks/useGeolocation";
import { cn } from "@/lib/utils";
import ProductCard from "@/components/marketplace/ProductCard";
import { FloatingImageStrip } from "@/components/shared/FloatingImages";
import { HERO_FLOATING_IMAGES, categoryImage } from "@/lib/category-images";
import Button from "@/components/ui/Button";

type SortMode = "newest" | "distance";

export default function MarketplaceClient({
  products,
  initialCategory,
  initialSearch = "",
}: {
  products: ProductWithProducer[];
  initialCategory: string;
  initialSearch?: string;
}) {
  const [category, setCategory] = useState<ProductCategory | "">(
    (initialCategory as ProductCategory) || ""
  );
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState<SortMode>("newest");
  const geo = useGeolocation();

  const filtered = useMemo(() => {
    let list = products;
    if (category) list = list.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.producer.farm_name.toLowerCase().includes(q)
      );
    }
    if (sort === "distance" && geo.location) {
      list = [...list].sort(
        (a, b) =>
          distanceKm(geo.location!, { lat: a.producer.lat, lng: a.producer.lng }) -
          distanceKm(geo.location!, { lat: b.producer.lat, lng: b.producer.lng })
      );
    }
    return list;
  }, [products, category, search, sort, geo.location]);

  return (
    <div>
      {category && (
        <div className="mb-10">
          <FloatingImageStrip
            images={[
              {
                src: categoryImage(category),
                alt: PRODUCT_CATEGORIES.find((c) => c.value === category)!.label,
              },
              ...HERO_FLOATING_IMAGES.filter(
                (img) => img.src !== categoryImage(category)
              ),
            ]}
          />
        </div>
      )}

      {/* Search and Sort Toolbar */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-lg">
          <Search
            size={19}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Coorg honey, Nilgiri cheese, Kashmiri walnuts, fresh berries..."
            className="input pl-11 pr-10 text-base"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer p-1"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant={sort === "distance" ? "primary" : "outline"}
            size="md"
            onClick={() => {
              setSort(sort === "distance" ? "newest" : "distance");
              if (!geo.location) geo.request();
            }}
            className="rounded-full gap-2 text-sm"
          >
            <LocateFixed size={16} className={geo.loading ? "animate-spin" : ""} />
            {geo.loading
              ? "Locating nearby..."
              : sort === "distance"
              ? "Sorted by distance"
              : "Sort: Nearest farms first"}
          </Button>

          {(category || search || sort === "distance") && (
            <button
              onClick={() => {
                setCategory("");
                setSearch("");
                setSort("newest");
              }}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 transition-colors cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          )}
        </div>
      </div>

      {geo.error && sort === "distance" && (
        <div className="mb-5 rounded-2xl border border-destructive/25 bg-destructive/10 px-5 py-3 text-sm text-destructive">
          {geo.error}
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="mb-10 flex items-center gap-2.5 overflow-x-auto pb-2.5 scrollbar-none">
        <button
          onClick={() => setCategory("")}
          className={cn(
            "rounded-full px-5 py-2 text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer",
            category === ""
              ? "bg-emerald-500 text-black shadow-glow"
              : "border border-white/10 bg-white/[0.03] text-muted-foreground hover:text-foreground hover:bg-white/[0.08]"
          )}
        >
          All produce ({products.length})
        </button>
        {PRODUCT_CATEGORIES.map((c) => {
          const count = products.filter((p) => p.category === c.value).length;
          const isSelected = category === c.value;
          return (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer",
                isSelected
                  ? "bg-emerald-500 text-black shadow-glow"
                  : "border border-white/10 bg-white/[0.03] text-muted-foreground hover:text-foreground hover:bg-white/[0.08]"
              )}
            >
              {c.label} {count > 0 && <span className="opacity-70">({count})</span>}
            </button>
          );
        })}
      </div>

      {/* Product Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-card/40 py-24 px-6 text-center backdrop-blur-sm">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] text-muted-foreground border border-white/[0.08]">
            <Search size={28} />
          </div>
          <h3 className="font-display text-2xl font-semibold text-foreground">
            No products found
          </h3>
          <p className="mt-2 max-w-md text-base text-muted-foreground">
            {search
              ? `No items match "${search}". Try searching for another farm, fruit, or specialty.`
              : "No items found in this harvest category currently."}
          </p>
          <Button
            variant="outline"
            size="md"
            onClick={() => {
              setCategory("");
              setSearch("");
            }}
            className="mt-7 gap-2 text-sm"
          >
            <RotateCcw size={15} /> Clear filters
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-5 flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Showing <strong className="text-foreground font-bold">{filtered.length}</strong> {filtered.length === 1 ? "product" : "products"} from Karnataka farms
            </span>
            {sort === "distance" && geo.location && (
              <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                <Navigation size={13} /> Distance calculated from your GPS coordinates
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                distanceKm={
                  geo.location
                    ? distanceKm(geo.location, {
                        lat: p.producer.lat,
                        lng: p.producer.lng,
                      })
                    : undefined
                }
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
