"use client";

import { useState } from "react";

// The dark panel around the map on /progress. The map itself is drawn on
// the server and passed in as children; this adds the one interactive bit:
// point at (or tap) a state and its name and count show under the map.
export default function TrackerMapPanel({
  children,
  legend,
}: {
  children: React.ReactNode;
  legend: React.ReactNode;
}) {
  const [active, setActive] = useState<{ name: string; value: string } | null>(null);

  const pick = (e: React.SyntheticEvent) => {
    const el = (e.target as Element).closest<SVGElement>("[data-state]");
    setActive(el ? { name: el.dataset.state ?? "", value: el.dataset.value ?? "" } : null);
  };

  return (
    <div className="overflow-hidden rounded-2xl bg-navy shadow-lg ring-1 ring-slate-900/10">
      <div
        className="relative"
        onPointerOver={pick}
        onClick={pick}
        onPointerLeave={(e) => {
          // On a touch screen keep the tapped state showing.
          if (e.pointerType === "mouse") setActive(null);
        }}
      >
        {children}
      </div>
      <div
        className="flex min-h-12 flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-white/10 px-4 py-3 text-xs text-slate-300 sm:px-5 sm:text-sm"
        aria-hidden="true"
      >
        {legend}
        <span className="text-right">
          {active ? (
            <>
              <span className="font-bold text-white">{active.name}</span>
              <span className="mx-1.5 text-slate-500">·</span>
              <span className="tabular-nums">{active.value}</span>
            </>
          ) : (
            <span className="text-slate-400">Tap or point at a state</span>
          )}
        </span>
      </div>
    </div>
  );
}
