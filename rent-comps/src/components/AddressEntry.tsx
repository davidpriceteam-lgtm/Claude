"use client";

import { useState } from "react";
import type { Deal } from "@/lib/storage";

interface Props {
  onSubmit: (address: string) => Promise<void>;
  recentDeals?: Deal[];
  onPickDeal?: (id: string) => void;
}

export default function AddressEntry({
  onSubmit,
  recentDeals = [],
  onPickDeal,
}: Props) {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await onSubmit(address.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Geocoding failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid h-full place-items-center bg-slate-950">
      <form onSubmit={submit} className="w-full max-w-md px-6">
        <div className="mb-1 text-xs uppercase tracking-wider text-cyan-400">
          Subject Property
        </div>
        <h1 className="mb-4 text-2xl font-semibold text-slate-100">
          Start with an address
        </h1>
        <div className="flex gap-2">
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="123 Main St, Anytown, ST 12345"
            className="flex-1 rounded border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:ring-1 focus:ring-cyan-500"
            autoFocus
          />
          <button
            type="submit"
            disabled={loading || !address.trim()}
            className="rounded bg-cyan-500 px-4 py-2 font-medium text-slate-900 hover:bg-cyan-400 disabled:opacity-50"
          >
            {loading ? "..." : "Go"}
          </button>
        </div>
        {error && <div className="mt-3 text-sm text-rose-400">{error}</div>}
        <p className="mt-6 text-xs text-slate-500">
          The address becomes the subject property. A 5-mile search radius will
          be centered on it.
        </p>

        {recentDeals.length > 0 && onPickDeal && (
          <div className="mt-8 border-t border-slate-800 pt-6">
            <div className="mb-2 text-xs uppercase tracking-wider text-slate-500">
              Or resume a saved deal
            </div>
            <div className="flex flex-col gap-1">
              {recentDeals.slice(0, 6).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onPickDeal(d.id)}
                  className="flex items-baseline justify-between gap-3 rounded border border-slate-800 px-3 py-2 text-left hover:bg-slate-900"
                >
                  <span className="truncate text-sm text-slate-200">
                    {d.name}
                  </span>
                  <span className="whitespace-nowrap text-[10px] text-slate-500">
                    {d.comps.length} comp{d.comps.length === 1 ? "" : "s"} ·{" "}
                    {new Date(d.updatedAt).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
