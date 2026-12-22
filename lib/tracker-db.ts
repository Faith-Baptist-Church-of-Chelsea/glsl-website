// Assembly tracker — database access (server only). The data lives in a
// Neon Postgres database owned by the church's Vercel team; the connection
// string arrives as DATABASE_URL. Tables are defined in db/schema.sql.

import { neon } from "@neondatabase/serverless";
import {
  DEFAULT_CONFIG,
  summarize,
  type TrackerConfig,
  type TrackerEvent,
  type TrackerSummary,
} from "@/lib/tracker";

function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

export async function getConfig(): Promise<TrackerConfig> {
  const rows = await db()`select year, goal from tracker_config limit 1`;
  if (rows.length === 0) return DEFAULT_CONFIG;
  return { year: Number(rows[0].year), goal: Number(rows[0].goal) };
}

export async function setConfig(cfg: TrackerConfig): Promise<void> {
  await db()`
    insert into tracker_config (id, year, goal) values (true, ${cfg.year}, ${cfg.goal})
    on conflict (id) do update set year = excluded.year, goal = excluded.goal`;
}

type Row = Record<string, unknown>;
const toEvent = (r: Row): TrackerEvent => ({
  id: String(r.id),
  date: String(r.date),
  state: String(r.state),
  city: String(r.city),
  site: String(r.site),
  lang: String(r.lang),
  qty: Number(r.qty),
  vol: Number(r.vol),
  by: String(r.logged_by),
  notes: String(r.notes),
});

/** Every logged event, newest first. Pass a year to get just that year. */
export async function listEvents(year?: number): Promise<TrackerEvent[]> {
  const sql = db();
  const rows = year
    ? await sql`
        select id, to_char(event_date, 'YYYY-MM-DD') as date, state, city, site, lang, qty, vol, logged_by, notes
        from tracker_events
        where event_date >= make_date(${year}::int, 1, 1) and event_date < make_date(${year + 1}::int, 1, 1)
        order by event_date desc, created_at desc`
    : await sql`
        select id, to_char(event_date, 'YYYY-MM-DD') as date, state, city, site, lang, qty, vol, logged_by, notes
        from tracker_events
        order by event_date desc, created_at desc`;
  return rows.map(toEvent);
}

export type EventInput = Omit<TrackerEvent, "id">;

export async function createEvent(e: EventInput): Promise<void> {
  await db()`
    insert into tracker_events (event_date, state, city, site, lang, qty, vol, logged_by, notes)
    values (${e.date}::date, ${e.state}, ${e.city}, ${e.site}, ${e.lang}, ${e.qty}, ${e.vol}, ${e.by}, ${e.notes})`;
}

export async function updateEvent(id: string, e: EventInput): Promise<boolean> {
  const rows = await db()`
    update tracker_events
    set event_date = ${e.date}::date, state = ${e.state}, city = ${e.city}, site = ${e.site},
        lang = ${e.lang}, qty = ${e.qty}, vol = ${e.vol}, logged_by = ${e.by}, notes = ${e.notes},
        updated_at = now()
    where id = ${id}::uuid
    returning id`;
  return rows.length > 0;
}

export async function deleteEvent(id: string): Promise<void> {
  await db()`delete from tracker_events where id = ${id}::uuid`;
}

/**
 * The numbers for the public pages. Returns null instead of throwing if
 * the database can't be reached — a tracker outage should never take the
 * homepage down with it.
 */
export async function loadPublicSummary(now: Date = new Date()): Promise<TrackerSummary | null> {
  try {
    const cfg = await getConfig();
    const events = await listEvents(cfg.year);
    return summarize(events, cfg, now);
  } catch (err) {
    console.error("Assembly tracker: could not load summary", err);
    return null;
  }
}
