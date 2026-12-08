"use client";

import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Lock } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatMoney } from "@/lib/money";
import { quoteCart } from "@/app/actions/quote";

type Method = { id: "CARD" | "CRYPTO" | "ZELLE" | "ACH"; label: string };
type Quote = Awaited<ReturnType<typeof quoteCart>>;

declare global {
  interface Window {
    CollectJS?: {
      configure: (opts: Record<string, unknown>) => void;
      startPaymentRequest: () => void;
    };
  }
}

const US_STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

export function CheckoutForm({
  methods,
  tokenizationKey,
  defaults,
  signedIn,
  shippingInfo,
}: {
  methods: Method[];
  tokenizationKey: string;
  defaults: Record<string, string>;
  signedIn: boolean;
  shippingInfo: { flat: number; freeOver: number; express: number };
}) {
  const router = useRouter();
  const { lines, ready, clear } = useCart();
  const [form, setForm] = useState(defaults);
  const [speed, setSpeed] = useState<"standard" | "express">("standard");
  const [method, setMethod] = useState<Method["id"] | undefined>(methods[0]?.id);
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [note, setNote] = useState("");
  const [ruo, setRuo] = useState(false);
  const [age, setAge] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [collectReady, setCollectReady] = useState(false);
  const [, startTransition] = useTransition();
  const pendingSubmit = useRef<((token: string) => void) | null>(null);

  const items = lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity }));
  const itemsKey = JSON.stringify(items);

  useEffect(() => {
    if (!ready || items.length === 0) return;
    startTransition(async () => setQuote(await quoteCart(JSON.parse(itemsKey), speed, appliedCode || undefined)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, speed, appliedCode, ready]);

  function configureCollect() {
    if (!window.CollectJS) return;
    window.CollectJS.configure({
      variant: "inline",
      styleSniffer: false,
      customCss: { color: "#ffffff", "background-color": "#0b0b0f", border: "1px solid #26262e", "border-radius": "8px", padding: "10px", height: "44px" },
      focusCss: { "border-color": "#ff1f8f" },
      fields: {
        ccnumber: { selector: "#ccnumber", placeholder: "Card number" },
        ccexp: { selector: "#ccexp", placeholder: "MM / YY" },
        cvv: { selector: "#cvv", placeholder: "CVV" },
      },
      callback: (response: { token: string }) => pendingSubmit.current?.(response.token),
      validationCallback: (_field: string, valid: boolean, message: string) => {
        if (!valid) setError(message);
      },
      fieldsAvailableCallback: () => setCollectReady(true),
    });
  }

  useEffect(() => {
    if (method === "CARD" && window.CollectJS) configureCollect();
  }, [method]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(paymentToken?: string) {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          email: form.email,
          address: { name: form.name, line1: form.line1, line2: form.line2 || undefined, city: form.city, state: form.state, postalCode: form.postalCode, country: form.country, phone: form.phone || undefined },
          speed,
          paymentMethod: method,
          paymentToken,
          discountCode: appliedCode || undefined,
          customerNote: note || undefined,
          ruoAcknowledged: ruo,
          ageConfirmed: age,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      clear();
      if (data.external) window.location.href = data.redirect;
      else router.push(data.redirect);
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ruo || !age) return setError("Please confirm the research-use and age statements.");
    if (!method) return setError("Please choose a payment method.");
    if (method === "CARD") {
      if (!window.CollectJS || !collectReady) return setError("Card form is still loading.");
      setSubmitting(true);
      pendingSubmit.current = (token) => submit(token);
      window.CollectJS.startPaymentRequest();
      return;
    }
    submit();
  }

  if (!ready) return <p className="mt-10 text-mute">Loading cart…</p>;
  if (lines.length === 0)
    return (
      <div className="mt-10">
        <p className="text-mute">Your cart is empty.</p>
        <Link href="/shop" className="btn-hot mt-6">Browse products</Link>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
      {tokenizationKey && <Script src="https://secure.nmi.com/token/Collect.js" data-tokenization-key={tokenizationKey} onReady={configureCollect} />}
      <div className="space-y-8">
        <section className="card p-6">
          <h2 className="font-display text-lg font-bold">Contact</h2>
          {!signedIn && (
            <p className="mt-1 text-sm text-mute">
              Have an account? <Link href="/account/login?next=/checkout" className="text-magenta-300">Sign in</Link> to track orders.
            </p>
          )}
          <div className="mt-4">
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" value={form.email} onChange={set("email")} autoComplete="email" />
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-display text-lg font-bold">Shipping address</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field id="name" label="Full name" value={form.name} onChange={set("name")} autoComplete="name" className="sm:col-span-2" />
            <Field id="line1" label="Address" value={form.line1} onChange={set("line1")} autoComplete="address-line1" className="sm:col-span-2" />
            <Field id="line2" label="Apt, suite (optional)" value={form.line2} onChange={set("line2")} autoComplete="address-line2" required={false} className="sm:col-span-2" />
            <Field id="city" label="City" value={form.city} onChange={set("city")} autoComplete="address-level2" />
            <div>
              <label className="label" htmlFor="state">State</label>
              <select id="state" required className="input" value={form.state} onChange={set("state")}>
                <option value="">Select</option>
                {US_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <Field id="postalCode" label="ZIP code" value={form.postalCode} onChange={set("postalCode")} autoComplete="postal-code" />
            <Field id="phone" label="Phone (optional)" value={form.phone} onChange={set("phone")} autoComplete="tel" required={false} />
          </div>
          <p className="mt-3 text-xs text-mute">We currently ship within the United States only.</p>
        </section>

        <section className="card p-6">
          <h2 className="font-display text-lg font-bold">Shipping method</h2>
          <div className="mt-4 space-y-3">
            <Radio checked={speed === "standard"} onChange={() => setSpeed("standard")} title="Standard (3-5 business days)" right={`${formatMoney(shippingInfo.flat)}, free over ${formatMoney(shippingInfo.freeOver)}`} />
            <Radio checked={speed === "express"} onChange={() => setSpeed("express")} title="Express (1-2 business days)" right={formatMoney(shippingInfo.express)} />
          </div>
        </section>

        <section className="card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Lock className="h-4 w-4 text-magenta" /> Payment</h2>
          {methods.length === 0 && <p className="mt-3 text-sm text-red-400">No payment methods are configured yet. See README → Payments.</p>}
          <div className="mt-4 space-y-3">
            {methods.map((m) => (
              <div key={m.id}>
                <Radio checked={method === m.id} onChange={() => setMethod(m.id)} title={m.label} />
                {m.id === "CARD" && method === "CARD" && (
                  <div className="mt-3 grid gap-3 rounded-lg border border-line p-4 sm:grid-cols-4">
                    <div id="ccnumber" className="sm:col-span-2" />
                    <div id="ccexp" />
                    <div id="cvv" />
                  </div>
                )}
                {m.id === "CRYPTO" && method === "CRYPTO" && <p className="mt-2 pl-8 text-xs text-mute">You will be redirected to a secure crypto invoice to complete payment.</p>}
                {(m.id === "ZELLE" || m.id === "ACH") && method === m.id && (
                  <p className="mt-2 pl-8 text-xs text-mute">Payment instructions appear after you place the order and in your confirmation email. Orders are held for 48 hours.</p>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <div>
            <label className="label" htmlFor="note">Order note (optional)</label>
            <textarea id="note" className="input" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <label className="flex gap-3 text-sm text-chrome">
            <input type="checkbox" checked={ruo} onChange={(e) => setRuo(e.target.checked)} className="mt-1 accent-magenta" />
            <span>
              I confirm these products are purchased <b>for laboratory research use only</b>, will not be used for human or animal consumption, and I agree to the{" "}
              <Link href="/legal/terms" target="_blank" className="text-magenta-300">Terms of Sale</Link> and{" "}
              <Link href="/legal/research-use" target="_blank" className="text-magenta-300">Research Use Policy</Link>.
            </span>
          </label>
          <label className="flex gap-3 text-sm text-chrome">
            <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} className="mt-1 accent-magenta" />
            <span>I confirm I am at least 18 years of age.</span>
          </label>
        </section>
      </div>

      <aside className="lg:sticky lg:top-40 lg:self-start">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Order summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {(quote?.lines ?? lines).map((l) => (
              <li key={l.variantId} className="flex justify-between gap-3">
                <span>{l.name} <span className="text-mute">({l.label}) × {l.quantity}</span></span>
                <span>{formatMoney(l.priceCents * l.quantity)}</span>
              </li>
            ))}
          </ul>
          {quote && quote.missing.length > 0 && <p className="mt-3 text-xs text-red-400">Some items are no longer available and will be removed.</p>}
          <div className="mt-4 flex gap-2">
            <input className="input py-2" placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Discount code" />
            <button type="button" onClick={() => setAppliedCode(code.trim())} className="rounded-lg border border-line px-3 text-sm hover:border-magenta">Apply</button>
          </div>
          {quote?.discountValid === false && <p className="mt-1 text-xs text-red-400">That code isn&apos;t valid for this order.</p>}
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <Row k="Subtotal" v={quote?.subtotalCents} />
            {!!quote?.discountCents && <Row k="Discount" v={-quote.discountCents} />}
            <Row k="Shipping" v={quote?.shippingCents} />
            <div className="flex justify-between border-t border-line pt-3 text-lg font-bold">
              <dt>Total</dt>
              <dd>{quote ? formatMoney(quote.totalCents) : "…"}</dd>
            </div>
          </dl>
          {error && <p className="mt-4 rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          <button className="btn-hot mt-6 w-full" disabled={submitting || !method || !ruo || !age}>
            {submitting ? "Processing…" : "Place order"}
          </button>
          <p className="mt-4 text-center text-[11px] uppercase tracking-widest text-mute">For research use only</p>
        </div>
      </aside>
    </form>
  );
}

function Field({ id, label, className = "", required = true, ...rest }: { id: string; label: string; className?: string; required?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} required={required} className="input" {...rest} />
    </div>
  );
}

function Radio({ checked, onChange, title, right }: { checked: boolean; onChange: () => void; title: string; right?: string }) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${checked ? "border-magenta bg-magenta/5" : "border-line"}`}>
      <input type="radio" checked={checked} onChange={onChange} className="accent-magenta" />
      <span className="flex-1 text-sm font-medium">{title}</span>
      {right && <span className="text-xs text-mute">{right}</span>}
    </label>
  );
}

function Row({ k, v }: { k: string; v?: number }) {
  return (
    <div className="flex justify-between">
      <dt className="text-mute">{k}</dt>
      <dd>{v === undefined ? "…" : formatMoney(v)}</dd>
    </div>
  );
}
