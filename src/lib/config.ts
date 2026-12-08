// Central store configuration. Everything here can be overridden with env vars.
export const site = {
  name: "SUBQYU",
  fullName: "SUBQYU Research",
  domain: "subqyu.com",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : "https://subqyu.com"),
  supportEmail: process.env.SUPPORT_EMAIL ?? "support@subqyu.com",
  ordersFrom: process.env.EMAIL_FROM ?? "SUBQYU Research <orders@subqyu.com>",
  adminNotifyEmail: process.env.ADMIN_NOTIFY_EMAIL ?? "",
  minAge: 18,
};

export const shipping = {
  flatRateCents: Number(process.env.SHIPPING_FLAT_CENTS ?? 995),
  freeOverCents: Number(process.env.SHIPPING_FREE_OVER_CENTS ?? 20000),
  expressCents: Number(process.env.SHIPPING_EXPRESS_CENTS ?? 2995),
};

// Manual payment instructions shown at checkout and in emails.
export const manualPay = {
  zelleRecipient: process.env.ZELLE_RECIPIENT ?? "",
  zelleName: process.env.ZELLE_NAME ?? "",
  achBankName: process.env.ACH_BANK_NAME ?? "",
  achAccountName: process.env.ACH_ACCOUNT_NAME ?? "",
  achRouting: process.env.ACH_ROUTING ?? "",
  achAccount: process.env.ACH_ACCOUNT ?? "",
  holdHours: Number(process.env.MANUAL_PAY_HOLD_HOURS ?? 48),
};

export const RUO_SHORT = "For research use only. Not for human consumption.";
export const RUO_LONG =
  "All products sold by SUBQYU Research are intended strictly for in-vitro laboratory research and analytical use by qualified professionals. They are not drugs, foods, dietary supplements, or cosmetics, and are not intended to diagnose, treat, cure, or prevent any disease. Not for human or veterinary use. Statements on this site have not been evaluated by the FDA.";
