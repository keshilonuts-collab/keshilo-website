import type { StoreSettings } from "./config";
import type { QA } from "@/components/Seo";

const rs = (p: number) => `₹${(p / 100).toLocaleString("en-IN")}`;

/** Store FAQ. Every answer matches the policies and settings, so it stays true when the owner changes them. */
export function storeFaq(s: StoreSettings): QA[] {
  const delivery = s.freeShippingAbovePaise > 0
    ? `Delivery is free on orders of ${rs(s.freeShippingAbovePaise)} and above. Below that, a flat ${rs(s.shippingFeePaise)} delivery fee applies.`
    : `A flat delivery fee of ${rs(s.shippingFeePaise)} applies to every order.`;
  return [
    { q: "How do I order from Keshilo Nuts?", a: "Add the packs you want to your cart and tap “Order on WhatsApp”. Your order is saved and a ready-made message opens in WhatsApp. We reply to confirm the total and share payment details." },
    { q: "Do you deliver across India?", a: `Yes, we ship across India through courier partners. Orders are usually packed and dispatched within 1–3 working days after confirmation. ${delivery}` },
    { q: "Which pack sizes are available?", a: "Almonds, cashews, raisins, walnuts, dates and pistachios each come in 50 g, 100 g and 250 g resealable pouches." },
    { q: "Is cash on delivery available?", a: "No. We confirm every order on WhatsApp and share payment details there before dispatch." },
    { q: "What if my order arrives damaged or wrong?", a: "Message us on WhatsApp within 48 hours of delivery with photos of the pack. We will send a replacement or refund you." },
    { q: "How should I store dry fruits?", a: "Seal the pouch after every use and keep it in a cool, dry place away from sunlight. In hot or humid weather, the fridge keeps nuts fresh for longer." },
    { q: "Can I get custom gift boxes?", a: "Yes, for bulk orders. Names or your logo on the box, a message card and your choice of dry fruits are available for weddings, festivals like Diwali and corporate gifting. Ask for a quote on the Bulk Orders page." },
  ];
}

export function bulkFaq(): QA[] {
  return [
    { q: "Is there a minimum quantity for custom boxes?", a: "Customisation is only for bulk orders. The minimum quantity, price and timeline depend on the box you choose, and we share them in your quote." },
    { q: "What can be customised?", a: "Names or your company logo on the box, a printed message card, ribbon colour and the mix of dry fruits inside." },
    { q: "How far in advance should I order?", a: "Tell us your date in the enquiry form. Earlier is better for weddings and Diwali, when demand is high, so we can confirm the timeline before you pay." },
    { q: "Do you deliver bulk orders outside my city?", a: "Yes. Bulk orders ship across India, and delivery cost for large orders is included in your quote." },
    { q: "How do I get a quote?", a: "Fill in the enquiry form on this page or message us on WhatsApp with the occasion, number of boxes and budget. We reply with options and a quote." },
  ];
}
