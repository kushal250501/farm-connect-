import Image from "next/image";
import { Compass, Sparkles } from "lucide-react";
import { getLocalSpecialtyProducts } from "@/lib/data";
import ProductCard from "@/components/marketplace/ProductCard";
import { FloatingImageStrip } from "@/components/shared/FloatingImages";
import { HERO_FLOATING_IMAGES } from "@/lib/category-images";

export const metadata = {
  title: "Discover Karnataka Farm Specialties — farm-connect",
  description:
    "Skip the supermarket. Discover heritage Coorg citrus, Nanjangud bananas, Malnad organic greens, and fresh healthy drinks across Karnataka.",
};

export default async function DiscoverPage() {
  const products = await getLocalSpecialtyProducts();

  const byCategory = products.reduce<Record<string, typeof products>>(
    (acc, p) => {
      (acc[p.category] ??= []).push(p);
      return acc;
    },
    {}
  );

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.08]">
        <div className="absolute inset-0">
          <Image
            src="/images/hero/orchard-sunset.jpg"
            alt="Karnataka orchards and farms"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/88 to-background" />
        </div>
        <div className="relative mx-auto max-w-5xl px-4 py-28 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/15 px-4 py-1.5 text-xs sm:text-sm font-semibold tracking-wide text-amber-300 shadow-glow-amber">
            <Sparkles size={15} className="text-amber-400" /> Curated Karnataka Farm Terroir
          </span>
          <h1 className="mt-7 font-display text-5xl italic leading-tight text-foreground sm:text-6xl lg:text-7xl">
            Skip the supermarket. Taste what local growers cherish.
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg sm:text-xl leading-relaxed text-foreground/85">
            Every product below is a flagship specialty hand-flagged by its producer — Coorg oranges, Nanjangud bananas, Western Ghats botanical tonics, and crisp Malnad vegetables — worth an intentional detour on your journey through Karnataka.
          </p>
        </div>
        <FloatingImageStrip images={HERO_FLOATING_IMAGES} />
      </section>

      {/* Specialties catalog */}
      <section className="mx-auto w-full max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-card/40 py-24 px-6 text-center">
            <p className="text-base text-muted-foreground">
              No specialties flagged yet — check back soon as farmers update their seasonal selections.
            </p>
          </div>
        ) : (
          Object.entries(byCategory).map(([category, items]) => (
            <div key={category} className="mb-16">
              <div className="mb-8 flex items-center gap-3.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <h2 className="font-display text-3xl italic capitalize text-foreground sm:text-4xl">
                  {category}
                </h2>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs sm:text-sm text-muted-foreground font-semibold">
                  {items.length} {items.length === 1 ? "specialty" : "specialties"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
