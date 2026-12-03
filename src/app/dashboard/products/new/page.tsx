import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getProducerByProfileId } from "@/lib/data";
import ProductForm from "@/components/dashboard/ProductForm";

export default async function NewProductPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/products/new");

  const producer = await getProducerByProfileId(user.id);
  if (!producer) redirect("/dashboard");

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold">Add a product</h1>
      <ProductForm producerId={producer.id} />
    </div>
  );
}
