"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPriceEUR } from "@/lib/utils";
import type { ProductWithProducer } from "@/types/domain";
import Badge from "@/components/ui/Badge";

export default function ProductsTable({
  initialProducts,
}: {
  initialProducts: ProductWithProducer[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [prevInitialProducts, setPrevInitialProducts] = useState(initialProducts);

  if (initialProducts !== prevInitialProducts) {
    setPrevInitialProducts(initialProducts);
    setProducts(initialProducts);
  }

  async function adjustStock(id: string, delta: number) {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const next = Math.max(0, product.stock_quantity + delta);
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock_quantity: next } : p))
    );
    const supabase = createClient();
    await supabase.rpc("adjust_stock", { p_product_id: id, p_delta: delta });
  }

  async function deleteProduct(id: string) {
    if (!confirm("Delete this product? This can't be undone.")) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    const supabase = createClient();
    await supabase.from("products").delete().eq("id", id);
  }

  if (products.length === 0) {
    return (
      <p className="rounded-2xl border border-border py-16 text-center text-muted-foreground">
        You haven&apos;t listed any products yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {products.map((product) => (
        <div
          key={product.id}
          className="flex items-center gap-4 rounded-2xl border border-border p-3"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
            {product.photo_url && (
              <Image
                src={product.photo_url}
                alt={product.name}
                fill
                className="object-cover"
              />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold">{product.name}</p>
              {product.is_local_specialty && (
                <Badge variant="accent">
                  <Sparkles size={10} />
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {formatPriceEUR(product.price_cents)} / {product.unit}
            </p>
          </div>

          <div className="flex items-center rounded-full border border-border">
            <button
              onClick={() => adjustStock(product.id, -1)}
              className="flex h-8 w-8 items-center justify-center"
              aria-label="Decrease stock"
            >
              <Minus size={12} />
            </button>
            <span
              className={
                "w-10 text-center text-sm font-semibold " +
                (product.stock_quantity === 0
                  ? "text-destructive"
                  : product.stock_quantity <= 3
                    ? "text-accent"
                    : "")
              }
            >
              {product.stock_quantity}
            </span>
            <button
              onClick={() => adjustStock(product.id, 1)}
              className="flex h-8 w-8 items-center justify-center"
              aria-label="Increase stock"
            >
              <Plus size={12} />
            </button>
          </div>

          <Link
            href={`/dashboard/products/${product.id}/edit`}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted"
            aria-label="Edit product"
          >
            <Pencil size={15} />
          </Link>
          <button
            onClick={() => deleteProduct(product.id)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
            aria-label="Delete product"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
