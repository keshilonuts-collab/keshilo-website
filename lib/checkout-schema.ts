import { z } from "zod";

export const phoneRe = /^(\+91[\s-]?)?[6-9]\d{9}$/;
export const pincodeRe = /^[1-9]\d{5}$/;

export const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().regex(phoneRe, "Enter a valid 10-digit mobile number"),
  line1: z.string().trim().min(5, "Enter house no. and street").max(160),
  line2: z.string().trim().max(160).optional().default(""),
  city: z.string().trim().min(2, "Enter your city").max(60),
  state: z.string().trim().min(2, "Enter your state").max(60),
  pincode: z.string().trim().regex(pincodeRe, "Enter a valid 6-digit PIN code"),
});

export const checkoutSchema = z.object({
  idempotencyKey: z.string().uuid(),
  items: z
    .array(z.object({ sku: z.string().min(1).max(60), qty: z.number().int().min(1).max(20) }))
    .min(1, "Your cart is empty")
    .max(30),
  coupon: z.string().trim().max(24).optional().default(""),
  note: z.string().trim().max(300).optional().default(""),
  giftBag: z.boolean().optional().default(false),
  giftMessage: z.string().trim().max(200).optional().default(""),
  customer: addressSchema.extend({
    email: z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(120)]).default(""),
  }),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const verifySchema = z.object({
  razorpay_order_id: z.string().min(5).max(80),
  razorpay_payment_id: z.string().min(5).max(80),
  razorpay_signature: z.string().min(10).max(200),
});
