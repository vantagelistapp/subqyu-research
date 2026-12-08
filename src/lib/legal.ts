import { RUO_LONG, manualPay, shipping, site } from "./config";
import { formatMoney } from "./money";

// TEMPLATE LEGAL COPY. Have a lawyer review before launch and fill in the
// [bracketed] placeholders with your business details.
const UPDATED = "December 8, 2026";
const ENTITY = process.env.LEGAL_ENTITY_NAME ?? "[Legal entity name, LLC]";
const STATE = process.env.LEGAL_STATE ?? "[State]";

export const legalPages: Record<string, { title: string; body: string }> = {
  "research-use": {
    title: "Research Use Policy",
    body: `
<p><b>Last updated:</b> ${UPDATED}</p>
<p>${RUO_LONG}</p>
<h2>Who may purchase</h2>
<ul>
<li>Purchasers must be at least ${site.minAge} years old.</li>
<li>Products are sold only for lawful in-vitro research and analytical purposes, by or on behalf of persons qualified to handle research chemicals.</li>
<li>By placing an order you represent that you meet these requirements and will comply with all laws that apply to you.</li>
</ul>
<h2>Prohibited uses</h2>
<ul>
<li>Human or veterinary consumption, injection, ingestion, inhalation or topical application.</li>
<li>Use as a drug, food, dietary supplement, cosmetic or household product.</li>
<li>Resale for any of the above purposes or relabeling for human use.</li>
</ul>
<h2>No medical claims or advice</h2>
<p>Nothing on this website is medical advice. We do not provide dosing, administration or treatment information, and product descriptions refer only to research contexts. Statements have not been evaluated by the U.S. Food and Drug Administration.</p>
<h2>Our right to refuse</h2>
<p>We may cancel and refund any order, and close any account, where we reasonably believe products are intended for a prohibited use, including where a customer requests dosing or human-use guidance.</p>`,
  },
  terms: {
    title: "Terms of Sale",
    body: `
<p><b>Last updated:</b> ${UPDATED}</p>
<p>These Terms govern purchases from ${site.domain}, operated by ${ENTITY} ("${site.fullName}", "we"). By placing an order you agree to these Terms and to our <a href="/legal/research-use">Research Use Policy</a>.</p>
<h2>1. Eligibility</h2>
<p>You must be at least ${site.minAge} years old and purchasing for legitimate laboratory research. You are responsible for knowing and complying with the laws that apply to your purchase, possession and use of our products.</p>
<h2>2. Research use only</h2>
<p>${RUO_LONG} You agree not to use, or allow anyone to use, any product for a prohibited purpose, and to indemnify us against claims arising from misuse.</p>
<h2>3. Orders and pricing</h2>
<p>All prices are in U.S. dollars. We may refuse or cancel any order, including for suspected misuse, pricing errors or stock problems. Orders paid by Zelle or bank transfer are held for ${manualPay.holdHours} hours and cancelled if payment is not received.</p>
<h2>4. Payment</h2>
<p>Card payments are processed by our payment gateway; we do not store card numbers. Cryptocurrency payments are processed by a third-party provider and are final once confirmed.</p>
<h2>5. Shipping and risk of loss</h2>
<p>See our <a href="/legal/shipping">Shipping Policy</a>. Title and risk of loss pass to you when we deliver the package to the carrier.</p>
<h2>6. Returns</h2>
<p>See our <a href="/legal/refunds">Returns &amp; Refunds Policy</a>.</p>
<h2>7. Disclaimer of warranties</h2>
<p>Products are supplied for research only and are provided "as is", except that we warrant each product will conform to the specifications on its Certificate of Analysis at the time of shipment. All other warranties, express or implied, including merchantability and fitness for a particular purpose, are disclaimed to the fullest extent permitted by law.</p>
<h2>8. Limitation of liability</h2>
<p>To the fullest extent permitted by law, our total liability for any claim relating to a product is limited to the amount you paid for that product. We are not liable for indirect, incidental or consequential damages.</p>
<h2>9. Governing law</h2>
<p>These Terms are governed by the laws of the State of ${STATE}, without regard to conflict-of-law rules.</p>
<h2>10. Contact</h2>
<p>${site.supportEmail}</p>`,
  },
  privacy: {
    title: "Privacy Policy",
    body: `
<p><b>Last updated:</b> ${UPDATED}</p>
<p>This policy explains how ${ENTITY} collects and uses personal information on ${site.domain}.</p>
<h2>Information we collect</h2>
<ul>
<li><b>Order and account data:</b> name, email, shipping address, phone (optional), order history.</li>
<li><b>Payment data:</b> processed directly by our payment providers. We receive only a transaction reference and never store full card numbers.</li>
<li><b>Usage data:</b> basic server logs and cookies needed to run the site (cart, sign-in, age confirmation).</li>
</ul>
<h2>How we use it</h2>
<ul>
<li>To process, ship and support your orders.</li>
<li>To send transactional emails (order confirmations, shipping updates, password resets).</li>
<li>To send newsletters if you subscribe. You can unsubscribe at any time.</li>
<li>To prevent fraud and enforce our Research Use Policy.</li>
</ul>
<h2>Sharing</h2>
<p>We share information only with service providers who help us operate the store (payment processors, shipping carriers, email delivery, hosting), or where required by law. We do not sell personal information.</p>
<h2>Retention</h2>
<p>We keep order records as long as required for tax, accounting and legal purposes.</p>
<h2>Your rights</h2>
<p>You may request access to, correction of, or deletion of your personal information by emailing ${site.supportEmail}. Residents of certain states may have additional rights under local law.</p>
<h2>Contact</h2>
<p>${site.supportEmail}</p>`,
  },
  shipping: {
    title: "Shipping Policy",
    body: `
<p><b>Last updated:</b> ${UPDATED}</p>
<ul>
<li><b>Where we ship:</b> United States addresses only.</li>
<li><b>Processing:</b> orders with confirmed payment by 1 PM ET on business days usually ship the same day; otherwise the next business day.</li>
<li><b>Standard (3-5 business days):</b> ${formatMoney(shipping.flatRateCents)}, free on orders over ${formatMoney(shipping.freeOverCents)}.</li>
<li><b>Express (1-2 business days):</b> ${formatMoney(shipping.expressCents)}.</li>
<li><b>Packaging:</b> discreet, unbranded outer packaging. Temperature-sensitive items are packed appropriately.</li>
<li><b>Tracking:</b> emailed when your order ships and shown on your order page.</li>
</ul>
<h2>Lost or damaged packages</h2>
<p>Contact us within 7 days of the delivery date (or expected delivery date) with your order number and photos of any damage. We will work with the carrier and replace or refund as appropriate.</p>
<h2>Incorrect addresses</h2>
<p>Please double-check your address. Packages returned because of an incorrect address can be reshipped at the customer's cost.</p>`,
  },
  refunds: {
    title: "Returns & Refunds",
    body: `
<p><b>Last updated:</b> ${UPDATED}</p>
<p>Because research materials can be compromised once they leave our controlled storage, we cannot accept returns of opened or used products.</p>
<h2>Eligible for replacement or refund</h2>
<ul>
<li>Items damaged in transit (report within 7 days with photos).</li>
<li>Incorrect items shipped.</li>
<li>Items that do not match the specifications on the lot's Certificate of Analysis.</li>
</ul>
<h2>Cancellations</h2>
<p>You can cancel an order free of charge before it ships by emailing ${site.supportEmail}.</p>
<h2>How refunds are issued</h2>
<p>Refunds go back to the original payment method. Cryptocurrency refunds are issued in USDC or the original coin at the USD value of the order, to a wallet address you provide.</p>`,
  },
};
