import Link from "next/link";
import { Heart, Leaf, MapPin, Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-background/95 backdrop-blur-xl mt-28">
      {/* Ambient gradient line */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-emerald-500/35 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4 lg:gap-14">
          {/* Brand & mission */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-black shadow-[0_0_16px_rgba(16,185,129,0.3)]">
                <Leaf size={20} strokeWidth={2.5} />
              </span>
              <span className="font-display text-2xl font-bold tracking-tight text-foreground">
                farm-connect
              </span>
            </Link>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
              A farm-to-table marketplace connecting independent farmers, orchardists, and vegetable growers across Karnataka directly with local buyers and travelers — authentic food, zero middlemen, real-time stock.
            </p>
            <div className="mt-5 flex items-center gap-2 text-sm text-emerald-400 font-semibold">
              <MapPin size={16} />
              <span>Coorg &middot; Chikmagalur &middot; Mysuru &middot; Malnad &middot; Hassan, Karnataka</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Explore
            </h4>
            <ul className="mt-5 space-y-3 text-base text-muted-foreground">
              <li>
                <Link href="/marketplace" className="hover:text-emerald-400 transition-colors">
                  Marketplace catalog
                </Link>
              </li>
              <li>
                <Link href="/discover" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <Sparkles size={15} className="text-amber-400" />
                  Must-try specialties
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-emerald-400 transition-colors">
                  Interactive producer map
                </Link>
              </li>
            </ul>
          </div>

          {/* Producers */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
              For Farmers
            </h4>
            <ul className="mt-5 space-y-3 text-base text-muted-foreground">
              <li>
                <Link href="/signup" className="hover:text-emerald-400 transition-colors">
                  Join as a producer
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-emerald-400 transition-colors">
                  Farmer dashboard
                </Link>
              </li>
              <li>
                <span className="inline-block mt-1 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 font-medium">
                  Direct UPI / Stripe payout
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} farm-connect Karnataka. Empowering Karnataka growers and agricultural artisans.
          </p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            From Karnataka Soil to Table with <Heart size={14} className="text-emerald-400 fill-emerald-400" /> in Karnataka
          </p>
        </div>
      </div>
    </footer>
  );
}
