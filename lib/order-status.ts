export const ORDER_STATUSES = ["placed", "pending", "confirmed", "paid", "packed", "shipped", "delivered", "cancelled", "failed", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Order received", pending: "Awaiting payment", confirmed: "Confirmed", paid: "Paid", packed: "Packed",
  shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", failed: "Payment failed", refunded: "Refunded",
};

export const STATUS_TONE: Record<OrderStatus, string> = {
  placed: "bg-amber-100 text-amber-900", pending: "bg-amber-100 text-amber-900", confirmed: "bg-sky-100 text-sky-900",
  paid: "bg-emerald-100 text-emerald-900", packed: "bg-indigo-100 text-indigo-900", shipped: "bg-violet-100 text-violet-900",
  delivered: "bg-forest-soft text-forest", cancelled: "bg-gray-200 text-gray-700", failed: "bg-red-100 text-red-800", refunded: "bg-gray-200 text-gray-700",
};

/** Steps shown on the tracking timeline. */
export const TIMELINE: OrderStatus[] = ["placed", "confirmed", "packed", "shipped", "delivered"];
export function timelineIndex(s: OrderStatus): number {
  if (s === "pending") return 0;
  if (s === "paid") return 1;
  return TIMELINE.indexOf(s);
}
