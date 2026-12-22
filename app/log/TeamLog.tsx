"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { GoalBar } from "@/components/TrackerCharts";
import {
  HOME_STATES,
  LANGUAGES,
  STATE_NAMES,
  fmt,
  paceText,
  pctText,
  prettyDate,
  type TrackerConfig,
  type TrackerEvent,
  type TrackerSummary,
} from "@/lib/tracker";
import { logout, removeEvent, saveEvent, saveGoal, type ActionResult } from "./actions";

// The signed-in team page: a form to log an assembly stop, the full list
// of events (search, filter, edit, delete), and the year's goal.

const byName = (a: string, b: string) => STATE_NAMES[a].localeCompare(STATE_NAMES[b]);
const HOME_SORTED = [...HOME_STATES].sort(byName);
const OTHER_SORTED = Object.keys(STATE_NAMES).filter((k) => !HOME_STATES.includes(k)).sort(byName);

function StateOptions() {
  return (
    <>
      <optgroup label="Our region">
        {HOME_SORTED.map((k) => (
          <option key={k} value={k}>{STATE_NAMES[k]}</option>
        ))}
      </optgroup>
      <optgroup label="Other states">
        {OTHER_SORTED.map((k) => (
          <option key={k} value={k}>{STATE_NAMES[k]}</option>
        ))}
      </optgroup>
    </>
  );
}

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const field = "block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900";
const labelCls = "grid gap-1.5 text-sm font-semibold text-slate-800";
const btnPrimary = "min-h-11 rounded-lg bg-brand-500 px-5 font-bold text-white transition-colors hover:bg-brand-600 disabled:opacity-60";
const btnPlain = "min-h-11 rounded-lg border border-slate-300 bg-white px-5 font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-60";
const btnSmall = "min-h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100";

const PAGE = 50;

export default function TeamLog({
  events,
  config,
  summary,
}: {
  events: TrackerEvent[];
  config: TrackerConfig;
  summary: TrackerSummary;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<TrackerEvent | null>(null);
  const [formMsg, setFormMsg] = useState<ActionResult | null>(null);
  const [goalMsg, setGoalMsg] = useState<ActionResult | null>(null);
  const [listMsg, setListMsg] = useState<ActionResult | null>(null);
  const [toDelete, setToDelete] = useState<TrackerEvent | null>(null);
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [langFilter, setLangFilter] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [copied, setCopied] = useState("");

  const input = (name: string) =>
    formRef.current?.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
  const setValue = (name: string, value: string) => {
    const el = input(name);
    if (el) el.value = value;
  };

  // Start the form on today's date with the name this person used last time.
  useEffect(() => {
    const date = formRef.current?.elements.namedItem("date") as HTMLInputElement | null;
    if (date && !date.value) date.value = todayISO();
    try {
      const by = formRef.current?.elements.namedItem("by") as HTMLInputElement | null;
      const saved = localStorage.getItem("glsl-logged-by");
      if (by && saved && !by.value) by.value = saved;
    } catch {
      /* private browsing — fine */
    }
  }, []);

  // Clear the stop-specific fields, but keep the date and name: the next
  // entry is usually the same event in another language.
  function clearEntry() {
    for (const n of ["state", "city", "site", "lang", "qty", "vol", "notes"]) setValue(n, "");
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (editing) data.set("id", editing.id);
    setFormMsg(null);
    startTransition(async () => {
      const result = await saveEvent(data);
      setFormMsg(result);
      if (!result.ok) return;
      try {
        localStorage.setItem("glsl-logged-by", String(data.get("by") ?? ""));
      } catch {
        /* private browsing — fine */
      }
      const wasEditing = editing !== null;
      setEditing(null);
      if (wasEditing) {
        clearEntry();
      } else {
        // Same stop, next language: keep the place, clear the count.
        for (const n of ["lang", "qty", "notes"]) setValue(n, "");
        input("lang")?.focus();
      }
    });
  }

  function startEdit(ev: TrackerEvent) {
    setEditing(ev);
    setFormMsg({ ok: true, message: "Editing an existing event." });
    const values: Record<string, string> = {
      date: ev.date, state: ev.state, city: ev.city, site: ev.site, lang: ev.lang,
      qty: String(ev.qty), vol: ev.vol ? String(ev.vol) : "", by: ev.by, notes: ev.notes,
    };
    for (const [n, v] of Object.entries(values)) setValue(n, v);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function cancelEdit() {
    setEditing(null);
    setFormMsg(null);
    clearEntry();
  }

  function askDelete(ev: TrackerEvent) {
    setToDelete(ev);
    dialogRef.current?.showModal();
  }

  function confirmDelete() {
    const ev = toDelete;
    dialogRef.current?.close();
    if (!ev) return;
    startTransition(async () => {
      const result = await removeEvent(ev.id);
      setListMsg(result);
      if (result.ok && editing?.id === ev.id) cancelEdit();
    });
  }

  function onGoalSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setGoalMsg(null);
    startTransition(async () => setGoalMsg(await saveGoal(data)));
  }

  const usedLangs = useMemo(
    () => [...new Set(events.map((e) => e.lang.trim()).filter(Boolean))].sort(),
    [events]
  );
  const langSuggestions = useMemo(() => [...new Set([...LANGUAGES, ...usedLangs])].sort(), [usedLangs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter(
      (e) =>
        (!stateFilter || e.state === stateFilter) &&
        (!langFilter || e.lang.trim() === langFilter) &&
        (!q || [e.city, e.site, e.notes, e.by, STATE_NAMES[e.state]].join(" ").toLowerCase().includes(q))
    );
  }, [events, query, stateFilter, langFilter]);
  const filteredTotal = filtered.reduce((sum, e) => sum + e.qty, 0);

  async function copyCsv() {
    const quote = (v: unknown) => {
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [
      ["Date", "State", "City", "Venue", "Language", "Booklets", "Volunteers", "Logged by", "Notes"].join(","),
      ...filtered.map((e) => [e.date, e.state, e.city, e.site, e.lang, e.qty, e.vol, e.by, e.notes].map(quote).join(",")),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(`Copied ${filtered.length} row${filtered.length === 1 ? "" : "s"}`);
    } catch {
      setCopied("Copy was blocked by the browser");
    }
    setTimeout(() => setCopied(""), 2500);
  }

  const pace = paceText(summary);
  const stats = [
    { label: "Progress", value: pctText(summary), note: "of the goal" },
    { label: "Pace", value: pace.value, note: pace.note },
    { label: "Weekly need", value: summary.phase === "after" ? "—" : fmt(summary.weeklyNeed), note: "per week to finish" },
    { label: "Events", value: fmt(summary.eventCount), note: `logged for ${summary.year}` },
  ];

  return (
    <main className="flex-1 bg-slate-50">
      {/* Where the year stands. */}
      <div className="bg-slate-950 px-4 pb-10 pt-10 text-white">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-400">Seedline team</p>
              <h1 className="mt-2 text-4xl sm:text-5xl">Assembly log</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/progress" className="inline-flex min-h-11 items-center rounded-lg border border-slate-600 px-4 text-sm font-semibold text-slate-200 hover:bg-slate-800">
                View public page
              </Link>
              <form action={logout}>
                <button type="submit" className="min-h-11 rounded-lg border border-slate-600 px-4 text-sm font-semibold text-slate-200 hover:bg-slate-800">
                  Sign out
                </button>
              </form>
            </div>
          </div>

          <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-5xl leading-none text-brand-400 sm:text-6xl">{fmt(summary.total)}</span>
            <span className="text-slate-300">
              of {fmt(summary.goal)} booklets in {summary.year}
            </span>
          </p>
          <div className="mt-4">
            <GoalBar summary={summary} />
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((t) => (
              <div key={t.label} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-center">
                <dt className="text-xs font-semibold uppercase tracking-wider text-brand-400">{t.label}</dt>
                <dd className="mt-1 text-2xl font-bold leading-tight">{t.value}</dd>
                <dd className="text-xs text-slate-400">{t.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Log (or edit) an event. */}
      <div className="px-4 py-10">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl text-slate-900">{editing ? "Edit this event" : "Log an assembly event"}</h2>
          <p className="mb-5 mt-1 text-slate-600">
            One entry per location and language. If a church assembled two
            languages, log each one separately.
          </p>
          <form
            ref={formRef}
            onSubmit={onSubmit}
            autoComplete="off"
            className={`grid gap-4 rounded-xl border bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6 lg:grid-cols-4 ${
              editing ? "border-brand-500 ring-2 ring-brand-500/30" : "border-slate-200"
            }`}
          >
            <label className={labelCls}>
              Date
              <input type="date" name="date" required className={field} />
            </label>
            <label className={labelCls}>
              State
              <select name="state" required defaultValue="" className={field}>
                <option value="">Choose…</option>
                <StateOptions />
              </select>
            </label>
            <label className={labelCls}>
              City
              <input name="city" maxLength={80} placeholder="e.g. Grand Rapids" className={field} />
            </label>
            <label className={labelCls}>
              Church or venue
              <input name="site" maxLength={120} placeholder="e.g. Calvary Baptist" className={field} />
            </label>
            <label className={labelCls}>
              Language
              <input name="lang" list="tracker-langs" required maxLength={40} placeholder="e.g. Spanish" className={field} />
            </label>
            <label className={labelCls}>
              Booklets assembled
              <input type="number" name="qty" min={1} step={1} inputMode="numeric" required className={field} />
            </label>
            <label className={labelCls}>
              Volunteers
              <input type="number" name="vol" min={0} step={1} inputMode="numeric" className={field} />
            </label>
            <label className={labelCls}>
              Logged by
              <input name="by" maxLength={60} placeholder="Your name" className={field} />
            </label>
            <label className={`${labelCls} sm:col-span-2 lg:col-span-4`}>
              Notes
              <textarea name="notes" rows={2} maxLength={600} placeholder="Anything worth remembering about this stop" className={field} />
            </label>
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
              <button type="submit" disabled={pending} className={btnPrimary}>
                {pending ? "Saving…" : editing ? "Save changes" : "Add to tracker"}
              </button>
              {editing && (
                <button type="button" onClick={cancelEdit} className={btnPlain}>
                  Cancel edit
                </button>
              )}
              <span role="status" className={`text-sm font-medium ${formMsg && !formMsg.ok ? "text-red-700" : "text-slate-700"}`}>
                {formMsg?.message}
              </span>
            </div>
          </form>
          <datalist id="tracker-langs">
            {langSuggestions.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </div>
      </div>

      {/* Everything logged so far. */}
      <div className="bg-white px-4 py-10">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl text-slate-900">Every event</h2>
          <p className="mb-5 mt-1 text-slate-600">
            {filtered.length > 0
              ? `${fmt(filtered.length)} event${filtered.length === 1 ? "" : "s"} · ${fmt(filteredTotal)} booklets${
                  stateFilter ? ` in ${STATE_NAMES[stateFilter]}` : ""
                } · all years, newest first`
              : "All logged stops, newest first."}
          </p>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <input
                type="search"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }}
                placeholder="Search city, venue, notes"
                aria-label="Search events"
                className={`${field} sm:w-64`}
              />
              <select
                value={stateFilter}
                onChange={(e) => { setStateFilter(e.target.value); setShown(PAGE); }}
                aria-label="Filter by state"
                className={`${field} sm:w-48`}
              >
                <option value="">All states</option>
                <StateOptions />
              </select>
              <select
                value={langFilter}
                onChange={(e) => { setLangFilter(e.target.value); setShown(PAGE); }}
                aria-label="Filter by language"
                className={`${field} sm:w-48`}
              >
                <option value="">All languages</option>
                {usedLangs.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <button type="button" onClick={copyCsv} disabled={filtered.length === 0} className={btnPlain}>
              {copied || "Copy as CSV"}
            </button>
          </div>

          <p role="status" className={`text-sm font-medium ${listMsg && !listMsg.ok ? "text-red-700" : "text-slate-700"}`}>
            {listMsg?.message}
          </p>

          {filtered.length === 0 ? (
            <p className="py-6 text-slate-600">
              {events.length === 0
                ? "No events yet. Log your first assembly above and it will show here — and on the public progress page."
                : "No events match these filters."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[15px]">
                <thead className="max-sm:sr-only">
                  <tr className="border-b-2 border-slate-200 text-sm text-slate-600">
                    <th scope="col" className="p-2 font-semibold">Date</th>
                    <th scope="col" className="p-2 font-semibold">Place</th>
                    <th scope="col" className="p-2 font-semibold">Venue</th>
                    <th scope="col" className="p-2 font-semibold">Language</th>
                    <th scope="col" className="p-2 text-right font-semibold">Booklets</th>
                    <th scope="col" className="p-2 text-right font-semibold">Volunteers</th>
                    <th scope="col" className="p-2"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, shown).map((e) => (
                    <tr
                      key={e.id}
                      className={`border-b border-slate-200 align-top max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-3 max-sm:py-3 ${
                        editing?.id === e.id ? "bg-sky-50" : ""
                      }`}
                    >
                      <td className="whitespace-nowrap p-2 max-sm:p-0 max-sm:font-semibold">{prettyDate(e.date)}</td>
                      <td className="p-2 max-sm:p-0 max-sm:text-right">{[e.city, e.state].filter(Boolean).join(", ")}</td>
                      <td className="p-2 max-sm:col-span-2 max-sm:p-0">
                        {e.site}
                        {e.notes && <div className="text-sm text-slate-600">{e.notes}</div>}
                        {e.by && <div className="text-sm text-slate-600">Logged by {e.by}</div>}
                      </td>
                      <td className="p-2 max-sm:p-0">{e.lang}</td>
                      <td className="p-2 text-right font-bold tabular-nums max-sm:p-0">
                        {fmt(e.qty)}
                        <span className="font-normal text-slate-600 sm:hidden"> booklets</span>
                      </td>
                      <td className="p-2 text-right tabular-nums max-sm:p-0 max-sm:text-left max-sm:text-sm max-sm:text-slate-600">
                        {e.vol ? fmt(e.vol) : ""}
                        {e.vol ? <span className="sm:hidden"> volunteers</span> : null}
                      </td>
                      <td className="p-2 max-sm:col-span-2 max-sm:p-0 max-sm:pt-2">
                        <div className="flex gap-2 sm:justify-end">
                          <button type="button" onClick={() => startEdit(e)} className={btnSmall} aria-label={`Edit ${e.lang} event on ${prettyDate(e.date)}`}>
                            Edit
                          </button>
                          <button type="button" onClick={() => askDelete(e)} className={btnSmall} aria-label={`Delete ${e.lang} event on ${prettyDate(e.date)}`}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {filtered.length > shown && (
            <button type="button" onClick={() => setShown((n) => n + PAGE)} className={`${btnPlain} mt-4`}>
              Show more
            </button>
          )}
        </div>
      </div>

      {/* The goal. */}
      <div className="bg-slate-950 px-4 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl">Goal settings</h2>
          <p className="mb-5 mt-1 text-slate-300">
            Shared by everyone, and shown on the public page. Change the
            year or the target here.
          </p>
          <form
            key={`${config.year}-${config.goal}`}
            onSubmit={onGoalSubmit}
            className="grid gap-4 rounded-xl border border-white/20 bg-white/10 p-5 sm:grid-cols-[10rem_14rem_1fr] sm:items-end sm:p-6"
          >
            <label className="grid gap-1.5 text-sm font-semibold">
              Year
              <input type="number" name="year" min={2020} max={2100} required defaultValue={config.year} className={field} />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Booklet goal
              <input type="number" name="goal" min={1} step={1000} required defaultValue={config.goal} className={field} />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={pending} className="min-h-11 rounded-lg border border-white/40 px-5 font-semibold text-white hover:bg-white/10 disabled:opacity-60">
                Save goal
              </button>
              <span role="status" className={`text-sm font-medium ${goalMsg && !goalMsg.ok ? "text-red-300" : "text-slate-200"}`}>
                {goalMsg?.message}
              </span>
            </div>
          </form>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setToDelete(null)}
        className="m-auto max-w-md rounded-xl p-6 text-slate-800 backdrop:bg-black/50"
      >
        <p className="font-medium">
          {toDelete
            ? `Delete ${fmt(toDelete.qty)} ${toDelete.lang} booklets in ${[toDelete.city, toDelete.state].filter(Boolean).join(", ")}? This can't be undone.`
            : "Delete this event?"}
        </p>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={confirmDelete} className="min-h-11 rounded-lg bg-red-700 px-5 font-bold text-white hover:bg-red-800">
            Delete
          </button>
          <button type="button" onClick={() => dialogRef.current?.close()} autoFocus className={btnPlain}>
            Keep it
          </button>
        </div>
      </dialog>
    </main>
  );
}
