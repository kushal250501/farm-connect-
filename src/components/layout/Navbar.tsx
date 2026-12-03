"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutGrid,
  Leaf,
  Menu,
  Package,
  ShoppingBasket,
  ShoppingCart,
  UserCircle,
  X,
} from "lucide-react";
import { useSession } from "@/hooks/useSession";
import { useCartStore } from "@/lib/cart-store";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const buyerLinks = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/discover", label: "Discover Specialties" },
  { href: "/map", label: "Producer Map" },
];

const farmerLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/dashboard/products", label: "Inventory", icon: Package },
  { href: "/dashboard/orders", label: "Orders", icon: ShoppingBasket },
  { href: "/dashboard/profile", label: "Profile", icon: UserCircle },
];

export default function Navbar() {
  const { user, profile, loading } = useSession();
  const isFarmer = profile?.role === "farmer";
  const itemCount = useCartStore((s) =>
    s.lines.reduce((sum, l) => sum + l.quantity, 0)
  );
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-3 shrink-0">
          <span className="flex h-10.5 w-10.5 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-black shadow-[0_0_18px_rgba(16,185,129,0.38)] transition-transform duration-300 group-hover:scale-105">
            <Leaf size={20} strokeWidth={2.5} />
          </span>
          <div className="flex flex-col">
            <span className="font-display text-2xl font-bold tracking-tight text-foreground group-hover:text-emerald-400 transition-colors">
              farm-connect
            </span>
            <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold -mt-0.5">
              Karnataka &middot; Direct Farm Harvest
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 backdrop-blur-md">
          {!loading && isFarmer
            ? farmerLinks.map((l) => {
                const isActive = pathname === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-emerald-500/20 text-emerald-300 font-semibold shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
                    )}
                  >
                    <l.icon size={15} />
                    {l.label}
                  </Link>
                );
              })
            : buyerLinks.map((l) => {
                const isActive = pathname === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={cn(
                      "rounded-full px-4.5 py-1.5 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-emerald-500/20 text-emerald-300 font-semibold shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
                    )}
                  >
                    {l.label}
                  </Link>
                );
              })}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3.5">
          {!loading && user && !isFarmer && (
            <Link
              href="/orders"
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                pathname === "/orders"
                  ? "text-emerald-400 bg-white/[0.06]"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              My orders
            </Link>
          )}

          {!loading && !isFarmer && (
            <button
              onClick={() => useCartStore.getState().openCart()}
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-foreground hover:bg-white/[0.08] hover:border-emerald-500/40 hover:text-emerald-400 transition-all duration-200 cursor-pointer"
              aria-label="Open cart"
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-1.5 text-xs font-bold text-black shadow-[0_0_12px_rgba(245,158,11,0.5)] animate-pulse-glow">
                  {itemCount}
                </span>
              )}
            </button>
          )}

          {!loading && !user && (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.05] transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-2.5 text-sm font-semibold text-black shadow-soft hover:from-emerald-400 hover:to-emerald-500 hover:shadow-glow hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                Sell / Buy
              </Link>
            </div>
          )}

          {!loading && user && (
            <button
              onClick={handleSignOut}
              className="rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
            >
              Sign out
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 md:hidden">
          {!loading && !isFarmer && (
            <button
              onClick={() => useCartStore.getState().openCart()}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]"
              aria-label="Open cart"
            >
              <ShoppingCart size={18} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-black">
                  {itemCount}
                </span>
              )}
            </button>
          )}
          <button
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-foreground hover:bg-white/[0.08]"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-[max-height] duration-300 border-t border-white/[0.08] bg-background/98 backdrop-blur-2xl",
          open ? "max-h-96" : "max-h-0 border-t-0"
        )}
      >
        <div className="flex flex-col gap-2 px-5 py-5">
          {!loading && isFarmer
            ? farmerLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium hover:bg-white/[0.06] text-foreground"
                >
                  <l.icon size={18} className="text-emerald-400" />
                  {l.label}
                </Link>
              ))
            : buyerLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-base font-medium hover:bg-white/[0.06] text-foreground"
                >
                  {l.label}
                </Link>
              ))}

          {!loading && isFarmer && (
            <Link
              href="/marketplace"
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-emerald-400 hover:bg-white/[0.06]"
            >
              Browse marketplace →
            </Link>
          )}

          {!loading && user && !isFarmer && (
            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-base font-medium hover:bg-white/[0.06] text-foreground"
            >
              My orders
            </Link>
          )}

          {!loading && !user && (
            <div className="mt-3 flex flex-col gap-2.5 pt-3 border-t border-white/[0.08]">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-center text-base font-medium border border-white/10 hover:bg-white/[0.06]"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-3 text-center text-base font-semibold text-black shadow-soft"
              >
                Sign up
              </Link>
            </div>
          )}

          {!loading && user && (
            <button
              onClick={handleSignOut}
              className="mt-2 text-left rounded-xl px-4 py-3 text-base font-medium text-destructive hover:bg-destructive/10"
            >
              Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
