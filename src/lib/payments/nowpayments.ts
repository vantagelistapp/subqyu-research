import "server-only";
import crypto from "node:crypto";
import { site } from "../config";

// NOWPayments hosted crypto invoices. https://nowpayments.io
const API = process.env.NOWPAYMENTS_API_URL ?? "https://api.nowpayments.io/v1";

export async function createCryptoInvoice(opts: { orderNumber: string; accessToken: string; amountCents: number }) {
  const key = process.env.NOWPAYMENTS_API_KEY;
  if (!key) throw new Error("Crypto payments are not configured.");
  const orderUrl = `${site.url}/order/${opts.orderNumber}?t=${opts.accessToken}`;
  const res = await fetch(`${API}/invoice`, {
    method: "POST",
    headers: { "x-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      price_amount: (opts.amountCents / 100).toFixed(2),
      price_currency: "usd",
      order_id: opts.orderNumber,
      order_description: `SUBQYU order ${opts.orderNumber}`,
      ipn_callback_url: `${site.url}/api/webhooks/nowpayments`,
      success_url: orderUrl,
      cancel_url: orderUrl,
    }),
  });
  if (!res.ok) throw new Error(`NOWPayments error ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { id: string; invoice_url: string };
  return { invoiceId: String(data.id), url: data.invoice_url };
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, k) => {
        acc[k] = sortKeys((value as Record<string, unknown>)[k]);
        return acc;
      }, {});
  }
  return value;
}

// IPN signature: HMAC-SHA512 of the key-sorted JSON body, using the IPN secret.
export function verifyIpn(rawBody: string, signature: string | null) {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!secret || !signature) return false;
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return false;
  }
  const expected = crypto.createHmac("sha512", secret).update(JSON.stringify(sortKeys(parsed))).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
