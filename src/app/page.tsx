import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
} from "lucide-react";
import Button from "@/components/ui/Button";
import SeasonalCarousel from "@/components/landing/SeasonalCarousel";
import ProductCard from "@/components/marketplace/ProductCard";
import { categoryImage } from "@/lib/category-images";
import { getLocalSpecialtyProducts, getSeasonalProducts } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { PRODUCT_CATEGORIES } from "@/types/domain";

export default async function HomePage() {
  const profile = await getCurrentProfile();
  if (profile?.role === "farmer") redirect("/dashboard");

  const [seasonal, specialties] = await Promise.all([
    getSeasonalProducts(8),
    getLocalSpecialtyProducts(),
  ]);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="relative flex min-h-[760px] items-end">
          <Image
            src="/images/hero/orchard-sunset.jpg"
            alt="Organic Karnataka farms at sunset"
            fill
            priority
            className="object-cover object-center"
          />
          {/* Layered cinematic overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/65 to-background/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/50 to-transparent" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 20% 70%, rgba(16,185,129,0.18) 0%, transparent 60%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-40 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              {/* Regional pill */}
              <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/35 bg-emerald-950/70 px-4 py-2 backdrop-blur-md">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-emerald-300">
                  Karnataka &middot; Organic Farm Terroir
                </span>
                <span className="text-white/25">|</span>
                <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                  Direct from Karnataka soil
                </span>
              </div>

              <h1 className="mt-7 font-display text-5xl font-normal italic leading-[1.12] text-foreground sm:text-7xl lg:text-8xl">
                Nothing stands between the soil and your table.
              </h1>

              <p className="mt-7 max-w-2xl text-lg sm:text-xl leading-relaxed text-foreground/85">
                A modern farm-to-table marketplace connecting independent orchardists, vegetable growers, and healthy drink makers across Karnataka directly with local buyers and travelers.
              </p>

              {/* Action buttons */}
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link href="/marketplace">
                  <Button size="lg" className="gap-2.5 shadow-glow text-base">
                    Enter the marketplace
                    <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button variant="outline" size="lg" className="text-base">
                    Sell your produce
                  </Button>
                </Link>
              </div>

              {/* Live status chips */}
              <div className="mt-14 flex flex-wrap items-center gap-8 border-t border-white/[0.08] pt-7 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="font-bold text-foreground">Verified Karnataka Farms</span> actively listing
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="font-bold text-foreground">Real-time</span> inventory sync
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="font-bold text-foreground">0% Middlemen</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 py-20 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {[
          {
            icon: ShieldCheck,
            title: "No middlemen",
            desc: "100% direct payment to Karnataka farmers who harvest fresh fruits, vegetables, and craft healthy drinks.",
            accent: "from-emerald-500/20 to-emerald-500/5",
            iconColor: "text-emerald-400",
          },
          {
            icon: Sparkles,
            title: "Real-time stock",
            desc: "Always see fresh, accurate availability synced directly with each farm's counter.",
            accent: "from-amber-500/20 to-amber-500/5",
            iconColor: "text-amber-400",
          },
          {
            icon: Truck,
            title: "Farm pickup or delivery",
            desc: "Choose convenient farm gate pickup or regional doorstep delivery by the grower.",
            accent: "from-emerald-500/20 to-emerald-500/5",
            iconColor: "text-emerald-400",
          },
          {
            icon: Compass,
            title: "Made for travelers",
            desc: "Exploring Karnataka's Western Ghats & countryside? Discover authentic local harvest on your route.",
            accent: "from-amber-500/20 to-amber-500/5",
            iconColor: "text-amber-400",
          },
        ].map(({ icon: Icon, title, desc, accent, iconColor }) => (
          <div
            key={title}
            className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-card/65 p-7 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-500/40 hover:bg-card-hover/85 hover:shadow-soft"
          >
            <div className={`mb-5 flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} ${iconColor} border border-white/[0.08] transition-transform duration-300 group-hover:scale-110`}>
              <Icon size={24} strokeWidth={2.2} />
            </div>
            <h3 className="font-display text-2xl font-semibold text-foreground">
              {title}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {desc}
            </p>
          </div>
        ))}
      </section>

      {/* Seasonal Highlights */}
      {seasonal.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-sm font-bold uppercase tracking-wider text-emerald-400">
                  Peak freshness &middot; Karnataka harvest
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-4xl italic sm:text-5xl text-foreground">
                Seasonal highlights
              </h2>
              <p className="mt-2 text-base text-muted-foreground max-w-2xl">
                What&apos;s at its best in Karnataka orchards and farms right now, freshly harvested by local producers.
              </p>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 text-base font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Browse all seasonal produce
              <ArrowRight size={17} />
            </Link>
          </div>
          <SeasonalCarousel products={seasonal} />
        </section>
      )}

      {/* Regional Traveler Teaser */}
      <section className="relative my-10 overflow-hidden border-y border-white/[0.08] bg-gradient-to-b from-card/85 via-card/50 to-background py-20">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 80% 30%, rgba(245,158,11,0.1), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/15 px-4 py-1.5 text-xs sm:text-sm font-semibold tracking-wide text-amber-300">
                <Compass size={15} /> Traveling through Coorg, Chikmagalur, Mysuru or Malnad?
              </span>
              <h2 className="mt-5 font-display text-4xl italic sm:text-5xl text-foreground">
                Must-try regional specialties
              </h2>
              <p className="mt-3 text-base sm:text-lg leading-relaxed text-muted-foreground">
                Skip mass-produced supermarket shelves — discover fresh Coorg oranges, Nanjangud bananas, Malnad detox elixirs, and heirloom vegetables directly from their growers.
              </p>
            </div>
            <Link href="/discover">
              <Button variant="secondary" size="lg" className="gap-2.5 text-base">
                <Sparkles size={17} className="text-amber-400" />
                Explore all specialties
              </Button>
            </Link>
          </div>

          {specialties.length > 0 ? (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {specialties.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="relative h-72 overflow-hidden rounded-3xl border border-white/[0.08]">
              <Image
                src="/images/hero/market-stall.jpg"
                alt="Local organic farm stall"
                fill
                className="object-cover"
              />
            </div>
          )}
        </div>
      </section>

      {/* Browse by Category */}
      <section className="mx-auto w-full max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="font-display text-4xl italic sm:text-5xl text-foreground">
              Browse by harvest category
            </h2>
            <p className="mt-2 text-base text-muted-foreground">
              Fresh farm fruits, crisp local vegetables, and artisanal healthy fruit &amp; vegetable drinks.
            </p>
          </div>
          <Link
            href="/marketplace"
            className="hidden text-base font-bold text-emerald-400 hover:text-emerald-300 sm:block"
          >
            All categories &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {PRODUCT_CATEGORIES.map((c) => (
            <Link
              key={c.value}
              href={`/marketplace?category=${c.value}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/[0.08] bg-card/65 transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-500/40 hover:shadow-soft"
            >
              <Image
                src={categoryImage(c.value)}
                alt={c.label}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-108"
                sizes="(min-width: 640px) 33vw, 100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="font-display text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {c.label}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Producer CTA Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950 via-emerald-900/65 to-card px-6 py-20 text-center sm:px-16 shadow-soft-lg">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 0%, rgba(16,185,129,0.25), transparent 70%)",
            }}
          />
          <span className="relative inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-4 py-1.5 text-xs sm:text-sm font-semibold text-emerald-300">
            <Sprout size={15} /> For Karnataka Farmers &amp; Drink Makers
          </span>
          <h2 className="relative mt-5 font-display text-4xl italic sm:text-5xl text-foreground">
            Are you a Karnataka farmer or grower?
          </h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-foreground/85">
            List your harvest in minutes, manage stock with live counters, and connect directly with thousands of conscious buyers and travelers across Karnataka.
          </p>
          <div className="relative mt-10 flex flex-wrap justify-center gap-4.5">
            <Link href="/signup">
              <Button
                size="lg"
                className="bg-white text-black hover:bg-white/95 shadow-xl text-base font-bold"
              >
                Create farmer account
                <ArrowRight size={18} />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="text-base font-semibold">
                Farmer dashboard login
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
