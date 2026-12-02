import "server-only";
import crypto from "node:crypto";
import Razorpay from "razorpay";

/**
 * Read at runtime, not baked in at build time. NEXT_PUBLIC_* names are normally inlined by the
 * build, so a key added in Vercel after a cached build could still read as empty; reading it by a
 * computed name avoids that. RAZORPAY_KEY_ID (without NEXT_PUBLIC_) works too.
 */
const env = (name: string) => (process.env[name] ?? "").trim();
export const razorpayKeyId = () => env("RAZORPAY_KEY_ID") || env(["NEXT", "PUBLIC", "RAZORPAY", "KEY", "ID"].join("_"));
const keySecret = () => env("RAZORPAY_KEY_SECRET");

export const razorpayConfigured = Boolean(razorpayKeyId() && keySecret());

/** Which Razorpay settings the server can see (true/false only, never the values). */
export const razorpayEnvStatus = () => ({ keyId: Boolean(razorpayKeyId()), keySecret: Boolean(keySecret()), webhookSecret: Boolean(env("RAZORPAY_WEBHOOK_SECRET")), mode: razorpayKeyId().startsWith("rzp_live_") ? "live" : razorpayKeyId().startsWith("rzp_test_") ? "test" : "unknown" });

export function razorpay() {
  if (!razorpayConfigured) return null;
  return new Razorpay({ key_id: razorpayKeyId(), key_secret: keySecret() });
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/** Checkout signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  const secret = keySecret();
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqual(expected, signature);
}

/** Webhook signature: HMAC_SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}
