"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, requestReset, resetPassword, saveAddress } from "@/app/actions/auth";

function Msg({ state }: { state: { error?: string; message?: string } | null }) {
  if (!state) return null;
  return state.error ? <p className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{state.error}</p> : <p className="rounded border border-magenta/40 bg-magenta/10 p-3 text-sm text-magenta-300">{state.message}</p>;
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" /></div>
      <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
      <Msg state={state} />
      <button className="btn-hot w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      <div className="flex justify-between text-sm text-mute">
        <Link href="/account/forgot" className="hover:text-magenta">Forgot password?</Link>
        <Link href={`/account/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="hover:text-magenta">Create account</Link>
      </div>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(register, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" className="input" /></div>
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" /></div>
      <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="input" /></div>
      <label className="flex gap-3 text-sm text-chrome"><input type="checkbox" name="age" required className="mt-1 accent-magenta" /> I am at least 18 years old.</label>
      <label className="flex gap-3 text-sm text-chrome"><input type="checkbox" name="ruo" required className="mt-1 accent-magenta" /> <span>I agree to the <Link href="/legal/terms" className="text-magenta-300">Terms</Link> and <Link href="/legal/research-use" className="text-magenta-300">Research Use Policy</Link>.</span></label>
      <Msg state={state} />
      <button className="btn-hot w-full" disabled={pending}>{pending ? "Creating…" : "Create account"}</button>
      <p className="text-sm text-mute">Already have an account? <Link href="/account/login" className="text-magenta-300">Sign in</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestReset, null);
  return (
    <form action={action} className="space-y-4">
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" /></div>
      <Msg state={state} />
      <button className="btn-hot w-full" disabled={pending}>Send reset link</button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="input" /></div>
      <Msg state={state} />
      <button className="btn-hot w-full" disabled={pending}>Set new password</button>
    </form>
  );
}

export function AddressForm({ address }: { address: Record<string, unknown> | null }) {
  const [state, action, pending] = useActionState(saveAddress, null);
  const f = (k: string) => String(address?.[k] ?? "");
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><label className="label" htmlFor="a-name">Full name</label><input id="a-name" name="name" defaultValue={f("name")} required className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="a-line1">Address</label><input id="a-line1" name="line1" defaultValue={f("line1")} required className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="a-line2">Apt, suite</label><input id="a-line2" name="line2" defaultValue={f("line2")} className="input" /></div>
      <div><label className="label" htmlFor="a-city">City</label><input id="a-city" name="city" defaultValue={f("city")} required className="input" /></div>
      <div><label className="label" htmlFor="a-state">State</label><input id="a-state" name="state" defaultValue={f("state")} required maxLength={2} className="input" /></div>
      <div><label className="label" htmlFor="a-zip">ZIP</label><input id="a-zip" name="postalCode" defaultValue={f("postalCode")} required className="input" /></div>
      <div><label className="label" htmlFor="a-phone">Phone</label><input id="a-phone" name="phone" defaultValue={f("phone")} className="input" /></div>
      <div className="sm:col-span-2 space-y-3"><Msg state={state} /><button className="btn-ghost" disabled={pending}>Save address</button></div>
    </form>
  );
}
