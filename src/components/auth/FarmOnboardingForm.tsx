"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import TownAutocomplete, { type TownSelection } from "@/components/ui/TownAutocomplete";
import Button from "@/components/ui/Button";

const farmDetailsSchema = z.object({
  farm_name: z.string().min(2, { error: "Enter your farm or business name." }),
  address: z.string().min(3, { error: "Enter a street address." }),
  bio: z.string().optional(),
});

type FarmDetailsValues = z.infer<typeof farmDetailsSchema>;

export interface FarmOnboardingValues extends FarmDetailsValues {
  town: TownSelection;
}

export default function FarmOnboardingForm({
  defaultValues,
  submitting,
  submitLabel = "Save",
  onSubmit,
  onBack,
}: {
  defaultValues?: Partial<FarmOnboardingValues>;
  submitting?: boolean;
  submitLabel?: string;
  onSubmit: (values: FarmOnboardingValues) => void;
  onBack?: () => void;
}) {
  const [town, setTown] = useState<TownSelection | null>(defaultValues?.town ?? null);
  const [townTouched, setTownTouched] = useState(false);

  const { register, handleSubmit, formState } = useForm<FarmDetailsValues>({
    resolver: zodResolver(farmDetailsSchema),
    defaultValues: {
      farm_name: defaultValues?.farm_name ?? "",
      address: defaultValues?.address ?? "",
      bio: defaultValues?.bio ?? "",
    },
  });

  function submit(values: FarmDetailsValues) {
    setTownTouched(true);
    if (!town) return;
    onSubmit({ ...values, town });
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
      <Field label="Farm / business name" error={formState.errors.farm_name?.message}>
        <input
          {...register("farm_name")}
          className="input"
          placeholder="e.g. Green Valley Organic Orchards"
        />
      </Field>

      <Field
        label="Nearest town"
        error={townTouched && !town ? "Choose or type your nearest town." : undefined}
      >
        <TownAutocomplete value={town} onSelect={setTown} />
      </Field>

      <Field label="Street address" error={formState.errors.address?.message}>
        <input
          {...register("address")}
          className="input"
          placeholder="e.g. 12 Plantation Road, Farm Gate"
        />
      </Field>

      <Field label="Short bio (optional)">
        <textarea
          {...register("bio")}
          className="input min-h-20"
          placeholder="Tell buyers what organic crops, fruits, or artisan specialties you harvest..."
        />
      </Field>

      <div className="mt-2 flex gap-3">
        {onBack && (
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
        )}
        <Button type="submit" size="lg" disabled={submitting} className="flex-1">
          {submitting ? "Saving..." : submitLabel}
        </Button>
      </div>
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
