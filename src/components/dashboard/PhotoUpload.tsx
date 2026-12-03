"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Upload } from "lucide-react";
import { uploadProductPhoto } from "@/lib/supabase/storage";
import { useToastStore } from "@/lib/toast-store";
import { cn } from "@/lib/utils";

export default function PhotoUpload({
  producerId,
  value,
  onChange,
  fallbackLabel = "No photo yet",
}: {
  producerId: string;
  value: string;
  onChange: (url: string) => void;
  fallbackLabel?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const showToast = useToastStore((s) => s.show);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please choose an image file.", "error");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadProductPhoto(file, producerId);
      onChange(url);
      showToast("Photo uploaded", "success");
    } catch (err) {
      showToast(
        err instanceof Error
          ? `Couldn't upload photo: ${err.message}`
          : "Couldn't upload photo. Is Supabase Storage set up?",
        "error"
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
        {value ? (
          <Image src={value} alt="" fill className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center px-1 text-center text-[10px] text-muted-foreground">
            {fallbackLabel}
          </div>
        )}
      </div>
      <div>
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
          )}
        >
          {uploading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Upload size={14} />
          )}
          {uploading ? "Uploading..." : "Upload photo"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
