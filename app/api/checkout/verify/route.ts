import { NextResponse } from "next/server";
import { verifySchema } from "@/lib/checkout-schema";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { adminClient } from "@/lib/supabase/server";
import { rateLimit, readJson } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await rateLimit("verify", 30, 600))) return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  const parsed = verifySchema.safeParse(await readJson(req, 4096));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment details" }, { status: 400 });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
  }
  const db = adminClient();
  if (!db) return NextResponse.json({ error: "Server not configured" }, { status: 503 });

  const { data, error } = await db.rpc("mark_order_paid", {
    p_razorpay_order_id: razorpay_order_id,
    p_payment_id: razorpay_payment_id,
  });
  const order = Array.isArray(data) ? data[0] : data;
  if (error || !order?.order_number) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json({ orderNumber: order.order_number, status: order.status });
}
