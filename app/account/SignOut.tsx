"use client";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase/browser";

export function SignOut() {
  const router = useRouter();
  return (
    <button
      className="btn-outline"
      onClick={async () => {
        await browserClient()?.auth.signOut();
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
