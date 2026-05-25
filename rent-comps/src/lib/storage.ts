import type { Comp, Subject } from "./types";

const STORAGE_KEY = "rent-comps:deals:v1";

export interface Deal {
  id: string;
  name: string;
  subject: Subject | null;
  comps: Comp[];
  updatedAt: number;
}

interface PersistedState {
  version: 1;
  deals: Deal[];
  currentId: string | null;
}

export function loadState(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (parsed.version !== 1 || !Array.isArray(parsed.deals)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded or storage disabled — silently drop.
  }
}

export function newDeal(name: string, subject: Subject | null = null): Deal {
  return {
    id: crypto.randomUUID(),
    name,
    subject,
    comps: [],
    updatedAt: Date.now(),
  };
}

export function sortDealsByRecency(deals: Deal[]): Deal[] {
  return [...deals].sort((a, b) => b.updatedAt - a.updatedAt);
}
