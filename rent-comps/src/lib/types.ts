export type RenovationLevel = "low" | "medium" | "high";

export interface Coords {
  lat: number;
  lng: number;
}

export interface UnitMixRow {
  id: string;
  beds: number;
  baths: number;
  count: number;
  sqft: number | null;
  currentRent: number | null;
  renovationLevel: RenovationLevel;
}

export interface Subject {
  address: string;
  coords: Coords;
  units: UnitMixRow[];
}

export interface CompCandidate {
  id: string;
  name: string;
  address: string;
  coords: Coords;
  distanceMiles: number;
  yearBuilt: number | null;
  levels: number | null;
}

export interface Comp {
  id: string;
  name: string;
  address: string;
  coords: Coords;
  distanceMiles: number;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  askingRent: number | null;
  renovationLevel: RenovationLevel | null;
  yearBuilt: number | null;
  notes: string;
  source: "suggested" | "manual";
}
