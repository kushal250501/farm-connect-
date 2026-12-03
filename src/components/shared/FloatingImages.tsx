import Image from "next/image";
import { cn } from "@/lib/utils";

export interface FloatingImageSpec {
  src: string;
  alt: string;
}

const HERO_SLOTS = [
  { pos: "top-[4%] left-[2%] sm:left-[6%]", size: 108, rotate: -8, speed: "slow" as const },
  { pos: "top-[58%] left-[0%] sm:left-[2%]", size: 92, rotate: 6, speed: "medium" as const },
  { pos: "top-[2%] right-[3%] sm:right-[8%]", size: 96, rotate: 7, speed: "medium" as const },
  { pos: "top-[40%] right-[0%] sm:right-[3%]", size: 120, rotate: -6, speed: "slow" as const },
  { pos: "top-[78%] left-[18%] hidden sm:block", size: 76, rotate: -10, speed: "fast" as const },
  { pos: "top-[74%] right-[20%] hidden lg:block", size: 84, rotate: 9, speed: "fast" as const },
];

const speedClass = {
  slow: "animate-float-slow",
  medium: "animate-float-medium",
  fast: "animate-float-fast",
};

// Decorative floating product photos (cheese, honey, bread, jam...) used on
// the landing hero and above large category listings, per the product brief.
export function FloatingHeroImages({ images }: { images: FloatingImageSpec[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {HERO_SLOTS.map((slot, i) => {
        const img = images[i % images.length];
        if (!img) return null;
        return (
          <div
            key={i}
            className={cn("absolute", slot.pos, speedClass[slot.speed])}
            style={{ "--float-rotate": `${slot.rotate}deg` } as React.CSSProperties}
          >
            <div
              className="overflow-hidden rounded-2xl border-4 border-card shadow-xl"
              style={{
                width: slot.size,
                height: slot.size,
                transform: `rotate(${slot.rotate}deg)`,
              }}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={slot.size}
                height={slot.size}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// A lighter-weight horizontal strip of the same floating photos, used above
// category sections on the marketplace / discover pages.
export function FloatingImageStrip({ images }: { images: FloatingImageSpec[] }) {
  return (
    <div className="relative flex h-24 items-center justify-center gap-4 overflow-hidden sm:h-28">
      {images.map((img, i) => (
        <div
          key={i}
          className={cn(
            "shrink-0 overflow-hidden rounded-xl border-4 border-card shadow-lg",
            i % 3 === 0
              ? "animate-float-slow"
              : i % 3 === 1
                ? "animate-float-medium"
                : "animate-float-fast"
          )}
          style={
            {
              width: 64 + (i % 3) * 12,
              height: 64 + (i % 3) * 12,
              "--float-rotate": `${((i % 2 === 0 ? 1 : -1) * (4 + i)) % 12}deg`,
            } as React.CSSProperties
          }
        >
          <Image
            src={img.src}
            alt={img.alt}
            width={100}
            height={100}
            className="h-full w-full object-cover"
          />
        </div>
      ))}
    </div>
  );
}
