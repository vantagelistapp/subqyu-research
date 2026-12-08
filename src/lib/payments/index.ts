import { manualPay } from "../config";

// Which payment methods are switched on depends only on which env vars are set,
// so you can add/replace processors without touching checkout code.
export function enabledPaymentMethods() {
  const methods: Array<"CARD" | "CRYPTO" | "ZELLE" | "ACH"> = [];
  if (process.env.NMI_SECURITY_KEY && process.env.NEXT_PUBLIC_NMI_TOKENIZATION_KEY) methods.push("CARD");
  if (process.env.NOWPAYMENTS_API_KEY) methods.push("CRYPTO");
  if (manualPay.zelleRecipient) methods.push("ZELLE");
  if (manualPay.achAccount && manualPay.achRouting) methods.push("ACH");
  return methods;
}

export const methodLabels: Record<string, string> = {
  CARD: "Credit / debit card",
  CRYPTO: "Cryptocurrency (BTC, ETH, USDC, USDT and more)",
  ZELLE: "Zelle",
  ACH: "Bank transfer (ACH / wire)",
};
