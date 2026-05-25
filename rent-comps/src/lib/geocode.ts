import type { Coords } from "./types";

export interface GeocodeResult extends Coords {
  displayName: string;
}

export async function geocodeAddress(
  address: string,
): Promise<GeocodeResult | null> {
  const encoded = encodeURIComponent(address);
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encoded}&format=json&limit=1&addressdetails=1`,
    {
      headers: {
        "User-Agent": "rent-comps/0.1 (https://github.com/davidpriceteam-lgtm/claude)",
        "Accept-Language": "en",
      },
    },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as Array<{
    lat: string;
    lon: string;
    display_name: string;
  }>;
  if (!data.length) return null;
  const first = data[0];
  return {
    lat: parseFloat(first.lat),
    lng: parseFloat(first.lon),
    displayName: first.display_name,
  };
}
