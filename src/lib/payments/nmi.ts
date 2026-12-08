import "server-only";

// NMI gateway (used by most high-risk merchant providers such as PaymentCloud,
// Durango, Easy Pay Direct, Soar). Cards are tokenized in the browser with
// Collect.js, so raw card numbers never touch this server.
const ENDPOINT = process.env.NMI_API_URL ?? "https://secure.nmi.com/api/transact.php";

export type NmiResult = { ok: boolean; transactionId?: string; message: string };

export async function nmiSale(opts: {
  paymentToken: string;
  amountCents: number;
  orderNumber: string;
  email: string;
  billing: { firstName: string; lastName: string; address1: string; city: string; state: string; zip: string; country: string };
  ip?: string;
}): Promise<NmiResult> {
  const key = process.env.NMI_SECURITY_KEY;
  if (!key) return { ok: false, message: "Card payments are not configured." };
  const body = new URLSearchParams({
    security_key: key,
    type: "sale",
    amount: (opts.amountCents / 100).toFixed(2),
    payment_token: opts.paymentToken,
    orderid: opts.orderNumber,
    order_description: `SUBQYU order ${opts.orderNumber}`,
    email: opts.email,
    first_name: opts.billing.firstName,
    last_name: opts.billing.lastName,
    address1: opts.billing.address1,
    city: opts.billing.city,
    state: opts.billing.state,
    zip: opts.billing.zip,
    country: opts.billing.country,
    ...(opts.ip ? { ipaddress: opts.ip } : {}),
  });
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const parsed = new URLSearchParams(await res.text());
    const ok = parsed.get("response") === "1";
    return {
      ok,
      transactionId: parsed.get("transactionid") ?? undefined,
      message: ok ? "Approved" : parsed.get("responsetext") || "Card was declined.",
    };
  } catch (e) {
    console.error("NMI error", e);
    return { ok: false, message: "Payment gateway unavailable. Please try again." };
  }
}

export async function nmiRefund(transactionId: string, amountCents?: number): Promise<NmiResult> {
  const key = process.env.NMI_SECURITY_KEY;
  if (!key) return { ok: false, message: "Card payments are not configured." };
  const body = new URLSearchParams({ security_key: key, type: "refund", transactionid: transactionId });
  if (amountCents) body.set("amount", (amountCents / 100).toFixed(2));
  const res = await fetch(ENDPOINT, { method: "POST", body });
  const parsed = new URLSearchParams(await res.text());
  return { ok: parsed.get("response") === "1", transactionId: parsed.get("transactionid") ?? undefined, message: parsed.get("responsetext") ?? "" };
}
