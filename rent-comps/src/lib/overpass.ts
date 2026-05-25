import { haversineMiles } from "./distance";
import type { CompCandidate, Coords } from "./types";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

interface OverpassTags {
  name?: string;
  "addr:housenumber"?: string;
  "addr:street"?: string;
  "addr:city"?: string;
  "addr:state"?: string;
  "addr:postcode"?: string;
  "building:levels"?: string;
  start_date?: string;
}

interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: OverpassTags;
}

function formatAddress(tags: OverpassTags): string {
  const street = [tags["addr:housenumber"], tags["addr:street"]]
    .filter(Boolean)
    .join(" ");
  const cityState = [tags["addr:city"], tags["addr:state"]]
    .filter(Boolean)
    .join(", ");
  const tail = [cityState, tags["addr:postcode"]].filter(Boolean).join(" ");
  return [street, tail].filter(Boolean).join(", ");
}

function parseYear(start: string | undefined): number | null {
  if (!start) return null;
  const match = start.match(/\d{4}/);
  if (!match) return null;
  const year = parseInt(match[0], 10);
  if (year < 1800 || year > 2100) return null;
  return year;
}

function parseLevels(levels: string | undefined): number | null {
  if (!levels) return null;
  const n = parseInt(levels, 10);
  return Number.isFinite(n) ? n : null;
}

async function runOverpass(query: string): Promise<OverpassElement[]> {
  let lastError: unknown = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!res.ok) {
        lastError = new Error(`Overpass ${endpoint} -> ${res.status}`);
        continue;
      }
      const json = (await res.json()) as { elements: OverpassElement[] };
      return json.elements ?? [];
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError ?? new Error("Overpass request failed");
}

export async function findApartmentCandidates(
  center: Coords,
  radiusMiles: number,
): Promise<CompCandidate[]> {
  const radiusMeters = Math.round(radiusMiles * 1609.34);
  const query = `
    [out:json][timeout:25];
    (
      way["building"="apartments"](around:${radiusMeters},${center.lat},${center.lng});
      relation["building"="apartments"](around:${radiusMeters},${center.lat},${center.lng});
    );
    out center tags;
  `;
  const elements = await runOverpass(query);

  const candidates: CompCandidate[] = [];
  const seenNames = new Set<string>();

  for (const el of elements) {
    const tags = el.tags ?? {};
    const name = tags.name?.trim();
    if (!name) continue;
    const lat = el.center?.lat ?? el.lat;
    const lon = el.center?.lon ?? el.lon;
    if (lat == null || lon == null) continue;

    const dedupeKey = `${name.toLowerCase()}|${lat.toFixed(3)},${lon.toFixed(3)}`;
    if (seenNames.has(dedupeKey)) continue;
    seenNames.add(dedupeKey);

    const coords: Coords = { lat, lng: lon };
    candidates.push({
      id: `${el.type}/${el.id}`,
      name,
      address: formatAddress(tags),
      coords,
      distanceMiles: haversineMiles(center, coords),
      yearBuilt: parseYear(tags.start_date),
      levels: parseLevels(tags["building:levels"]),
    });
  }

  candidates.sort((a, b) => a.distanceMiles - b.distanceMiles);
  return candidates.slice(0, 40);
}
