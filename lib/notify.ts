import "server-only";
import { rupees } from "./format";
import type { OrderLine, Totals } from "./orders";
import { SITE_URL } from "./site";

/**
 * Emails the shop owner when a new order is placed, through Resend's HTTPS API.
 * Needs RESEND_API_KEY in Vercel (server only). Sends to ORDER_NOTIFY_EMAIL, or the shop email from
 * Settings. The sender must be on a domain verified in Resend (default orders@keshilonuts.in).
 * Never throws: a failed email must not fail the customer's order.
 */
export async function notifyOwnerNewOrder(o: {
  orderNumber: string; orderId?: string; method: "whatsapp" | "razorpay"; lines: OrderLine[]; t: Totals; coupon?: string | null;
  customer: { name: string; phone: string; email?: string; line1: string; line2?: string; city: string; state: string; pincode: string };
  note?: string; gift?: { label: string; message: string } | null; shopEmail?: string;
}): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = (process.env.ORDER_NOTIFY_EMAIL || o.shopEmail || "").trim();
  if (!key || !to) return;
  const from = process.env.ORDER_EMAIL_FROM || "Keshilo Nuts Orders <orders@keshilonuts.in>";
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
  const c = o.customer;
  const phone = c.phone.replace(/\D/g, "").slice(-10);
  const address = [c.line1, c.line2, c.city, c.state, c.pincode].filter(Boolean).join(", ");
  const adminUrl = o.orderId ? `${SITE_URL}/admin/orders/${o.orderId}` : `${SITE_URL}/admin/orders`;
  const rows = o.lines.map((l) => `<tr><td style="padding:6px 0">${esc(l.name)} (${esc(l.label)}) × ${l.qty}</td><td style="padding:6px 0;text-align:right">${rupees(l.price_paise * l.qty)}</td></tr>`).join("");
  const money = (label: string, v: string, bold = false) => `<tr><td style="padding:3px 0;color:#555">${label}</td><td style="padding:3px 0;text-align:right${bold ? ";font-weight:700;font-size:16px" : ""}">${v}</td></tr>`;

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1b1b1b">
  <h2 style="color:#173A26;margin:0 0 4px">New order ${esc(o.orderNumber)}</h2>
  <p style="margin:0 0 16px;color:#555">${o.method === "whatsapp" ? "Placed on the website, customer is being sent to WhatsApp." : "Placed on the website, waiting for online payment."}</p>
  <table style="width:100%;border-collapse:collapse;border-top:1px solid #eee;border-bottom:1px solid #eee">${rows}</table>
  <table style="width:100%;border-collapse:collapse;margin-top:8px">
    ${money("Subtotal", rupees(o.t.subtotal))}
    ${o.t.discount ? money(`Discount${o.coupon ? ` (${esc(o.coupon)})` : ""}`, "−" + rupees(o.t.discount)) : ""}
    ${money("Delivery", o.t.shipping ? rupees(o.t.shipping) : "Free")}
    ${o.gift ? money(esc(o.gift.label), o.t.giftBag ? rupees(o.t.giftBag) : "Free") : ""}
    ${money("Total", rupees(o.t.total), true)}
  </table>
  <h3 style="color:#173A26;margin:20px 0 6px">Customer</h3>
  <p style="margin:0;line-height:1.6">${esc(c.name)}<br>
    <a href="tel:+91${phone}">+91 ${phone}</a> · <a href="https://wa.me/91${phone}">WhatsApp</a>${c.email ? `<br>${esc(c.email)}` : ""}<br>
    ${esc(address)}</p>
  ${o.note ? `<p style="margin:12px 0 0"><b>Note:</b> ${esc(o.note)}</p>` : ""}
  ${o.gift?.message ? `<p style="margin:8px 0 0"><b>Gift message:</b> ${esc(o.gift.message)}</p>` : ""}
  <p style="margin:24px 0"><a href="${adminUrl}" style="background:#173A26;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none">Open in admin panel</a></p>
</div>`;
  const text = [`New order ${o.orderNumber}`, ...o.lines.map((l) => `- ${l.name} (${l.label}) x ${l.qty} = ${rupees(l.price_paise * l.qty)}`), `Total: ${rupees(o.t.total)}`, `${c.name}, +91 ${phone}`, address, o.note ? `Note: ${o.note}` : "", adminUrl].filter(Boolean).join("\n");

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject: `New order ${o.orderNumber}: ${rupees(o.t.total)} from ${c.name}`, html, text, ...(c.email ? { reply_to: c.email } : {}) }),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) console.error("Order email failed:", res.status, (await res.text()).slice(0, 300));
  } catch (e) {
    console.error("Order email error:", e instanceof Error ? e.message : e);
  }
}
