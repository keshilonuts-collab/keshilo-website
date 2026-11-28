import { STATUS_LABEL, TIMELINE, timelineIndex, type OrderStatus } from "@/lib/order-status";

export function OrderTimeline({ status }: { status: OrderStatus }) {
  const at = timelineIndex(status);
  if (at < 0) return <p className="rounded-xl bg-gray-100 px-4 py-3 text-[14px] font-semibold text-gray-700">{STATUS_LABEL[status]}</p>;
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Order progress">
      {TIMELINE.map((s, i) => (
        <li key={s} className="flex flex-col items-center text-center">
          <span className={`grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold ${i <= at ? "bg-forest text-cream" : "border border-line bg-white text-muted"}`} aria-current={i === at ? "step" : undefined}>{i + 1}</span>
          <span className={`mt-1.5 text-[11px] leading-tight sm:text-[12px] ${i <= at ? "font-semibold text-forest" : "text-muted"}`}>{STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}
