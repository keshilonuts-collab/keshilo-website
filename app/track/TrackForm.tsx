"use client";
import { useActionState } from "react";
import { trackOrder, type TrackState } from "./actions";
import { OrderTimeline } from "@/components/OrderTimeline";
import { rupees } from "@/lib/format";

export function TrackForm() {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, { error: "" });
  return (
    <>
      <form action={action} className="card mt-6 grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div><label htmlFor="t-no" className="label">Order number</label><input id="t-no" name="orderNumber" required maxLength={20} className="field uppercase" placeholder="KN1001" autoComplete="off" /></div>
        <div><label htmlFor="t-ph" className="label">Mobile number</label><input id="t-ph" name="phone" required maxLength={14} inputMode="tel" className="field" placeholder="98xxxxxxxx" /></div>
        <button disabled={pending} className="btn-primary">{pending ? "Checking…" : "Track"}</button>
      </form>
      {state.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-[14px] text-red-800" role="alert">{state.error}</p>}
      {state.order && (
        <div className="card mt-6 space-y-5 p-5" role="status">
          <div className="flex flex-wrap justify-between gap-2"><p className="font-display text-lg font-bold text-forest">Order #{state.order.number}</p><p className="text-[14px] text-muted">{state.order.date} · {rupees(state.order.total)}</p></div>
          <OrderTimeline status={state.order.status} />
          <ul className="text-[14px] text-muted">{state.order.items.map((i, k) => <li key={k}>{i}</li>)}</ul>
          {(state.order.courier || state.order.trackingNumber) && (
            <p className="rounded-xl bg-forest-soft p-3 text-[14px] text-forest">
              <b>{state.order.courier || "Courier"}</b>{state.order.trackingNumber && <> · Tracking no. <span className="font-mono">{state.order.trackingNumber}</span></>}
              {state.order.trackingUrl && <> · <a href={state.order.trackingUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Open tracking</a></>}
            </p>
          )}
        </div>
      )}
    </>
  );
}
