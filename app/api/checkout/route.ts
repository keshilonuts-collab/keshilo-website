import { after, NextResponse } from "next/server";
import { notifyOwnerNewOrder } from "@/lib/notify";
import { checkoutSchema } from "@/lib/checkout-schema";
import { STORE, whatsappUrl } from "@/lib/config";
import { buildLines, OrderError, tempReference, totals, whatsappMessage, type OrderLine } from "@/lib/orders";
import { razorpay } from "@/lib/razorpay";
import { rateLimit, readJson } from "@/lib/security";
import { getSettings, onlinePaymentsLive } from "@/lib/settings";
import { adminClient, currentUser } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status = 400, extra: Record<string, unknown> = {}) => NextResponse.json({ error, ...extra }, { status });

/**
 * One checkout endpoint. The server decides how the order is completed:
 *  - "whatsapp" (default): order saved (when the database is connected) and a
 *    pre-filled WhatsApp message is returned for the customer to send.
 *  - "razorpay": only when the owner switched it on in Admin -> Settings and the keys exist.
 * Prices, stock, discounts and shipping are always recomputed here.
 */
export async function POST(req: Request) {
  if (!(await rateLimit("checkout", 12, 600))) return fail("Too many attempts. Please wait a few minutes.", 429);

  const parsed = checkoutSchema.safeParse(await readJson(req));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return fail(first?.message ?? "Invalid details", 400, { field: first?.path.join(".") });
  }
  const { items, customer, idempotencyKey, note, giftMessage } = parsed.data;
  const couponCode = parsed.data.coupon.toUpperCase();

  const settings = await getSettings();
  const online = await onlinePaymentsLive();
  const db = adminClient();

  // Same attempt sent twice (double tap / retry): return what was already created.
  if (db) {
    const { data: existing } = await db
      .from("orders")
      .select("order_number,razorpay_order_id,total_paise,subtotal_paise,discount_paise,shipping_paise,coupon_code,customer_name,phone,address,customer_note,status,payment_method,order_items(sku,product_slug,name,label,price_paise,qty)")
      .eq("idempotency_key", idempotencyKey)
      .maybeSingle();
    if (existing) {
      if (existing.payment_method === "razorpay" && existing.razorpay_order_id && ["pending", "failed"].includes(existing.status)) {
        return NextResponse.json({ mode: "razorpay", keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, razorpayOrderId: existing.razorpay_order_id, amount: existing.total_paise, orderNumber: existing.order_number });
      }
      if (existing.payment_method === "whatsapp") {
        // Same order submitted twice (double tap / slow network): give back the same WhatsApp message.
        const a = existing.address as { line1: string; line2?: string; city: string; state: string; pincode: string };
        const t = { subtotal: existing.subtotal_paise, discount: existing.discount_paise, shipping: existing.shipping_paise, giftBag: 0, total: existing.total_paise };
        t.giftBag = Math.max(0, t.total - (t.subtotal - t.discount + t.shipping));
        const text = whatsappMessage({
          orderNumber: existing.order_number, lines: existing.order_items as OrderLine[], t, coupon: existing.coupon_code ?? undefined,
          customer: { name: existing.customer_name, phone: existing.phone, ...a }, note: existing.customer_note,
        });
        return NextResponse.json({ mode: "whatsapp", orderNumber: existing.order_number, waUrl: whatsappUrl(settings.whatsapp, text), total: existing.total_paise });
      }
      return fail("This order was already placed. Refresh the page to start a new one.", 409, { orderNumber: existing.order_number });
    }
  }

  let lines;
  try {
    lines = await buildLines(items);
  } catch (e) {
    if (e instanceof OrderError) return fail(e.message, e.status);
    throw e;
  }

  // Coupon: claimed atomically (usage limits hold under concurrent orders).
  let discount = 0;
  const subtotal = lines.reduce((a, l) => a + l.price_paise * l.qty, 0);
  if (couponCode) {
    if (!db) return fail("Coupons are not available yet.", 400, { field: "coupon" });
    const { data } = await db.rpc("claim_coupon", { p_code: couponCode, p_subtotal: subtotal });
    discount = typeof data === "number" ? data : 0;
    if (!discount) return fail("This coupon is not valid for your order.", 400, { field: "coupon" });
  }
  const wantGift = parsed.data.giftBag && settings.giftBagEnabled;
  const t = totals(lines, discount, settings, wantGift);
  const gift = wantGift ? { label: settings.giftBagLabel, message: giftMessage } : null;
  const releaseCoupon = async () => { if (db && discount) await db.rpc("release_coupon", { p_code: couponCode }); };

  const address = { line1: customer.line1, line2: customer.line2, city: customer.city, state: customer.state, pincode: customer.pincode };
  const user = await currentUser();

  // ---------- No database yet: WhatsApp message only ----------
  if (!db) {
    const ref = tempReference();
    const text = whatsappMessage({ orderNumber: ref, lines, t, customer, note, giftBag: gift });
    return NextResponse.json({ mode: "whatsapp", orderNumber: ref, waUrl: whatsappUrl(settings.whatsapp, text), total: t.total });
  }

  const method = online ? "razorpay" : "whatsapp";
  const { data: order, error } = await db
    .from("orders")
    .insert({
      user_id: user?.id ?? null,
      idempotency_key: idempotencyKey,
      payment_method: method,
      status: method === "razorpay" ? "pending" : "placed",
      customer_name: customer.name,
      phone: customer.phone,
      email: customer.email,
      address,
      customer_note: note,
      subtotal_paise: t.subtotal,
      discount_paise: t.discount,
      coupon_code: discount ? couponCode : null,
      shipping_paise: t.shipping,
      total_paise: t.total,
      // gift columns only sent when used, so older databases keep working
      ...(gift ? { gift_bag: true, gift_bag_paise: t.giftBag, gift_message: gift.message } : {}),
    })
    .select("id,order_number")
    .single();
  if (error || !order) {
    await releaseCoupon();
    return fail("Could not create your order. Please try again.", 500);
  }
  const { error: itemsErr } = await db.from("order_items").insert(lines.map((l) => ({ ...l, order_id: order.id })));
  if (itemsErr) {
    await db.from("orders").update({ status: "failed" }).eq("id", order.id);
    await releaseCoupon();
    return fail("Could not save your order. Please try again.", 500);
  }

  // Email the owner straight away (runs after the response is sent, never blocks the customer).
  after(() => notifyOwnerNewOrder({
    orderNumber: order.order_number, orderId: order.id, method, lines, t, coupon: discount ? couponCode : null,
    customer, note, gift, shopEmail: settings.email,
  }));

  if (method === "whatsapp") {
    const text = whatsappMessage({ orderNumber: order.order_number, lines, t, coupon: discount ? couponCode : undefined, customer, note, giftBag: gift });
    return NextResponse.json({ mode: "whatsapp", orderNumber: order.order_number, waUrl: whatsappUrl(settings.whatsapp, text), total: t.total });
  }

  // ---------- Razorpay ----------
  if (t.total < 100) return fail("Order total is too low.", 400);
  try {
    const rOrder = await razorpay()!.orders.create({
      amount: t.total,
      currency: STORE.currency,
      receipt: order.order_number,
      notes: { order_number: order.order_number },
    });
    await db.from("orders").update({ razorpay_order_id: rOrder.id }).eq("id", order.id);
    return NextResponse.json({ mode: "razorpay", keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, razorpayOrderId: rOrder.id, amount: t.total, orderNumber: order.order_number });
  } catch {
    await db.from("orders").update({ status: "failed" }).eq("id", order.id);
    await releaseCoupon();
    return fail("Payment gateway is not responding. Please try again.", 502);
  }
}
