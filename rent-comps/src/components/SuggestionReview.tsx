"use client";

import type { CompCandidate } from "@/lib/types";

interface Props {
  queue: CompCandidate[];
  current: CompCandidate | null;
  onAccept: () => void;
  onReject: () => void;
  onClose: () => void;
}

export default function SuggestionReview({
  queue,
  current,
  onAccept,
  onReject,
  onClose,
}: Props) {
  if (!current) return null;
  const index = queue.findIndex((c) => c.id === current.id);
  const total = queue.length;

  return (
    <div className="pointer-events-auto absolute right-4 top-4 z-[1000] w-80 rounded-lg border border-slate-700 bg-slate-900/95 p-4 shadow-xl backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wider text-pink-400">
          Suggested comp {Math.max(index, 0) + 1} / {total}
        </div>
        <button
          onClick={onClose}
          className="text-slate-500 hover:text-slate-200"
          title="Stop reviewing"
        >
          ×
        </button>
      </div>
      <div className="mt-2 text-base font-semibold text-slate-100">
        {current.name}
      </div>
      {current.address && (
        <div className="mt-1 text-xs text-slate-400">{current.address}</div>
      )}
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-300">
        <Stat label="Distance" value={`${current.distanceMiles.toFixed(2)} mi`} />
        <Stat
          label="Year"
          value={current.yearBuilt ? String(current.yearBuilt) : "—"}
        />
        <Stat
          label="Floors"
          value={current.levels ? String(current.levels) : "—"}
        />
      </div>
      <div className="mt-4 flex gap-2">
        <button
          onClick={onReject}
          className="flex-1 rounded border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          No
        </button>
        <button
          onClick={onAccept}
          className="flex-1 rounded bg-cyan-500 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-cyan-400"
        >
          Yes, add
        </button>
      </div>
      <div className="mt-2 text-[10px] text-slate-500">
        Data: OpenStreetMap. Names and addresses may be incomplete.
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div>{value}</div>
    </div>
  );
}
