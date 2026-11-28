import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { adminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Event = {
  event: string;
  payload?: {
    payment?: { entity?: { id: string; order_id: string } };
    order?: { entity?: { id: string } };
  };
};

// Set this URL in Razorpay Dashboard -> Webhooks: https://<your-domain>/api/razorpay/webhook
// Events: payment.captured, payment.failed, order.paid
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? "0") > 1_000_000) return NextResponse.json({ error: "too large" }, { status: 413 });
  const raw = await req.text();
  if (raw.length > 1_000_000) return NextResponse.json({ error: "too large" }, { status: 413 });
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, signature)) return NextResponse.json({ error: "bad signature" }, { status: 400 });

  const db = adminClient();
  if (!db) return NextResponse.json({ error: "not configured" }, { status: 503 });

  let evt: Event;
  try { evt = JSON.parse(raw) as Event; } catch { return NextResponse.json({ error: "bad json" }, { status: 400 }); }

  // Each event is handled once, even if Razorpay retries it.
  const eventId = req.headers.get("x-razorpay-event-id") ?? `${evt.event}:${evt.payload?.payment?.entity?.id ?? evt.payload?.order?.entity?.id}`;
  const { error: dupe } = await db.from("webhook_events").insert({ id: eventId, type: evt.event });
  if (dupe?.code === "23505") return NextResponse.json({ ok: true, duplicate: true });
  if (dupe) return NextResponse.json({ error: "db" }, { status: 500 }); // Razorpay will retry

  const pay = evt.payload?.payment?.entity;
  if ((evt.event === "payment.captured" || evt.event === "order.paid") && pay?.order_id) {
    await db.rpc("mark_order_paid", { p_razorpay_order_id: pay.order_id, p_payment_id: pay.id });
  } else if (evt.event === "payment.failed" && pay?.order_id) {
    await db.from("orders").update({ status: "failed" }).eq("razorpay_order_id", pay.order_id).eq("status", "pending");
  }
  return NextResponse.json({ ok: true });
}
