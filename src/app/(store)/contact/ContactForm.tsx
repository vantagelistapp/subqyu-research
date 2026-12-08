"use client";

import { useActionState } from "react";
import { sendContact } from "@/app/actions/contact";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, null as null | { ok: boolean; message: string });
  if (state?.ok) return <p className="text-magenta-300">{state.message}</p>;
  return (
    <form action={action} className="space-y-4">
      <input name="company" className="hidden" tabIndex={-1} autoComplete="off" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-name">Name</label><input id="c-name" name="name" required className="input" /></div>
        <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" name="email" type="email" required className="input" /></div>
      </div>
      <div><label className="label" htmlFor="c-subject">Subject</label><input id="c-subject" name="subject" className="input" /></div>
      <div><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" name="message" required rows={6} className="input" /></div>
      {state && !state.ok && <p className="text-sm text-red-400">{state.message}</p>}
      <p className="text-xs text-mute">We cannot answer questions about dosing, human use or medical applications.</p>
      <button className="btn-hot" disabled={pending}>Send message</button>
    </form>
  );
}
