import { notFound } from "next/navigation";
import { getProductById } from "@/lib/data";
import ProductDetailClient from "@/components/marketplace/ProductDetailClient";

export default async function ProductPage({
  params,
}: PageProps<"/product/[id]">) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) notFound();

  return <ProductDetailClient product={product} />;
}
