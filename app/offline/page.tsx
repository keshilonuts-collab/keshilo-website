import type { Metadata } from "next";
import { OfflineScreen } from "@/components/OfflineScreen";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "We’ll be back soon", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Shown (via middleware) to every visitor while the website is switched off in Admin → Settings. */
export default async function Offline() {
  const s = await getSettings();
  return <OfflineScreen image={s.offlineImage} message={s.offlineMessage} whatsapp={s.whatsapp} instagram={s.instagram} />;
}
