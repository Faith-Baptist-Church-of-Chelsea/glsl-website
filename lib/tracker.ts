// Assembly tracker — shared types, reference lists, and the math that turns
// a list of logged events into the numbers shown on /progress and /log.
// No database or server code in here, so both server and client can use it.

export type TrackerEvent = {
  id: string;
  date: string; // YYYY-MM-DD
  state: string; // two-letter code
  city: string;
  site: string; // church or venue
  lang: string;
  qty: number; // booklets assembled
  vol: number; // volunteers
  by: string; // who logged it
  notes: string;
};

export type TrackerConfig = { year: number; goal: number };

export const DEFAULT_CONFIG: TrackerConfig = { year: 2027, goal: 1_500_000 };

// The states Seedline normally works in, laid out as a tile map:
// [code, row, column]. Anything logged outside these shows up in an
// "also served" line under the map.
export const HOME_TILES: [string, number, number][] = [
  ["MN", 0, 0], ["WI", 0, 1], ["MI", 0, 2], ["NY", 0, 4],
  ["IL", 1, 1], ["IN", 1, 2], ["OH", 1, 3], ["PA", 1, 4],
  ["WV", 2, 3], ["VA", 2, 4],
];
export const HOME_STATES = HOME_TILES.map((t) => t[0]);

export const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan",
  MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey",
  NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota",
  OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee",
  TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington",
  WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

// Suggestions for the language field — any language can be typed.
export const LANGUAGES = [
  "English", "Spanish", "French", "Haitian Creole", "Portuguese", "Chinese",
  "Vietnamese", "Korean", "Arabic", "Russian", "Tagalog", "Hindi", "Swahili",
  "Ukrainian",
];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// Compact form for tight spots: 1,250 -> 1.3k, 412,000 -> 412k, 1,500,000 -> 1.5M.
export function short(n: number): string {
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.?0+$/, "") + "M";
  if (n >= 1e4) return Math.round(n / 1e3) + "k";
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "k";
  return String(Math.round(n));
}

// "2027-03-14" -> "Mar 14, 2027", without any timezone arithmetic.
export function prettyDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${MONTHS[Number(m[2]) - 1] ?? m[2]} ${Number(m[3])}, ${m[1]}`;
}

export type TrackerSummary = {
  year: number;
  goal: number;
  total: number;
  /** total / goal, as a percentage (can pass 100). */
  pct: number;
  /** How far through the year we are, 0–1. */
  yearFraction: number;
  /** Where the count "should" be today to finish on time. */
  expected: number;
  phase: "before" | "during" | "after";
  daysToStart: number;
  /** Booklets per week still needed to reach the goal. */
  weeklyNeed: number;
  byState: Record<string, number>;
  byLang: [string, number][];
  byMonth: number[];
  topStates: [string, number][];
  otherStates: [string, number][];
  volunteers: number;
  eventCount: number;
  stateCount: number;
  langCount: number;
};

const DAY = 86_400_000;
// Seedline's year turns over at midnight Eastern (UTC-5 in January).
const yearStart = (year: number) => Date.UTC(year, 0, 1, 5);

export function summarize(events: TrackerEvent[], cfg: TrackerConfig, now: Date): TrackerSummary {
  const { year, goal } = cfg;
  const inYear = events.filter((e) => e.date.slice(0, 4) === String(year));

  const byState: Record<string, number> = {};
  const langs: Record<string, number> = {};
  const byMonth = Array<number>(12).fill(0);
  let total = 0;
  let volunteers = 0;
  for (const e of inYear) {
    total += e.qty;
    volunteers += e.vol;
    byState[e.state] = (byState[e.state] ?? 0) + e.qty;
    const lang = e.lang.trim() || "Unspecified";
    langs[lang] = (langs[lang] ?? 0) + e.qty;
    const month = Number(e.date.slice(5, 7)) - 1;
    if (month >= 0 && month < 12) byMonth[month] += e.qty;
  }

  const start = yearStart(year);
  const end = yearStart(year + 1);
  const t = now.getTime();
  const yearFraction = Math.max(0, Math.min(1, (t - start) / (end - start)));
  const phase = t < start ? "before" : t >= end ? "after" : "during";
  const weeksLeft = phase === "before" ? (end - start) / (7 * DAY) : Math.max(1, (end - t) / (7 * DAY));

  const desc = (a: [string, number], b: [string, number]) => b[1] - a[1];
  const stateEntries = Object.entries(byState).filter(([, v]) => v > 0).sort(desc);

  return {
    year,
    goal,
    total,
    pct: goal > 0 ? (total / goal) * 100 : 0,
    yearFraction,
    expected: goal * yearFraction,
    phase,
    daysToStart: phase === "before" ? Math.ceil((start - t) / DAY) : 0,
    weeklyNeed: phase === "after" ? 0 : Math.max(0, goal - total) / weeksLeft,
    byState,
    byLang: Object.entries(langs).sort(desc),
    byMonth,
    topStates: stateEntries.slice(0, 8),
    otherStates: stateEntries.filter(([k]) => !HOME_STATES.includes(k)),
    volunteers,
    eventCount: inYear.length,
    stateCount: stateEntries.length,
    langCount: Object.keys(langs).length,
  };
}

// The "Pace" tile: how far ahead of or behind today's target the count is.
export function paceText(s: TrackerSummary): { value: string; note: string } {
  if (s.phase === "before") {
    return { value: "Jan 1", note: `count begins in ${s.daysToStart} day${s.daysToStart === 1 ? "" : "s"}` };
  }
  if (s.phase === "after") {
    return s.total >= s.goal
      ? { value: "Goal met", note: "praise God" }
      : { value: "Year ended", note: `${fmt(s.goal - s.total)} short of the goal` };
  }
  const diff = s.total - s.expected;
  return {
    value: (diff >= 0 ? "+" : "−") + short(Math.abs(diff)),
    note: diff >= 0 ? "ahead of today's target" : "behind today's target",
  };
}

export function pctText(s: TrackerSummary): string {
  return s.pct.toFixed(s.pct > 0 && s.pct < 10 ? 1 : 0) + "%";
}
