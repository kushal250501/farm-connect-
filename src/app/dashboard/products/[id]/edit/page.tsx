import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getProducerByProfileId, getProductById } from "@/lib/data";
import ProductForm from "@/components/dashboard/ProductForm";

export default async function EditProductPage({
  params,
}: PageProps<"/dashboard/products/[id]/edit">) {
  const { id } = await params;

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/dashboard/products/${id}/edit`);

  const producer = await getProducerByProfileId(user.id);
  if (!producer) redirect("/dashboard");

  const product = await getProductById(id);
  if (!product || product.producer_id !== producer.id) notFound();

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold">Edit product</h1>
      <ProductForm producerId={producer.id} product={product} />
    </div>
  );
}
