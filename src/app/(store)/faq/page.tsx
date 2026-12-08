import { RUO_LONG, manualPay, shipping, site } from "@/lib/config";
import { formatMoney } from "@/lib/money";

export const metadata = { title: "FAQ & resources" };

const faqs: [string, string][] = [
  ["Who can purchase from SUBQYU Research?", "Our products are sold only to adults 18 years or older purchasing for legitimate laboratory research. By ordering you confirm you are a qualified purchaser and that products will not be used in humans or animals."],
  ["Are your products intended for human use?", RUO_LONG],
  ["Can you give dosing or usage advice?", "No. Our products are research chemicals and we do not provide dosing, administration or medical guidance of any kind. Requests of this kind will not be answered and may result in order cancellation."],
  ["How do I find the COA for my vial?", "Every vial label carries a lot number. Enter it on our COA lookup page to view that lot's Certificate of Analysis."],
  ["What payment methods do you accept?", "Depending on availability: credit/debit card, cryptocurrency, Zelle and bank transfer. Manual payments (Zelle/ACH) must be received within " + manualPay.holdHours + " hours or the order is cancelled."],
  ["How much is shipping?", `Standard shipping is ${formatMoney(shipping.flatRateCents)} and free on orders over ${formatMoney(shipping.freeOverCents)}. Express is ${formatMoney(shipping.expressCents)}. Orders paid by 1 PM ET on business days usually ship the same day.`],
  ["Do you ship internationally?", "Not at this time. We currently ship to addresses within the United States only."],
  ["How should products be stored?", "Lyophilized products should be kept sealed, dry, protected from light and refrigerated or frozen per the storage line on each product page."],
  ["Can I return an order?", "Because of the nature of research materials, opened products cannot be returned. See our Returns & Refunds policy for damaged or incorrect items."],
  ["How do I contact you?", `Email ${site.supportEmail} or use our contact form. We reply within one business day.`],
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <div className="eyebrow">Resources</div>
      <h1 className="mt-3 font-display text-4xl font-bold">Frequently asked questions</h1>
      <div className="mt-10 space-y-3">
        {faqs.map(([q, a]) => (
          <details key={q} className="card group p-5">
            <summary className="cursor-pointer list-none font-semibold marker:hidden group-open:text-magenta-300">{q}</summary>
            <p className="mt-3 text-sm leading-relaxed text-mute">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
