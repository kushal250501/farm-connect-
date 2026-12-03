import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getProducerByProfileId,
  getProductsByProducer,
  getStockMovementsForProducer,
} from "@/lib/data";
import Button from "@/components/ui/Button";
import ProductsTable from "@/components/dashboard/ProductsTable";
import StockActivityLog from "@/components/dashboard/StockActivityLog";

export default async function DashboardProductsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/products");

  const producer = await getProducerByProfileId(user.id);
  if (!producer) return null;

  const [products, movements] = await Promise.all([
    getProductsByProducer(producer.id),
    getStockMovementsForProducer(producer.id),
  ]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Inventory</h1>
        <Link href="/dashboard/products/new">
          <Button>
            <Plus size={16} /> Add product
          </Button>
        </Link>
      </div>
      <ProductsTable initialProducts={products} />

      <h2 className="mb-4 mt-10 font-display text-lg font-semibold">
        Recent activity
      </h2>
      <StockActivityLog movements={movements as never} />
    </div>
  );
}
