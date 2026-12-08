"use client";

import { useActionState } from "react";
import { subscribe } from "@/app/actions/newsletter";

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, null as null | { ok: boolean; message: string });
  return (
    <form action={action} className="flex w-full flex-col gap-2">
      <div className="flex">
        <input name="email" type="email" required placeholder="Enter your email" className="input rounded-r-none" aria-label="Email" />
        <button className="btn-hot shrink-0" disabled={pending}>
          Subscribe
        </button>
      </div>
      {state && <p className={`text-xs ${state.ok ? "text-magenta-300" : "text-red-400"}`}>{state.message}</p>}
    </form>
  );
}
