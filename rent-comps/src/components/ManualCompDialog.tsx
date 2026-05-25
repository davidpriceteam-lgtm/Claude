"use client";

import { useState } from "react";
import type { Comp, RenovationLevel } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    input: { name: string; address: string } & Partial<
      Omit<Comp, "id" | "coords" | "distanceMiles" | "source">
    >,
  ) => Promise<void>;
}

export default function ManualCompDialog({ open, onClose, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [beds, setBeds] = useState<string>("");
  const [baths, setBaths] = useState<string>("");
  const [sqft, setSqft] = useState<string>("");
  const [rent, setRent] = useState<string>("");
  const [reno, setReno] = useState<RenovationLevel | "">("");
  const [year, setYear] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const reset = () => {
    setName("");
    setAddress("");
    setBeds("");
    setBaths("");
    setSqft("");
    setRent("");
    setReno("");
    setYear("");
    setNotes("");
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) {
      setError("Address required (used to geocode the pin)");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim() || address.trim(),
        address: address.trim(),
        beds: beds === "" ? null : Number(beds),
        baths: baths === "" ? null : Number(baths),
        sqft: sqft === "" ? null : Number(sqft),
        askingRent: rent === "" ? null : Number(rent),
        renovationLevel: (reno || null) as RenovationLevel | null,
        yearBuilt: year === "" ? null : Number(year),
        notes,
      });
      reset();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add comp");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] grid place-items-center bg-black/60 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-900 p-5 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Add manual comp
          </h2>
          <button
            type="button"
            onClick={() => {
              reset();
              onClose();
            }}
            className="text-slate-500 hover:text-slate-200"
          >
            ×
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <Field label="Name" className="col-span-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Building / property name"
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100 outline-none focus:ring-1 focus:ring-cyan-500"
            />
          </Field>
          <Field label="Address (required)" className="col-span-2">
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main St, City, State"
              required
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100 outline-none focus:ring-1 focus:ring-cyan-500"
            />
          </Field>
          <Field label="Beds">
            <input
              type="number"
              value={beds}
              onChange={(e) => setBeds(e.target.value)}
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100"
            />
          </Field>
          <Field label="Baths">
            <input
              type="number"
              step="0.5"
              value={baths}
              onChange={(e) => setBaths(e.target.value)}
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100"
            />
          </Field>
          <Field label="SqFt">
            <input
              type="number"
              value={sqft}
              onChange={(e) => setSqft(e.target.value)}
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100"
            />
          </Field>
          <Field label="Asking rent">
            <input
              type="number"
              value={rent}
              onChange={(e) => setRent(e.target.value)}
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100"
            />
          </Field>
          <Field label="Renovation">
            <select
              value={reno}
              onChange={(e) => setReno(e.target.value as RenovationLevel | "")}
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100"
            >
              <option value="">—</option>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </Field>
          <Field label="Year built">
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100"
            />
          </Field>
          <Field label="Notes" className="col-span-2">
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded bg-slate-800 px-2 py-1.5 text-slate-100"
            />
          </Field>
        </div>
        {error && <div className="mt-3 text-xs text-rose-400">{error}</div>}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              reset();
              onClose();
            }}
            className="rounded border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-cyan-500 px-3 py-1.5 text-sm font-medium text-slate-900 hover:bg-cyan-400 disabled:opacity-50"
          >
            {submitting ? "Adding..." : "Add comp"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <div className="mb-1 text-[11px] uppercase tracking-wider text-slate-400">
        {label}
      </div>
      {children}
    </label>
  );
}
