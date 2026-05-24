"use client";

import type { Comp, RenovationLevel } from "@/lib/types";

const RENO_LEVELS: (RenovationLevel | "")[] = ["", "low", "medium", "high"];

interface Props {
  comps: Comp[];
  onChange: (id: string, patch: Partial<Comp>) => void;
  onRemove: (id: string) => void;
}

export default function CompTable({ comps, onChange, onRemove }: Props) {
  if (comps.length === 0) {
    return (
      <div className="grid h-full place-items-center px-6 text-center text-sm text-slate-500">
        No comps yet. Use <span className="px-1 text-slate-300">Find comps</span>{" "}
        to search nearby apartment buildings, or{" "}
        <span className="px-1 text-slate-300">+ Add manual comp</span>.
      </div>
    );
  }

  const rentPerSqft = (c: Comp) =>
    c.askingRent && c.sqft ? c.askingRent / c.sqft : null;

  return (
    <div className="h-full overflow-auto">
      <table className="w-full border-collapse text-xs">
        <thead className="sticky top-0 bg-slate-900 text-slate-400">
          <tr>
            <Th>Name</Th>
            <Th>Address</Th>
            <Th>Mi</Th>
            <Th>Beds</Th>
            <Th>Baths</Th>
            <Th>SqFt</Th>
            <Th>Rent</Th>
            <Th>$/SqFt</Th>
            <Th>Reno</Th>
            <Th>Year</Th>
            <Th>Notes</Th>
            <Th>Src</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {comps.map((c) => {
            const psf = rentPerSqft(c);
            return (
              <tr
                key={c.id}
                className="border-t border-slate-800 hover:bg-slate-900/60"
              >
                <Td>
                  <TextInput
                    value={c.name}
                    onChange={(v) => onChange(c.id, { name: v })}
                  />
                </Td>
                <Td>
                  <TextInput
                    value={c.address}
                    onChange={(v) => onChange(c.id, { address: v })}
                  />
                </Td>
                <Td className="text-slate-400">
                  {c.distanceMiles.toFixed(2)}
                </Td>
                <Td>
                  <NumInput
                    value={c.beds}
                    onChange={(v) => onChange(c.id, { beds: v })}
                  />
                </Td>
                <Td>
                  <NumInput
                    value={c.baths}
                    onChange={(v) => onChange(c.id, { baths: v })}
                    step={0.5}
                  />
                </Td>
                <Td>
                  <NumInput
                    value={c.sqft}
                    onChange={(v) => onChange(c.id, { sqft: v })}
                  />
                </Td>
                <Td>
                  <NumInput
                    value={c.askingRent}
                    onChange={(v) => onChange(c.id, { askingRent: v })}
                    prefix="$"
                  />
                </Td>
                <Td className="text-slate-300">
                  {psf != null ? `$${psf.toFixed(2)}` : "—"}
                </Td>
                <Td>
                  <select
                    value={c.renovationLevel ?? ""}
                    onChange={(e) =>
                      onChange(c.id, {
                        renovationLevel:
                          (e.target.value as RenovationLevel) || null,
                      })
                    }
                    className="w-full rounded bg-slate-800 px-1 py-0.5 text-slate-100"
                  >
                    {RENO_LEVELS.map((l) => (
                      <option key={l || "none"} value={l}>
                        {l || "—"}
                      </option>
                    ))}
                  </select>
                </Td>
                <Td>
                  <NumInput
                    value={c.yearBuilt}
                    onChange={(v) => onChange(c.id, { yearBuilt: v })}
                  />
                </Td>
                <Td>
                  <TextInput
                    value={c.notes}
                    onChange={(v) => onChange(c.id, { notes: v })}
                  />
                </Td>
                <Td className="text-slate-500">{c.source[0]}</Td>
                <Td>
                  <button
                    onClick={() => onRemove(c.id)}
                    className="text-slate-500 hover:text-rose-400"
                    title="Remove"
                  >
                    ×
                  </button>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="border-b border-slate-800 px-2 py-1.5 text-left font-medium">
      {children}
    </th>
  );
}

function Td({
  children,
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-2 py-1 ${className}`}>{children}</td>;
}

function TextInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded bg-slate-800 px-1.5 py-0.5 text-slate-100 outline-none focus:ring-1 focus:ring-cyan-500"
    />
  );
}

function NumInput({
  value,
  onChange,
  step,
  prefix,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  step?: number;
  prefix?: string;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {prefix && <span className="text-slate-500">{prefix}</span>}
      <input
        type="number"
        inputMode="decimal"
        step={step ?? 1}
        value={value ?? ""}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") onChange(null);
          else {
            const n = Number(raw);
            onChange(Number.isFinite(n) ? n : null);
          }
        }}
        className="w-full rounded bg-slate-800 px-1.5 py-0.5 text-slate-100 outline-none focus:ring-1 focus:ring-cyan-500"
      />
    </div>
  );
}
