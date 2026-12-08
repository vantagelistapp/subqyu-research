"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseMoneyToCents } from "@/lib/money";
import { uploadFile } from "@/lib/upload";
import { cancelOrder, markOrderPaid } from "@/lib/orders";
import { sendShipped } from "@/lib/email";
import { nmiRefund } from "@/lib/payments/nmi";

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// ---------- Products ----------
export async function saveProduct(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const name = str(form, "name");
  const categoryId = str(form, "categoryId");
  if (!name || !categoryId) throw new Error("Name and category are required.");
  const imageUrl = await uploadFile(form.get("image") as File | null, "products");
  const data = {
    name,
    slug: str(form, "slug") ? slugify(str(form, "slug")!) : slugify(name),
    subtitle: str(form, "subtitle"),
    description: str(form, "description") ?? "",
    categoryId,
    casNumber: str(form, "casNumber"),
    molecularFormula: str(form, "molecularFormula"),
    molecularWeight: str(form, "molecularWeight"),
    sequence: str(form, "sequence"),
    form: str(form, "form"),
    storage: str(form, "storage"),
    purity: str(form, "purity"),
    featured: form.get("featured") === "on",
    active: form.get("active") === "on",
    ...(imageUrl ? { imageUrl } : {}),
    ...(form.get("removeImage") === "on" ? { imageUrl: null } : {}),
  };
  const product = id ? await db.product.update({ where: { id }, data }) : await db.product.create({ data });
  revalidatePath("/", "layout");
  redirect(`/admin/products/${product.id}?saved=1`);
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const id = str(form, "id")!;
  const used = await db.orderItem.count({ where: { variant: { productId: id } } });
  if (used > 0) {
    // Keep order history intact: archive instead of deleting.
    await db.product.update({ where: { id }, data: { active: false } });
  } else {
    await db.product.delete({ where: { id } });
  }
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function saveVariant(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const productId = str(form, "productId")!;
  const data = {
    label: str(form, "label") ?? "Default",
    sku: str(form, "sku") ?? `SKU-${Date.now()}`,
    priceCents: parseMoneyToCents(str(form, "price") ?? "0"),
    stock: Math.max(0, parseInt(str(form, "stock") ?? "0", 10) || 0),
    sortOrder: parseInt(str(form, "sortOrder") ?? "0", 10) || 0,
    active: form.get("active") === "on",
  };
  if (id) await db.variant.update({ where: { id }, data });
  else await db.variant.create({ data: { ...data, productId } });
  revalidatePath("/", "layout");
}

export async function deleteVariant(form: FormData) {
  await requireAdmin();
  const id = str(form, "id")!;
  const used = await db.orderItem.count({ where: { variantId: id } });
  if (used > 0) await db.variant.update({ where: { id }, data: { active: false } });
  else await db.variant.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function saveBatch(form: FormData) {
  await requireAdmin();
  const productId = str(form, "productId")!;
  const coaUrl = await uploadFile(form.get("coa") as File | null, "coa");
  const isCurrent = form.get("isCurrent") === "on";
  if (isCurrent) await db.batch.updateMany({ where: { productId }, data: { isCurrent: false } });
  await db.batch.create({
    data: {
      productId,
      lotNumber: str(form, "lotNumber")!,
      testedAt: new Date(str(form, "testedAt") ?? Date.now()),
      purity: str(form, "purity") ?? "",
      lab: str(form, "lab") ?? "",
      method: str(form, "method"),
      coaUrl: coaUrl ?? str(form, "coaUrl"),
      isCurrent,
    },
  });
  revalidatePath("/", "layout");
}

export async function setBatchCurrent(form: FormData) {
  await requireAdmin();
  const id = str(form, "id")!;
  const b = await db.batch.findUniqueOrThrow({ where: { id } });
  await db.batch.updateMany({ where: { productId: b.productId }, data: { isCurrent: false } });
  await db.batch.update({ where: { id }, data: { isCurrent: true } });
  revalidatePath("/", "layout");
}

export async function deleteBatch(form: FormData) {
  await requireAdmin();
  await db.batch.delete({ where: { id: str(form, "id")! } });
  revalidatePath("/", "layout");
}

// ---------- Categories ----------
export async function saveCategory(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const name = str(form, "name")!;
  const data = {
    name,
    slug: slugify(str(form, "slug") ?? name),
    tagline: str(form, "tagline"),
    description: str(form, "description"),
    sortOrder: parseInt(str(form, "sortOrder") ?? "0", 10) || 0,
  };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data });
  revalidatePath("/", "layout");
}

export async function deleteCategory(form: FormData) {
  await requireAdmin();
  const id = str(form, "id")!;
  if ((await db.product.count({ where: { categoryId: id } })) > 0) return;
  await db.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
}

// ---------- Orders ----------
export async function adminMarkPaid(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id")!;
  await markOrderPaid(id, str(form, "ref"), `Marked paid by ${admin.email}${str(form, "ref") ? ` (ref ${str(form, "ref")})` : ""}`);
  revalidatePath(`/admin/orders/${id}`);
}

export async function adminSetStatus(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id")!;
  const status = str(form, "status") as OrderStatus;
  await db.order.update({ where: { id }, data: { status, events: { create: { message: `Status set to ${status} by ${admin.email}` } } } });
  revalidatePath(`/admin/orders/${id}`);
}

export async function adminShip(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id")!;
  const order = await db.order.update({
    where: { id },
    data: {
      status: "SHIPPED",
      shippedAt: new Date(),
      carrier: str(form, "carrier"),
      trackingNumber: str(form, "trackingNumber"),
      events: { create: { message: `Shipped via ${str(form, "carrier") ?? "?"} ${str(form, "trackingNumber") ?? ""} by ${admin.email}` } },
    },
    include: { items: true },
  });
  if (form.get("notify") === "on") await sendShipped(order);
  revalidatePath(`/admin/orders/${id}`);
}

export async function adminCancel(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id")!;
  await cancelOrder(id, `${str(form, "reason") ?? "Cancelled by store"} (${admin.email})`, form.get("notify") === "on");
  revalidatePath(`/admin/orders/${id}`);
}

export async function adminRefund(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id")!;
  const order = await db.order.findUniqueOrThrow({ where: { id } });
  let note = `Refund recorded by ${admin.email}`;
  if (order.paymentMethod === "CARD" && order.paymentRef) {
    const r = await nmiRefund(order.paymentRef);
    if (!r.ok) {
      await db.orderEvent.create({ data: { orderId: id, message: `Card refund FAILED: ${r.message}` } });
      revalidatePath(`/admin/orders/${id}`);
      return;
    }
    note = `Card refunded (txn ${r.transactionId}) by ${admin.email}`;
  }
  await db.order.update({ where: { id }, data: { status: "REFUNDED", paymentStatus: "REFUNDED", events: { create: { message: note } } } });
  revalidatePath(`/admin/orders/${id}`);
}

export async function adminNote(form: FormData) {
  await requireAdmin();
  const id = str(form, "id")!;
  await db.order.update({ where: { id }, data: { adminNote: str(form, "adminNote") } });
  revalidatePath(`/admin/orders/${id}`);
}

// ---------- Discounts ----------
export async function saveDiscount(form: FormData) {
  await requireAdmin();
  const pct = parseInt(str(form, "percentOff") ?? "", 10);
  const amt = str(form, "amountOff");
  await db.discountCode.create({
    data: {
      code: str(form, "code")!.toUpperCase(),
      percentOff: Number.isFinite(pct) ? Math.min(100, Math.max(1, pct)) : null,
      amountOffCents: amt ? parseMoneyToCents(amt) : null,
      minSubtotalCents: parseMoneyToCents(str(form, "minSubtotal") ?? "0"),
      maxUses: str(form, "maxUses") ? parseInt(str(form, "maxUses")!, 10) : null,
      expiresAt: str(form, "expiresAt") ? new Date(str(form, "expiresAt")!) : null,
    },
  });
  revalidatePath("/admin/discounts");
}

export async function toggleDiscount(form: FormData) {
  await requireAdmin();
  const d = await db.discountCode.findUniqueOrThrow({ where: { id: str(form, "id")! } });
  await db.discountCode.update({ where: { id: d.id }, data: { active: !d.active } });
  revalidatePath("/admin/discounts");
}

// ---------- Messages ----------
export async function toggleMessage(form: FormData) {
  await requireAdmin();
  const m = await db.contactMessage.findUniqueOrThrow({ where: { id: str(form, "id")! } });
  await db.contactMessage.update({ where: { id: m.id }, data: { handled: !m.handled } });
  revalidatePath("/admin/messages");
}

// ---------- Users ----------
export async function setRole(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id")!;
  if (id === admin.id) return;
  await db.user.update({ where: { id }, data: { role: str(form, "role") === "ADMIN" ? "ADMIN" : "CUSTOMER" } });
  revalidatePath("/admin/customers");
}
