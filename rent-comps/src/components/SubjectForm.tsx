"use client";

import { useState } from "react";
import type {
  RenovationLevel,
  Subject,
  UnitMixRow,
} from "@/lib/types";

const RENO_LEVELS: RenovationLevel[] = ["low", "medium", "high"];

function newUnitRow(): UnitMixRow {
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

interface Props {
  subject: Subject;
  onChange: (next: Subject) => void;
  onReset: () => void;
}

export default function SubjectForm({ subject, onChange, onReset }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  const updateUnit = (id: string, patch: Partial<UnitMixRow>) => {
    onChange({
      ...subject,
      units: subject.units.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    });
  };

  const addUnit = () =>
    onChange({ ...subject, units: [...subject.units, newUnitRow()] });
  const removeUnit = (id: string) =>
    onChange({ ...subject, units: subject.units.filter((u) => u.id !== id) });

  const totalUnits = subject.units.reduce((s, u) => s + (u.count || 0), 0);

  return (
    <section className="border-b border-slate-800 bg-slate-900/60">
      <header className="flex items-center justify-between px-4 py-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-cyan-400">
            Subject Property
          </div>
          <div className="text-sm font-medium text-slate-100">
            {subject.address}
          </div>
          <div className="text-xs text-slate-400">
            {totalUnits} unit{totalUnits === 1 ? "" : "s"} across{" "}
            {subject.units.length} type{subject.units.length === 1 ? "" : "s"}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
          >
            {collapsed ? "Edit" : "Collapse"}
          </button>
          <button
            onClick={onReset}
            className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
          >
            New subject
          </button>
        </div>
      </header>

      {!collapsed && (
        <div className="px-4 pb-3">
          <div className="overflow-x-auto rounded border border-slate-800">
            <table className="w-full text-xs">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="px-2 py-1.5 text-left">Beds</th>
                  <th className="px-2 py-1.5 text-left">Baths</th>
                  <th className="px-2 py-1.5 text-left"># Units</th>
                  <th className="px-2 py-1.5 text-left">SqFt</th>
                  <th className="px-2 py-1.5 text-left">Current Rent</th>
                  <th className="px-2 py-1.5 text-left">Reno</th>
                  <th className="px-2 py-1.5"></th>
                </tr>
              </thead>
              <tbody>
                {subject.units.map((u) => (
                  <tr key={u.id} className="border-t border-slate-800">
                    <td className="px-2 py-1">
                      <NumberCell
                        value={u.beds}
                        onChange={(v) => updateUnit(u.id, { beds: v ?? 0 })}
                        min={0}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <NumberCell
                        value={u.baths}
                        onChange={(v) => updateUnit(u.id, { baths: v ?? 0 })}
                        min={0}
                        step={0.5}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <NumberCell
                        value={u.count}
                        onChange={(v) => updateUnit(u.id, { count: v ?? 0 })}
                        min={0}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <NumberCell
                        value={u.sqft}
                        onChange={(v) => updateUnit(u.id, { sqft: v })}
                        min={0}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <NumberCell
                        value={u.currentRent}
                        onChange={(v) => updateUnit(u.id, { currentRent: v })}
                        min={0}
                        prefix="$"
                      />
                    </td>
                    <td className="px-2 py-1">
                      <select
                        value={u.renovationLevel}
                        onChange={(e) =>
                          updateUnit(u.id, {
                            renovationLevel: e.target.value as RenovationLevel,
                          })
                        }
                        className="w-full rounded bg-slate-800 px-2 py-1 text-slate-100"
                      >
                        {RENO_LEVELS.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-1 text-right">
                      <button
                        onClick={() => removeUnit(u.id)}
                        className="text-slate-500 hover:text-rose-400"
                        title="Remove unit type"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            onClick={addUnit}
            className="mt-2 rounded border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
          >
            + Add unit type
          </button>
        </div>
      )}
    </section>
  );
}

function NumberCell({
  value,
  onChange,
  min,
  step,
  prefix,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  min?: number;
  step?: number;
  prefix?: string;
}) {
  return (
    <div className="flex items-center gap-1">
      {prefix && <span className="text-slate-500">{prefix}</span>}
      <input
        type="number"
        inputMode="decimal"
        value={value ?? ""}
        min={min}
        step={step ?? 1}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") onChange(null);
          else {
            const n = Number(raw);
            onChange(Number.isFinite(n) ? n : null);
          }
        }}
        className="w-full rounded bg-slate-800 px-2 py-1 text-slate-100 outline-none focus:ring-1 focus:ring-cyan-500"
      />
    </div>
  );
}
