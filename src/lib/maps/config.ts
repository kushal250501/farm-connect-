export function getGoogleMapsApiKey() {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
}

export function isGoogleMapsConfigured() {
  return getGoogleMapsApiKey().length > 0;
}

// Center of Karnataka (Malnad & Western Ghats farm heartland)
export const DEFAULT_MAP_CENTER = { lat: 13.9, lng: 75.8 };
