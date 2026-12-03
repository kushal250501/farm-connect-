"use client";

import { useCallback, useState } from "react";
import { getBrowserLocation, type LatLng } from "@/lib/geolocation";

interface GeolocationState {
  location: LatLng | null;
  loading: boolean;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    loading: false,
    error: null,
  });

  const request = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const location = await getBrowserLocation();
      setState({ location, loading: false, error: null });
    } catch {
      setState({
        location: null,
        loading: false,
        error: "Couldn't get your location — check your browser permissions.",
      });
    }
  }, []);

  return { ...state, request };
}
