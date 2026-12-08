import type { OrderStatus } from "@prisma/client";

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <div className="flex gap-3">{children}</div>
    </div>
  );
}

const tones: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-yellow-500/15 text-yellow-300",
  PAID: "bg-green-500/15 text-green-300",
  PROCESSING: "bg-blue-500/15 text-blue-300",
  SHIPPED: "bg-magenta/15 text-magenta-300",
  DELIVERED: "bg-green-500/15 text-green-300",
  CANCELLED: "bg-red-500/15 text-red-300",
  REFUNDED: "bg-white/10 text-mute",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${tones[status]}`}>{status.replace("_", " ")}</span>;
}

export const th = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-mute";
export const td = "px-4 py-3";
