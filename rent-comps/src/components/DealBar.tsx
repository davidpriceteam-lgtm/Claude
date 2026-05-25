"use client";

import { useEffect, useRef, useState } from "react";
import type { Deal } from "@/lib/storage";

interface Props {
  deals: Deal[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

export default function DealBar({
  deals,
  currentId,
  onSelect,
  onNew,
  onRename,
  onDelete,
}: Props) {
  const current = deals.find((d) => d.id === currentId) ?? null;
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [open]);

  if (!current && deals.length === 0) return null;

  return (
    <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs">
      <span className="text-[10px] uppercase tracking-wider text-slate-500">
        Deal
      </span>
      <div ref={wrapRef} className="relative">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex max-w-[18rem] items-center gap-1 rounded border border-slate-700 px-2 py-1 text-slate-200 hover:bg-slate-800"
        >
          <span className="truncate">{current ? current.name : "(none)"}</span>
          <span className="text-slate-500">▾</span>
        </button>
        {open && (
          <div className="absolute left-0 top-full z-[2500] mt-1 max-h-80 w-80 overflow-auto rounded border border-slate-700 bg-slate-900 shadow-xl">
            {deals.length === 0 && (
              <div className="px-3 py-2 text-slate-500">No saved deals</div>
            )}
            {deals.map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  onSelect(d.id);
                  setOpen(false);
                }}
                className={`block w-full px-3 py-2 text-left hover:bg-slate-800 ${
                  d.id === currentId ? "bg-slate-800/70 text-cyan-300" : "text-slate-200"
                }`}
              >
                <div className="truncate text-xs">{d.name}</div>
                <div className="mt-0.5 text-[10px] text-slate-500">
                  {d.comps.length} comp{d.comps.length === 1 ? "" : "s"} ·{" "}
                  {new Date(d.updatedAt).toLocaleString()}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        onClick={() => {
          setOpen(false);
          onNew();
        }}
        className="whitespace-nowrap rounded border border-slate-700 px-2 py-1 text-slate-300 hover:bg-slate-800"
      >
        + New
      </button>
      {current && (
        <>
          <button
            onClick={() => {
              const name = window.prompt("Rename deal", current.name);
              if (name && name.trim()) onRename(current.id, name.trim());
            }}
            className="whitespace-nowrap rounded border border-slate-700 px-2 py-1 text-slate-300 hover:bg-slate-800"
          >
            Rename
          </button>
          <button
            onClick={() => {
              if (window.confirm(`Delete "${current.name}"?`)) onDelete(current.id);
            }}
            className="whitespace-nowrap rounded border border-slate-700 px-2 py-1 text-slate-300 hover:bg-slate-800 hover:text-rose-400"
          >
            Delete
          </button>
          <span className="ml-auto whitespace-nowrap text-[10px] text-slate-500">
            Saved {new Date(current.updatedAt).toLocaleTimeString()}
          </span>
        </>
      )}
    </div>
  );
}
