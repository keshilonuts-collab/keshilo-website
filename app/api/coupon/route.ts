import { NextResponse } from "next/server";
import { z } from "zod";
import { buildLines, OrderError, previewCoupon } from "@/lib/orders";
import { rateLimit } from "@/lib/security";
import { adminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  code: z.string().trim().min(3).max(24),
  items: z.array(z.object({ sku: z.string().min(1).max(60), qty: z.number().int().min(1).max(20) })).min(1).max(30),
});

/** Shows the discount a coupon would give. The real discount is applied at checkout. */
export async function POST(req: Request) {
  if (!(await rateLimit("coupon", 20, 600))) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid code." }, { status: 400 });
  if (!adminClient()) return NextResponse.json({ error: "Coupons are not available yet." }, { status: 400 });
  try {
    const lines = await buildLines(parsed.data.items);
    const subtotal = lines.reduce((a, l) => a + l.price_paise * l.qty, 0);
    const discount = await previewCoupon(parsed.data.code.toUpperCase(), subtotal);
    if (!discount) return NextResponse.json({ error: "This coupon is not valid for your order." }, { status: 400 });
    return NextResponse.json({ code: parsed.data.code.toUpperCase(), discount });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
}
