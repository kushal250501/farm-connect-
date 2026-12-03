import type { ProductWithProducer } from "@/types/domain";
import ProductCard from "@/components/marketplace/ProductCard";

export default function SeasonalCarousel({
  products,
}: {
  products: ProductWithProducer[];
}) {
  if (products.length === 0) return null;

  return (
    <div className="scroll-snap-x flex gap-4 overflow-x-auto pb-4">
      {products.map((p) => (
        <div key={p.id} className="scroll-snap-item w-64 shrink-0">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}
