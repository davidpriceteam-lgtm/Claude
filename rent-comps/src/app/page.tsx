"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import AddressEntry from "@/components/AddressEntry";
import SubjectForm from "@/components/SubjectForm";
import CompTable from "@/components/CompTable";
import SuggestionReview from "@/components/SuggestionReview";
import ManualCompDialog from "@/components/ManualCompDialog";
import { haversineMiles } from "@/lib/distance";
import type {
  Comp,
  CompCandidate,
  Coords,
  Subject,
  UnitMixRow,
} from "@/lib/types";

const CompMap = dynamic(() => import("@/components/CompMap"), { ssr: false });

const RADIUS_MILES = 5;

function defaultUnit(): UnitMixRow {
  return {
    id: crypto.randomUUID(),
    beds: 1,
    baths: 1,
    count: 1,
    sqft: null,
    currentRent: null,
    renovationLevel: "medium",
  };
}

export default function Home() {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [comps, setComps] = useState<Comp[]>([]);
  const [queue, setQueue] = useState<CompCandidate[]>([]);
  const [reviewing, setReviewing] = useState<CompCandidate | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);

  const handleAddress = useCallback(async (address: string) => {
    const res = await fetch("/api/geocode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: "Geocode failed" }));
      throw new Error(body.error ?? "Geocode failed");
    }
    const result = (await res.json()) as Coords & { displayName: string };
    setSubject({
      address: result.displayName || address,
      coords: { lat: result.lat, lng: result.lng },
      units: [defaultUnit()],
    });
    setComps([]);
    setQueue([]);
    setReviewing(null);
  }, []);

  const findComps = useCallback(async () => {
    if (!subject) return;
    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetch("/api/comps/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: subject.coords.lat,
          lng: subject.coords.lng,
          radiusMiles: RADIUS_MILES,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: "Search failed" }));
        throw new Error(body.error ?? "Search failed");
      }
      const { candidates } = (await res.json()) as {
        candidates: CompCandidate[];
      };
      const existingKeys = new Set(
        comps.map((c) => `${c.coords.lat.toFixed(4)},${c.coords.lng.toFixed(4)}`),
      );
      const fresh = candidates.filter(
        (c) =>
          !existingKeys.has(
            `${c.coords.lat.toFixed(4)},${c.coords.lng.toFixed(4)}`,
          ),
      );
      setQueue(fresh);
      setReviewing(fresh[0] ?? null);
      if (fresh.length === 0) {
        setSearchError("No new candidates found in this radius.");
      }
    } catch (e) {
      setSearchError(e instanceof Error ? e.message : "Search failed");
    } finally {
      setSearching(false);
    }
  }, [subject, comps]);

  const advance = useCallback(
    (after: CompCandidate) => {
      const remaining = queue.filter((c) => c.id !== after.id);
      setQueue(remaining);
      setReviewing(remaining[0] ?? null);
    },
    [queue],
  );

  const acceptCandidate = useCallback(() => {
    if (!reviewing) return;
    const candidate = reviewing;
    setComps((prev) => [
      ...prev,
      {
        id: candidate.id,
        name: candidate.name,
        address: candidate.address,
        coords: candidate.coords,
        distanceMiles: candidate.distanceMiles,
        beds: null,
        baths: null,
        sqft: null,
        askingRent: null,
        renovationLevel: null,
        yearBuilt: candidate.yearBuilt,
        notes: "",
        source: "suggested",
      },
    ]);
    advance(candidate);
  }, [reviewing, advance]);

  const rejectCandidate = useCallback(() => {
    if (!reviewing) return;
    advance(reviewing);
  }, [reviewing, advance]);

  const stopReview = useCallback(() => {
    setQueue([]);
    setReviewing(null);
  }, []);

  const updateComp = useCallback((id: string, patch: Partial<Comp>) => {
    setComps((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const removeComp = useCallback((id: string) => {
    setComps((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addManualComp = useCallback(
    async (
      input: { name: string; address: string } & Partial<Comp>,
    ): Promise<void> => {
      if (!subject) throw new Error("No subject set");
      const res = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: input.address }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Could not geocode address");
      }
      const geo = (await res.json()) as Coords;
      const coords = { lat: geo.lat, lng: geo.lng };
      const distanceMiles = haversineMiles(subject.coords, coords);
      setComps((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          name: input.name,
          address: input.address,
          coords,
          distanceMiles,
          beds: input.beds ?? null,
          baths: input.baths ?? null,
          sqft: input.sqft ?? null,
          askingRent: input.askingRent ?? null,
          renovationLevel: input.renovationLevel ?? null,
          yearBuilt: input.yearBuilt ?? null,
          notes: input.notes ?? "",
          source: "manual",
        },
      ]);
    },
    [subject],
  );

  const reset = useCallback(() => {
    setSubject(null);
    setComps([]);
    setQueue([]);
    setReviewing(null);
    setSearchError(null);
  }, []);

  const stats = useMemo(() => {
    if (comps.length === 0) return null;
    const psfs = comps
      .map((c) => (c.askingRent && c.sqft ? c.askingRent / c.sqft : null))
      .filter((v): v is number => v != null);
    const rents = comps
      .map((c) => c.askingRent)
      .filter((v): v is number => v != null);
    const avg = (xs: number[]) =>
      xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null;
    return {
      n: comps.length,
      avgRent: avg(rents),
      avgPsf: avg(psfs),
    };
  }, [comps]);

  if (!subject) {
    return <AddressEntry onSubmit={handleAddress} />;
  }

  return (
    <div className="grid h-screen grid-cols-1 lg:grid-cols-[3fr_2fr]">
      <div className="relative h-full">
        <CompMap
          subject={subject}
          comps={comps}
          candidate={reviewing}
          radiusMiles={RADIUS_MILES}
        />
        <SuggestionReview
          queue={queue}
          current={reviewing}
          onAccept={acceptCandidate}
          onReject={rejectCandidate}
          onClose={stopReview}
        />
      </div>

      <div className="flex h-full flex-col border-l border-slate-800 bg-slate-950">
        <SubjectForm
          subject={subject}
          onChange={setSubject}
          onReset={reset}
        />

        <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2">
          <button
            onClick={findComps}
            disabled={searching}
            className="rounded bg-cyan-500 px-3 py-1.5 text-xs font-medium text-slate-900 hover:bg-cyan-400 disabled:opacity-50"
          >
            {searching ? "Searching..." : "Find comps (5 mi)"}
          </button>
          <button
            onClick={() => setManualOpen(true)}
            className="rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
          >
            + Add manual comp
          </button>
          {stats && (
            <div className="ml-auto text-xs text-slate-400">
              {stats.n} comp{stats.n === 1 ? "" : "s"}
              {stats.avgRent != null && (
                <> · avg ${Math.round(stats.avgRent).toLocaleString()}</>
              )}
              {stats.avgPsf != null && (
                <> · ${stats.avgPsf.toFixed(2)}/sf</>
              )}
            </div>
          )}
        </div>

        {searchError && (
          <div className="border-b border-slate-800 bg-rose-950/40 px-4 py-2 text-xs text-rose-300">
            {searchError}
          </div>
        )}

        <div className="min-h-0 flex-1">
          <CompTable
            comps={comps}
            onChange={updateComp}
            onRemove={removeComp}
          />
        </div>
      </div>

      <ManualCompDialog
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        onSubmit={addManualComp}
      />
    </div>
  );
}
