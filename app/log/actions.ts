"use server";

// Everything the team can do from /log. Each of these is a public endpoint
// as far as the internet is concerned, so every one that changes data
// checks the sign-in cookie itself rather than trusting the page to.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { LANGUAGES, STATE_NAMES } from "@/lib/tracker";
import { isSignedIn, passwordMatches, signIn, signOut, trackerConfigured } from "@/lib/tracker-auth";
import { createEvent, deleteEvent, setConfig, updateEvent, type EventInput } from "@/lib/tracker-db";

export type ActionResult = { ok: boolean; message: string };

const NOT_SIGNED_IN: ActionResult = {
  ok: false,
  message: "Your sign-in has expired. Reload the page and sign in again.",
};

// The public numbers are cached; refresh them the moment something changes.
function refresh() {
  revalidatePath("/progress");
  revalidatePath("/");
  revalidatePath("/log");
}

export async function login(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  if (!trackerConfigured()) {
    return { ok: false, message: "The team log isn't set up yet (no password configured)." };
  }
  if (!passwordMatches(String(form.get("password") ?? ""))) {
    // Slow down anyone guessing.
    await new Promise((r) => setTimeout(r, 1000));
    return { ok: false, message: "That password isn't right." };
  }
  await signIn();
  redirect("/log");
}

export async function logout(): Promise<void> {
  await signOut();
  redirect("/log");
}

const text = (form: FormData, key: string, max: number) =>
  String(form.get(key) ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readEvent(form: FormData): EventInput | string {
  const date = text(form, "date", 10);
  const parsed = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!parsed || Number.isNaN(Date.parse(date))) return "Choose the date of the assembly.";
  const year = Number(parsed[1]);
  if (year < 2020 || year > 2100) return "That date doesn't look right — check the year.";

  const state = text(form, "state", 2).toUpperCase();
  if (!STATE_NAMES[state]) return "Choose a state.";

  let lang = text(form, "lang", 40);
  if (!lang) return "Enter the language of the booklets.";
  // "spanish" and "Spanish" should count as one language.
  lang = LANGUAGES.find((l) => l.toLowerCase() === lang.toLowerCase()) ?? lang;

  const qty = Number(text(form, "qty", 12));
  if (!Number.isInteger(qty) || qty < 1) return "Enter how many booklets were assembled.";
  if (qty > 5_000_000) return "That's more booklets than one event can hold — check the number.";

  const volRaw = text(form, "vol", 12);
  const vol = volRaw === "" ? 0 : Number(volRaw);
  if (!Number.isInteger(vol) || vol < 0 || vol > 100_000) return "Check the number of volunteers.";

  return {
    date,
    state,
    city: text(form, "city", 80),
    site: text(form, "site", 120),
    lang,
    qty,
    vol,
    by: text(form, "by", 60),
    notes: String(form.get("notes") ?? "").trim().slice(0, 600),
  };
}

export async function saveEvent(form: FormData): Promise<ActionResult> {
  if (!(await isSignedIn())) return NOT_SIGNED_IN;
  const event = readEvent(form);
  if (typeof event === "string") return { ok: false, message: event };

  const id = text(form, "id", 36);
  const where = `${event.city ? event.city + ", " : ""}${event.state}`;
  const what = `${event.qty.toLocaleString("en-US")} ${event.lang} booklets in ${where}`;
  try {
    if (id) {
      if (!UUID.test(id)) return { ok: false, message: "Couldn't find that event to update." };
      const found = await updateEvent(id, event);
      if (!found) return { ok: false, message: "That event no longer exists — someone may have deleted it." };
    } else {
      await createEvent(event);
    }
  } catch (err) {
    console.error("Assembly tracker: save failed", err);
    return { ok: false, message: "Couldn't save just now. Nothing was lost on your screen — try again in a moment." };
  }
  refresh();
  return { ok: true, message: `${id ? "Updated" : "Added"}: ${what}.` };
}

export async function removeEvent(id: string): Promise<ActionResult> {
  if (!(await isSignedIn())) return NOT_SIGNED_IN;
  if (!UUID.test(id)) return { ok: false, message: "Couldn't find that event." };
  try {
    await deleteEvent(id);
  } catch (err) {
    console.error("Assembly tracker: delete failed", err);
    return { ok: false, message: "Couldn't delete just now. Try again in a moment." };
  }
  refresh();
  return { ok: true, message: "Event deleted." };
}

export async function saveGoal(form: FormData): Promise<ActionResult> {
  if (!(await isSignedIn())) return NOT_SIGNED_IN;
  const year = Number(text(form, "year", 4));
  const goal = Number(text(form, "goal", 12));
  if (!Number.isInteger(year) || year < 2020 || year > 2100) return { ok: false, message: "Enter a year." };
  if (!Number.isInteger(goal) || goal < 1 || goal > 100_000_000) return { ok: false, message: "Enter a booklet goal." };
  try {
    await setConfig({ year, goal });
  } catch (err) {
    console.error("Assembly tracker: goal save failed", err);
    return { ok: false, message: "Couldn't save just now. Try again in a moment." };
  }
  refresh();
  return { ok: true, message: `Saved: ${goal.toLocaleString("en-US")} booklets in ${year}.` };
}
