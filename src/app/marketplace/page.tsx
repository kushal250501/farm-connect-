import type { Metadata } from "next";
import MarketplaceClient from "@/components/marketplace/MarketplaceClient";
import { getAllProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Marketplace — farm-connect Karnataka",
  description:
    "Browse fresh fruits, vegetables, and healthy drinks from independent growers across Karnataka, with real-time stock.",
};

export default async function MarketplacePage({
  searchParams,
}: PageProps<"/marketplace">) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "";
  const search = typeof params.q === "string" ? params.q : "";
  const products = await getAllProducts();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="font-display text-4xl font-bold italic sm:text-5xl text-foreground">
          Karnataka Farm Harvest
        </h1>
        <p className="mt-2.5 text-base sm:text-lg text-muted-foreground">
          Fresh fruits, crisp vegetables, and healthy natural drinks from independent farms across Karnataka — updated in real time.
        </p>
      </div>
      <MarketplaceClient
        products={products}
        initialCategory={category}
        initialSearch={search}
      />
    </div>
  );
}
