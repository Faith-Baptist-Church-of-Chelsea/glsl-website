import {
  HOME_TILES,
  MONTHS,
  STATE_NAMES,
  fmt,
  short,
  type TrackerSummary,
} from "@/lib/tracker";

// The charts on the assembly tracker. All plain HTML/CSS and rendered on
// the server — no chart library. Every one uses a single blue for "how
// many", so color only ever means quantity, and each carries its numbers
// as text for screen readers.

/** The big goal bar: blue fill for what's assembled, a white line for today's target. */
export function GoalBar({ summary, size = "lg" }: { summary: TrackerSummary; size?: "lg" | "sm" }) {
  const filled = Math.min(100, summary.pct);
  const showMarker = summary.phase === "during";
  const label =
    `${fmt(summary.total)} of ${fmt(summary.goal)} booklets assembled` +
    (showMarker ? `; the target for today is ${fmt(summary.expected)}` : "");
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative rounded-lg border border-slate-800 bg-slate-900 ${size === "lg" ? "h-10" : "h-3"}`}
    >
      <div className="h-full overflow-hidden rounded-[7px]">
        <div
          className="h-full rounded-r bg-gradient-to-r from-brand-500 to-brand-400"
          style={{ width: `${filled}%` }}
        />
      </div>
      {showMarker && (
        <div
          className="absolute -bottom-1 -top-1 w-[3px] rounded bg-white"
          style={{ left: `calc(${summary.yearFraction * 100}% - 1.5px)` }}
        />
      )}
    </div>
  );
}

// Map tiles run light -> dark in one blue as the count rises.
const LIGHT = [191, 233, 248]; // #bfe9f8
const DARK = [0, 79, 122]; // #004f7a
function tileColors(value: number, max: number) {
  if (value <= 0) return null;
  const t = Math.sqrt(value / max); // square root keeps small states visible next to a big one
  const rgb = LIGHT.map((c, i) => Math.round(c + (DARK[i] - c) * t));
  return { background: `rgb(${rgb.join(" ")})`, color: t >= 0.7 ? "#ffffff" : "#061031" };
}

/** Tile map of the Great Lakes region; each tile darkens as its state's count rises. */
export function StateMap({ summary }: { summary: TrackerSummary }) {
  const max = Math.max(1, ...HOME_TILES.map(([code]) => summary.byState[code] ?? 0));
  return (
    <div>
      <div className="grid max-w-xl grid-cols-5 gap-1.5" role="list" aria-label="Booklets assembled by state">
        {HOME_TILES.map(([code, row, col]) => {
          const value = summary.byState[code] ?? 0;
          const colors = tileColors(value, max);
          return (
            <div
              key={code}
              role="listitem"
              title={`${STATE_NAMES[code]}: ${fmt(value)} booklets`}
              className={`flex aspect-[1.15] flex-col items-center justify-center rounded-lg p-1 text-center text-xs font-bold leading-tight sm:text-[13px] ${
                colors ? "" : "bg-slate-100 text-slate-500"
              }`}
              style={{ gridRow: row + 1, gridColumn: col + 1, ...(colors ?? {}) }}
            >
              <span>
                <span className="sm:hidden">{code}</span>
                <span className="hidden sm:inline">{STATE_NAMES[code]}</span>
              </span>
              <span className="text-[0.8em] font-semibold tabular-nums">
                {value ? short(value) : "—"}
                <span className="sr-only"> booklets</span>
              </span>
            </div>
          );
        })}
      </div>
      {summary.otherStates.length > 0 && (
        <p className="mt-3 text-sm text-slate-600">
          Also served:{" "}
          {summary.otherStates.map(([code, v]) => `${STATE_NAMES[code] ?? code} (${fmt(v)})`).join(", ")}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2 text-sm text-slate-600" aria-hidden="true">
        Fewer
        <span className="h-2.5 w-28 rounded-full bg-gradient-to-r from-[#bfe9f8] to-[#004f7a]" />
        More
      </div>
    </div>
  );
}

/** Horizontal bars, longest first, each labeled with its own number. */
export function BarRows({
  rows,
  empty,
  label = (k) => k,
}: {
  rows: [string, number][];
  empty: string;
  label?: (key: string) => string;
}) {
  if (rows.length === 0) return <p className="py-3 text-slate-600">{empty}</p>;
  const max = Math.max(1, ...rows.map(([, v]) => v));
  return (
    <ul className="space-y-2.5">
      {rows.map(([key, value]) => (
        <li key={key} className="grid grid-cols-[minmax(0,9em)_minmax(0,1fr)_auto] items-center gap-3">
          <span className="truncate text-slate-800">{label(key)}</span>
          <span className="h-5 rounded bg-slate-100" title={`${label(key)}: ${fmt(value)} booklets`}>
            <span
              className="block h-full min-w-1 rounded bg-brand-500"
              style={{ width: `${(value / max) * 100}%` }}
            />
          </span>
          <span className="font-bold tabular-nums text-slate-900">{fmt(value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Twelve columns against the dashed monthly-target line. */
export function MonthChart({ summary }: { summary: TrackerSummary }) {
  const target = summary.goal / 12;
  const top = Math.max(target * 1.1, ...summary.byMonth);
  const pct = (v: number) => (v / top) * 88;
  return (
    <figure>
      <p className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-700" aria-hidden="true">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-brand-500" />
          Assembled
        </span>
        <span className="flex items-center gap-2">
          <span className="w-6 border-t-2 border-dashed border-slate-500" />
          Monthly target ({short(target)})
        </span>
      </p>
      <div className="relative flex h-60 items-end gap-1 border-b border-slate-300 sm:gap-2" aria-hidden="true">
        <div
          className="absolute inset-x-0 border-t-2 border-dashed border-slate-500"
          style={{ bottom: `${pct(target)}%` }}
        />
        {summary.byMonth.map((v, i) => (
          <div
            key={MONTHS[i]}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
            title={`${MONTHS[i]}: ${fmt(v)} booklets`}
          >
            <span className="relative z-10 whitespace-nowrap rounded bg-slate-50 text-[9px] font-bold tabular-nums text-slate-800 sm:px-1 sm:text-[11px]">
              {v ? short(v) : ""}
            </span>
            <span
              className="relative block w-full max-w-14 rounded-t bg-brand-500"
              style={{ height: `${pct(v)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1 text-center text-xs text-slate-600 sm:gap-2 sm:text-sm" aria-hidden="true">
        {MONTHS.map((m) => (
          <span key={m} className="min-w-0 flex-1">
            <span className="sm:hidden">{m[0]}</span>
            <span className="hidden sm:inline">{m}</span>
          </span>
        ))}
      </div>
      {/* The same numbers as a table, for screen readers. */}
      <table className="sr-only">
        <caption>
          Booklets assembled each month of {summary.year}. Monthly target: {fmt(target)}.
        </caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Booklets</th>
          </tr>
        </thead>
        <tbody>
          {summary.byMonth.map((v, i) => (
            <tr key={MONTHS[i]}>
              <th scope="row">{MONTHS[i]}</th>
              <td>{fmt(v)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
