"use client";

import { useState } from "react";
import Link from "next/link";
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map,
  Pin,
} from "@vis.gl/react-google-maps";
import { MapPin, TriangleAlert } from "lucide-react";
import type { Producer } from "@/types/domain";
import { DEFAULT_MAP_CENTER, getGoogleMapsApiKey } from "@/lib/maps/config";
import { cn, formatProducerAddress } from "@/lib/utils";

export default function MapClient({
  producers,
  initialProducerId,
}: {
  producers: Producer[];
  initialProducerId?: string;
}) {
  const apiKey = getGoogleMapsApiKey();
  const [selected, setSelected] = useState<string | undefined>(
    initialProducerId
  );

  if (producers.length === 0) {
    return (
      <p className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
        No producers have joined farm-connect yet.
      </p>
    );
  }

  if (!apiKey) {
    return (
      <div>
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-sm">
          <TriangleAlert size={18} className="mt-0.5 shrink-0 text-accent" />
          <p>
            Add a <code className="rounded bg-foreground/10 px-1">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to
            see producers on an interactive map. Here&apos;s the list in the
            meantime.
          </p>
        </div>
        <ProducerList producers={producers} />
      </div>
    );
  }

  const selectedProducer = producers.find((p) => p.id === selected);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="h-[70vh] min-h-[420px] w-full overflow-hidden rounded-3xl border border-border shadow-sm">
        <APIProvider apiKey={apiKey}>
          <Map
            defaultCenter={
              selectedProducer
                ? { lat: selectedProducer.lat, lng: selectedProducer.lng }
                : DEFAULT_MAP_CENTER
            }
            defaultZoom={10}
            mapId="DEMO_MAP_ID"
            gestureHandling="greedy"
            disableDefaultUI={false}
            style={{ width: "100%", height: "100%" }}
          >
            {producers.map((p) => (
              <AdvancedMarker
                key={p.id}
                position={{ lat: p.lat, lng: p.lng }}
                onClick={() => setSelected(p.id)}
              >
                <Pin
                  background={selected === p.id ? "#c9a15c" : "#7c8f56"}
                  borderColor="#f3e9d4"
                  glyphColor="#1c1712"
                />
              </AdvancedMarker>
            ))}

            {selectedProducer && (
              <InfoWindow
                headerContent={
                  <span className="font-semibold">
                    {selectedProducer.farm_name}
                  </span>
                }
                position={{ lat: selectedProducer.lat, lng: selectedProducer.lng }}
                onCloseClick={() => setSelected(undefined)}
              >
                <div className="max-w-[220px] text-sm">
                  <p className="text-muted-foreground">
                    {formatProducerAddress(selectedProducer)}
                  </p>
                  <Link
                    href={`/marketplace?q=${encodeURIComponent(selectedProducer.farm_name)}`}
                    className="mt-2 inline-block font-semibold text-primary hover:underline"
                  >
                    View products →
                  </Link>
                </div>
              </InfoWindow>
            )}
          </Map>
        </APIProvider>
      </div>

      <ProducerList
        producers={producers}
        selected={selected}
        onSelect={setSelected}
      />
    </div>
  );
}

function ProducerList({
  producers,
  selected,
  onSelect,
}: {
  producers: Producer[];
  selected?: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <div className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto rounded-3xl border border-border bg-card p-3">
      {producers.map((p) => (
        <button
          key={p.id}
          onClick={() => onSelect?.(p.id)}
          className={cn(
            "flex flex-col items-start gap-0.5 rounded-xl px-3 py-2.5 text-left transition-colors",
            selected === p.id ? "bg-primary/10" : "hover:bg-muted"
          )}
        >
          <span className="flex items-center gap-1.5 font-display font-semibold">
            <MapPin size={14} className="text-primary" />
            {p.farm_name}
          </span>
          <span className="pl-5 text-xs text-muted-foreground">
            {formatProducerAddress(p)}
          </span>
        </button>
      ))}
    </div>
  );
}
