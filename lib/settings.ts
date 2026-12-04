import "server-only";
import { cache } from "react";
import { DEFAULT_SETTINGS, type StoreSettings } from "./config";
import { razorpayConfigured } from "./razorpay";
import { adminClient } from "./supabase/server";

type Row = {
  order_mode: "whatsapp" | "razorpay"; whatsapp: string; phone: string; email: string; instagram: string;
  shipping_fee_paise: number; free_shipping_above_paise: number; legal_name: string; address: string;
  fssai: string; gstin: string; announcement: string; newsletter_enabled: boolean;
  // added by migration 002 (may be missing on older databases)
  gift_bag_enabled?: boolean; gift_bag_paise?: number; gift_bag_label?: string;
  // added by migration 003
  site_live?: boolean; offline_image_url?: string; offline_message?: string;
};

export const getSettings = cache(async (): Promise<StoreSettings> => {
  const db = adminClient();
  if (!db) return DEFAULT_SETTINGS;
  const { data } = await db.from("store_settings").select("*").eq("id", 1).maybeSingle<Row>();
  if (!data) return DEFAULT_SETTINGS;
  return {
    orderMode: data.order_mode,
    whatsapp: data.whatsapp,
    phone: data.phone,
    email: data.email,
    instagram: data.instagram,
    shippingFeePaise: data.shipping_fee_paise,
    freeShippingAbovePaise: data.free_shipping_above_paise,
    legalName: data.legal_name,
    address: data.address,
    fssai: data.fssai,
    gstin: data.gstin,
    announcement: data.announcement,
    newsletterEnabled: data.newsletter_enabled,
    giftBagEnabled: data.gift_bag_enabled ?? false,
    giftBagPaise: data.gift_bag_paise ?? 0,
    giftBagLabel: data.gift_bag_label || DEFAULT_SETTINGS.giftBagLabel,
    siteLive: data.site_live ?? true,
    offlineImage: data.offline_image_url ?? "",
    offlineMessage: data.offline_message ?? "",
  };
});

/** Razorpay is used only when the owner switched it on AND the keys + database exist. */
export async function onlinePaymentsLive(): Promise<boolean> {
  const s = await getSettings();
  return s.orderMode === "razorpay" && razorpayConfigured && Boolean(adminClient());
}
