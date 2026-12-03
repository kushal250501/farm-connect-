import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutGrid, Package, ShoppingBasket, UserCircle } from "lucide-react";
import { getCurrentProfile } from "@/lib/auth";
import { getProducerByProfileId } from "@/lib/data";
import FarmOnboardingGate from "@/components/dashboard/FarmOnboardingGate";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/dashboard/products", label: "Inventory", icon: Package },
  { href: "/dashboard/orders", label: "Orders", icon: ShoppingBasket },
  { href: "/dashboard/profile", label: "Profile", icon: UserCircle },
];

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const profile = await getCurrentProfile();

  if (!profile) redirect("/login?next=/dashboard");
  if (profile.role !== "farmer") redirect("/marketplace");

  const producer = await getProducerByProfileId(profile.id);
  if (!producer) {
    return <FarmOnboardingGate profileId={profile.id} />;
  }

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-[220px_1fr] lg:px-8">
      <aside className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-foreground"
          >
            <item.icon size={16} />
            {item.label}
          </Link>
        ))}
        <Link
          href="/marketplace"
          className="mt-2 flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground md:mt-auto"
        >
          Browse marketplace →
        </Link>
      </aside>
      <div>{children}</div>
    </div>
  );
}
