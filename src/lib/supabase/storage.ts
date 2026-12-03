import { createClient } from "@/lib/supabase/client";

const BUCKET = "product-photos";

// Uploads an image under a path scoped to the farmer's own producer id (the
// storage RLS policies only allow writes under that folder) and returns its
// public URL. Throws if Supabase Storage isn't set up (no bucket yet).
export async function uploadProductPhoto(
  file: File,
  producerId: string
): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${producerId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
