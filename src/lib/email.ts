import "server-only";
import { Resend } from "resend";
import type { Order, OrderItem } from "@prisma/client";
import { site, manualPay, RUO_SHORT } from "./config";
import { formatMoney } from "./money";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

async function send(to: string, subject: string, html: string) {
  if (!resend) {
    console.log(`[email:dev] to=${to} subject="${subject}"`);
    return;
  }
  try {
    await resend.emails.send({ from: site.ordersFrom, to, subject, html, replyTo: site.supportEmail });
  } catch (e) {
    console.error("Email send failed", e);
  }
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#0a0a0c;font-family:Arial,Helvetica,sans-serif;color:#e8e8ec">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#121216;border:1px solid #26262c;border-radius:12px">
  <tr><td style="padding:28px 32px;border-bottom:1px solid #26262c">
    <div style="font-size:26px;font-weight:800;letter-spacing:1px"><span style="color:#d9d9e0">SUB</span><span style="color:#ff1f8f">QYU</span></div>
    <div style="font-size:11px;letter-spacing:6px;color:#9a9aa5">RESEARCH</div>
  </td></tr>
  <tr><td style="padding:28px 32px">
    <h1 style="margin:0 0 16px;font-size:20px;color:#fff">${title}</h1>
    ${body}
  </td></tr>
  <tr><td style="padding:20px 32px;border-top:1px solid #26262c;font-size:11px;color:#8a8a95;text-align:center">
    ${RUO_SHORT}<br/>Questions? <a style="color:#ff4fa7" href="mailto:${site.supportEmail}">${site.supportEmail}</a>
  </td></tr></table></td></tr></table></body></html>`;
}

type OrderWithItems = Order & { items: OrderItem[] };

function orderTable(order: OrderWithItems) {
  const rows = order.items
    .map(
      (i) => `<tr><td style="padding:6px 0;color:#e8e8ec">${esc(i.productName)} <span style="color:#9a9aa5">(${esc(i.variantLabel)})</span> × ${i.quantity}</td>
      <td style="padding:6px 0;text-align:right">${formatMoney(i.unitCents * i.quantity)}</td></tr>`,
    )
    .join("");
  const line = (label: string, cents: number, bold = false) =>
    `<tr><td style="padding:4px 0;color:#9a9aa5;${bold ? "font-weight:bold;color:#fff" : ""}">${label}</td><td style="padding:4px 0;text-align:right;${bold ? "font-weight:bold;color:#fff" : ""}">${formatMoney(cents)}</td></tr>`;
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-top:1px solid #26262c;border-bottom:1px solid #26262c;margin:16px 0">${rows}
    ${line("Subtotal", order.subtotalCents)}${order.discountCents ? line("Discount", -order.discountCents) : ""}${line("Shipping", order.shippingCents)}${line("Total", order.totalCents, true)}</table>`;
}

function orderLink(order: Order) {
  return `${site.url}/order/${order.number}?t=${order.accessToken}`;
}

function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:#ff1f8f;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:6px;font-size:13px;letter-spacing:1px">${label}</a>`;
}

export function manualInstructionsHtml(order: Order) {
  if (order.paymentMethod === "ZELLE") {
    return `<p style="background:#1b1b21;padding:14px;border-radius:8px;font-size:14px;line-height:1.6">
      Send <b>${formatMoney(order.totalCents)}</b> via Zelle to <b>${esc(manualPay.zelleRecipient)}</b>${manualPay.zelleName ? ` (${esc(manualPay.zelleName)})` : ""}.<br/>
      Put <b>only your order number ${order.number}</b> in the memo. Orders unpaid after ${manualPay.holdHours} hours are cancelled.</p>`;
  }
  if (order.paymentMethod === "ACH") {
    return `<p style="background:#1b1b21;padding:14px;border-radius:8px;font-size:14px;line-height:1.6">
      Transfer <b>${formatMoney(order.totalCents)}</b> to:<br/>Bank: ${esc(manualPay.achBankName)}<br/>Account name: ${esc(manualPay.achAccountName)}<br/>
      Routing: ${esc(manualPay.achRouting)}<br/>Account: ${esc(manualPay.achAccount)}<br/>Reference: <b>${order.number}</b><br/>
      Orders unpaid after ${manualPay.holdHours} hours are cancelled.</p>`;
  }
  return "";
}

export async function sendOrderPlaced(order: OrderWithItems) {
  const pending = order.paymentStatus !== "PAID";
  const intro = pending
    ? `<p>Thanks for your order <b>#${order.number}</b>. It is reserved and awaiting payment.</p>${manualInstructionsHtml(order)}`
    : `<p>Thanks for your order <b>#${order.number}</b>. Payment was received and your order is being prepared.</p>`;
  await send(
    order.email,
    `Order #${order.number} ${pending ? "received, awaiting payment" : "confirmed"}`,
    layout(pending ? "Order received" : "Order confirmed", `${intro}${orderTable(order)}${button(orderLink(order), "VIEW ORDER")}`),
  );
  if (site.adminNotifyEmail) {
    await send(
      site.adminNotifyEmail,
      `New order #${order.number} (${formatMoney(order.totalCents)}, ${order.paymentMethod})`,
      layout("New order", `<p>${esc(order.email)} placed order #${order.number}.</p>${orderTable(order)}${button(`${site.url}/admin/orders/${order.id}`, "OPEN IN ADMIN")}`),
    );
  }
}

export async function sendPaymentReceived(order: OrderWithItems) {
  await send(
    order.email,
    `Payment received for order #${order.number}`,
    layout("Payment received", `<p>We received your payment for order <b>#${order.number}</b>. It is now being prepared for shipment.</p>${orderTable(order)}${button(orderLink(order), "VIEW ORDER")}`),
  );
}

export async function sendShipped(order: OrderWithItems) {
  const tracking = order.trackingNumber
    ? `<p>Carrier: <b>${esc(order.carrier ?? "")}</b><br/>Tracking: <b>${esc(order.trackingNumber)}</b></p>`
    : "";
  await send(
    order.email,
    `Order #${order.number} has shipped`,
    layout("Your order has shipped", `<p>Order <b>#${order.number}</b> is on its way.</p>${tracking}${button(orderLink(order), "TRACK ORDER")}`),
  );
}

export async function sendOrderCancelled(order: OrderWithItems, reason: string) {
  await send(
    order.email,
    `Order #${order.number} cancelled`,
    layout("Order cancelled", `<p>Order <b>#${order.number}</b> was cancelled: ${esc(reason)}</p><p>If this is a mistake, reply to this email.</p>`),
  );
}

export async function sendPasswordReset(email: string, token: string) {
  const link = `${site.url}/account/reset?token=${token}`;
  await send(email, "Reset your SUBQYU password", layout("Reset your password", `<p>Use the button below to set a new password. The link expires in 1 hour.</p>${button(link, "RESET PASSWORD")}<p style="font-size:12px;color:#8a8a95">If you didn't request this, ignore this email.</p>`));
}

export async function sendWelcome(email: string) {
  await send(email, "Welcome to SUBQYU Research", layout("Welcome", `<p>Your account is ready. You can track orders and download batch COAs from your account.</p>${button(`${site.url}/account`, "MY ACCOUNT")}`));
}
