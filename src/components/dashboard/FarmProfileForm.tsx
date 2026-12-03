"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToastStore } from "@/lib/toast-store";
import FarmOnboardingForm, {
  type FarmOnboardingValues,
} from "@/components/auth/FarmOnboardingForm";
import PhotoUpload from "@/components/dashboard/PhotoUpload";
import type { Producer } from "@/types/domain";

export default function FarmProfileForm({ producer }: { producer: Producer }) {
  const router = useRouter();
  const showToast = useToastStore((s) => s.show);
  const [photoUrl, setPhotoUrl] = useState(producer.photo_url ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(values: FarmOnboardingValues) {
    setSubmitting(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("producers")
        .update({
          farm_name: values.farm_name,
          bio: values.bio || null,
          address: values.address,
          town: values.town.name,
          lat: values.town.lat,
          lng: values.town.lng,
          photo_url: photoUrl || null,
        })
        .eq("id", producer.id);
      if (updateError) throw updateError;
      showToast("Farm profile updated", "success");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-lg">
      {error && (
        <p className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mb-6">
        <p className="mb-2 text-sm font-medium">Farm photo</p>
        <PhotoUpload
          producerId={producer.id}
          value={photoUrl}
          onChange={setPhotoUrl}
        />
      </div>

      <FarmOnboardingForm
        defaultValues={{
          farm_name: producer.farm_name,
          address: producer.address,
          bio: producer.bio ?? "",
          town: { name: producer.town, lat: producer.lat, lng: producer.lng },
        }}
        submitting={submitting}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
