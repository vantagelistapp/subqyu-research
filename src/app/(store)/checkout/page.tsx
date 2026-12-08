import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { enabledPaymentMethods, methodLabels } from "@/lib/payments";
import { shipping } from "@/lib/config";
import { CheckoutForm } from "./CheckoutForm";

export const metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const address = user ? await db.address.findFirst({ where: { userId: user.id }, orderBy: { isDefault: "desc" } }) : null;
  const methods = enabledPaymentMethods().map((m) => ({ id: m, label: methodLabels[m] }));
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Checkout</h1>
      <CheckoutForm
        methods={methods}
        tokenizationKey={process.env.NEXT_PUBLIC_NMI_TOKENIZATION_KEY ?? ""}
        shippingInfo={{ flat: shipping.flatRateCents, freeOver: shipping.freeOverCents, express: shipping.expressCents }}
        defaults={{
          email: user?.email ?? "",
          name: address?.name ?? user?.name ?? "",
          line1: address?.line1 ?? "",
          line2: address?.line2 ?? "",
          city: address?.city ?? "",
          state: address?.state ?? "",
          postalCode: address?.postalCode ?? "",
          country: address?.country ?? "US",
          phone: address?.phone ?? "",
        }}
        signedIn={!!user}
      />
    </div>
  );
}
