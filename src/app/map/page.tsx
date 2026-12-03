import type { Metadata } from "next";
import MapClient from "@/components/map/MapClient";
import { getProducers } from "@/lib/data";

export const metadata: Metadata = {
  title: "Producer Map — farm-connect Karnataka",
  description: "Find local organic fruit & vegetable farmers and drink producers across Karnataka on an interactive map.",
};

export default async function MapPage({ searchParams }: PageProps<"/map">) {
  const params = await searchParams;
  const producerId =
    typeof params.producer === "string" ? params.producer : undefined;
  const producers = await getProducers();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="font-display text-4xl font-bold italic sm:text-5xl text-foreground">
          Karnataka Producer Map
        </h1>
        <p className="mt-2 text-base sm:text-lg text-muted-foreground">
          Every farm-connect fruit orchard, vegetable farm, and healthy drink maker across Karnataka, in one place.
        </p>
      </div>
      <MapClient producers={producers} initialProducerId={producerId} />
    </div>
  );
}
