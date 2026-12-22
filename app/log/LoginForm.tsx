"use client";

import { useActionState } from "react";
import { login, type ActionResult } from "./actions";

const START: ActionResult = { ok: true, message: "" };

export default function LoginForm() {
  const [result, action, pending] = useActionState(login, START);
  return (
    <form action={action} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <label htmlFor="password" className="block text-sm font-semibold text-slate-800">
        Team password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="mt-1.5 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base"
      />
      <button
        type="submit"
        disabled={pending}
        className="mt-4 min-h-11 w-full rounded-lg bg-brand-500 px-5 font-bold text-white transition-colors hover:bg-brand-600 disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p role="status" className="mt-3 min-h-6 text-sm font-medium text-red-700">
        {result.ok ? "" : result.message}
      </p>
    </form>
  );
}
