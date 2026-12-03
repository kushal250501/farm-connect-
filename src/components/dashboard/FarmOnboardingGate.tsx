"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Leaf } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import FarmOnboardingForm, {
  type FarmOnboardingValues,
} from "@/components/auth/FarmOnboardingForm";

export default function FarmOnboardingGate({ profileId }: { profileId: string }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(farm: FarmOnboardingValues) {
    setSubmitting(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: producerError } = await supabase.from("producers").insert({
        profile_id: profileId,
        farm_name: farm.farm_name,
        bio: farm.bio || null,
        address: farm.address,
        town: farm.town.name,
        lat: farm.town.lat,
        lng: farm.town.lng,
      });
      if (producerError) throw producerError;
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Leaf size={22} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold">
          One last step
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell us about your farm so buyers can find you on the map.
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <FarmOnboardingForm
        submitting={submitting}
        submitLabel="Finish setup"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
