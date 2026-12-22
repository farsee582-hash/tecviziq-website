"use client";

import { useActionState } from "react";
import { signIn } from "./actions";
import { inputClass, primaryClass } from "./ui";

export function SignIn({ ready, live }: { ready: boolean; live: boolean }) {
  const [error, action, pending] = useActionState(signIn, "");

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-bg p-8">
        <h1 className="font-display text-xl font-medium text-fg">Tecviziq admin</h1>
        {ready ? (
          <form action={action} className="mt-6">
            <label htmlFor="password" className="text-sm font-medium text-fg">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus className={inputClass} />
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
            <button disabled={pending} className={`${primaryClass} mt-6 w-full`}>{pending ? "Signing in…" : "Sign in"}</button>
          </form>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            No password is set yet. In the website folder, run <code className="rounded bg-surface px-1.5 py-0.5 text-fg">npm run admin:password{live ? ":live" : ""}</code>, then reload this page.
          </p>
        )}
      </div>
    </div>
  );
}
