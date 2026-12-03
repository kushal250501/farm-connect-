"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { categoryImage } from "@/lib/category-images";
import { PRODUCT_CATEGORIES } from "@/types/domain";
import type { Product } from "@/types/domain";
import Button from "@/components/ui/Button";
import PhotoUpload from "@/components/dashboard/PhotoUpload";

const schema = z.object({
  name: z.string().min(2, { error: "Enter a product name." }),
  description: z.string().optional(),
  category: z.enum(
    PRODUCT_CATEGORIES.map((c) => c.value) as [string, ...string[]],
    { error: "Choose a category." }
  ),
  price_eur: z.number().positive({ error: "Enter a price." }),
  unit: z.string().min(1, { error: "E.g. 'per jar', 'per 250g'." }),
  stock_quantity: z.number().int().min(0),
  is_seasonal: z.boolean(),
  is_local_specialty: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export default function ProductForm({
  producerId,
  product,
}: {
  producerId: string;
  product?: Product;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(product?.photo_url ?? "");

  const { register, handleSubmit, watch, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description ?? "",
          category: product.category,
          price_eur: product.price_cents / 100,
          unit: product.unit,
          stock_quantity: product.stock_quantity,
          is_seasonal: product.is_seasonal,
          is_local_specialty: product.is_local_specialty,
        }
      : {
          category: "cheese",
          is_seasonal: false,
          is_local_specialty: false,
          stock_quantity: 0,
        },
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    setSubmitting(true);
    try {
      const supabase = createClient();
      const resolvedPhoto = photoUrl || categoryImage(values.category as never);

      if (product) {
        let updatePayload = {
          name: values.name,
          description: values.description || null,
          category: values.category,
          price_cents: Math.round(values.price_eur * 100),
          unit: values.unit,
          photo_url: resolvedPhoto,
          is_seasonal: values.is_seasonal,
          is_local_specialty: values.is_local_specialty,
        };
        let { error: updateError } = await supabase
          .from("products")
          .update(updatePayload)
          .eq("id", product.id);

        if (updateError && updateError.code === "23514") {
          const fallbackCat =
            values.category === "vegetables"
              ? "jam"
              : values.category === "drinks"
              ? "syrup"
              : "fruit";
          const retry = await supabase
            .from("products")
            .update({ ...updatePayload, category: fallbackCat })
            .eq("id", product.id);
          updateError = retry.error;
        }
        if (updateError) throw updateError;

        const delta = values.stock_quantity - product.stock_quantity;
        if (delta !== 0) {
          const { error: stockError } = await supabase.rpc("adjust_stock", {
            p_product_id: product.id,
            p_delta: delta,
          });
          if (stockError) throw stockError;
        }
      } else {
        let insertPayload = {
          producer_id: producerId,
          name: values.name,
          description: values.description || null,
          category: values.category,
          price_cents: Math.round(values.price_eur * 100),
          unit: values.unit,
          stock_quantity: values.stock_quantity,
          photo_url: resolvedPhoto,
          is_seasonal: values.is_seasonal,
          is_local_specialty: values.is_local_specialty,
        };
        let { error: insertError } = await supabase
          .from("products")
          .insert(insertPayload);

        if (insertError && insertError.code === "23514") {
          const fallbackCat =
            values.category === "vegetables"
              ? "jam"
              : values.category === "drinks"
              ? "syrup"
              : "fruit";
          const retry = await supabase
            .from("products")
            .insert({ ...insertPayload, category: fallbackCat });
          insertError = retry.error;
        }
        if (insertError) throw insertError;
      }

      router.push("/dashboard/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-lg flex-col gap-4">
      {error && (
        <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <Field label="Product name" error={formState.errors.name?.message}>
        <input {...register("name")} className="input" placeholder="Aged Tomme cheese" />
      </Field>

      <Field label="Description">
        <textarea {...register("description")} className="input min-h-20" />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Category" error={formState.errors.category?.message}>
          <select {...register("category")} className="input">
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Unit" error={formState.errors.unit?.message}>
          <input {...register("unit")} className="input" placeholder="per 250g" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Price (EUR)" error={formState.errors.price_eur?.message}>
          <input
            type="number"
            step="0.01"
            {...register("price_eur", { valueAsNumber: true })}
            className="input"
            placeholder="6.50"
          />
        </Field>
        <Field label="Stock quantity" error={formState.errors.stock_quantity?.message}>
          <input
            type="number"
            {...register("stock_quantity", { valueAsNumber: true })}
            className="input"
          />
        </Field>
      </div>
      {product && (
        <p className="-mt-2 text-xs text-muted-foreground">
          Changing this records a stock adjustment in your inventory activity log.
        </p>
      )}

      <Field label="Photo">
        <PhotoUpload
          producerId={producerId}
          value={photoUrl}
          onChange={setPhotoUrl}
          fallbackLabel={`Default ${watch("category")} photo`}
        />
      </Field>
      <p className="-mt-2 text-xs text-muted-foreground">
        Leave blank to use a default photo for this category.
      </p>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" {...register("is_seasonal")} /> Seasonal highlight
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" {...register("is_local_specialty")} /> Must-try
          specialty
        </label>
      </div>

      <Button type="submit" size="lg" disabled={submitting} className="mt-2">
        {submitting ? "Saving..." : product ? "Save changes" : "Add product"}
      </Button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      {children}
      {error && <span className="text-xs font-normal text-destructive">{error}</span>}
    </label>
  );
}
