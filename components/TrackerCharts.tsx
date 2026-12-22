import TrackerMapPanel from "@/components/TrackerMapPanel";
import { MAP_HEIGHT, MAP_STATES, MAP_WIDTH } from "@/lib/tracker-map";
import {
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

// Map colors, on the navy panel. States with booklets run from a deep blue
// up to the site's bright brand blue as the count rises.
const RAMP_LOW = [14, 86, 128]; // #0e5680
const RAMP_HIGH = [22, 190, 235]; // #16beeb (brand-400)
const HOME_EMPTY = "#24335c"; // a home-region state with nothing logged yet
const CONTEXT = "#0b173b"; // neighbouring states, barely there
const hex = (rgb: number[]) => `rgb(${rgb.join(" ")})`;

function shade(value: number, max: number) {
  const t = Math.sqrt(value / max); // square root keeps small states visible next to a big one
  return { fill: hex(RAMP_LOW.map((c, i) => Math.round(c + (RAMP_HIGH[i] - c) * t))), bright: t >= 0.6 };
}

/**
 * Map of the Great Lakes region. Each state brightens as its count rises;
 * the legend under the map explains the shading.
 */
export function StateMap({ summary }: { summary: TrackerSummary }) {
  const max = Math.max(1, ...Object.values(summary.byState));
  const any = summary.total > 0;

  const legend = (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <span className="flex items-center gap-2">
        Fewer
        <span
          className="h-2.5 w-20 rounded-full sm:w-28"
          style={{ background: `linear-gradient(to right, ${hex(RAMP_LOW)}, ${hex(RAMP_HIGH)})` }}
        />
        More{any ? ` (${short(max)})` : ""}
      </span>
      <span className="flex items-center gap-2">
        <span className="size-2.5 rounded-sm ring-1 ring-white/30" style={{ background: HOME_EMPTY }} />
        None yet
      </span>
    </span>
  );

  return (
    <div>
      <TrackerMapPanel legend={legend}>
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="block h-auto w-full"
          aria-hidden="true"
          focusable="false"
        >
          {MAP_STATES.map((st) => {
            const value = summary.byState[st.code] ?? 0;
            const fill = value > 0 ? shade(value, max).fill : st.home ? HOME_EMPTY : CONTEXT;
            const quiet = !st.home && value === 0;
            return (
              <path
                key={st.code}
                d={st.d}
                fill={fill}
                stroke={quiet ? "#16244f" : "#061031"}
                strokeWidth={quiet ? 1 : 2}
                strokeLinejoin="round"
                data-state={STATE_NAMES[st.code]}
                data-value={value > 0 ? `${fmt(value)} booklets` : "none yet"}
                className="cursor-pointer transition-[filter] duration-150 hover:brightness-125"
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {MAP_STATES.filter((st) => st.label).map((st) => {
            const value = summary.byState[st.code] ?? 0;
            if (!st.home && value === 0) return null;
            const bright = value > 0 && shade(value, max).bright;
            return (
              <span
                key={st.code}
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center leading-none ${
                  value > 0 ? (bright ? "text-navy" : "text-white") : "text-slate-300"
                }`}
                style={{ left: `${st.x}%`, top: `${st.y}%` }}
              >
                <span className="text-[10px] font-bold tracking-wide sm:text-xs">{st.code}</span>
                {st.home && value > 0 && (
                  <span className="mt-0.5 text-[9px] font-semibold tabular-nums sm:text-[11px]">{short(value)}</span>
                )}
              </span>
            );
          })}
        </div>
      </TrackerMapPanel>

      {summary.otherStates.length > 0 && (
        <p className="mt-3 text-sm text-slate-600">
          Also served:{" "}
          {summary.otherStates.map(([code, v]) => `${STATE_NAMES[code] ?? code} (${fmt(v)})`).join(", ")}
        </p>
      )}

      {/* The same numbers as a list, for screen readers. */}
      <ul className="sr-only">
        {MAP_STATES.filter((st) => st.home || (summary.byState[st.code] ?? 0) > 0).map((st) => (
          <li key={st.code}>
            {STATE_NAMES[st.code]}: {fmt(summary.byState[st.code] ?? 0)} booklets
          </li>
        ))}
      </ul>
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
