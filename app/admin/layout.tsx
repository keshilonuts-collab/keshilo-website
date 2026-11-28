import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { adminClient, currentUser } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

function Gate({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-cream-soft p-6">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <div className="-mx-8 -mt-8 mb-5 rounded-t-3xl bg-forest-deep py-5"><Image src="/brand/logo-3d.webp" alt="Keshilo Nuts" width={720} height={547} className="mx-auto h-auto w-32" /></div>
        <p className="font-display text-[11px] uppercase tracking-[0.3em] text-gold-dark">Admin</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-forest">{title}</h1>
        <div className="mt-3 text-[15px] text-muted">{children}</div>
      </div>
    </main>
  );
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!supabaseConfigured || !adminClient()) {
    return <Gate title="Connect the database first">The admin panel needs Supabase. Follow “Step 2 — Supabase” in README.md, add the keys to <code>.env.local</code>, and restart the site.</Gate>;
  }
  const user = await currentUser();
  if (!user) return <Gate title="Please sign in"><Link href="/account?next=/admin" className="btn-primary mt-3">Sign in</Link></Gate>;
  const { data, error } = await adminClient()!.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (error) {
    console.error("[admin] profile lookup failed:", error.code, error.message, error.details, error.hint);
    return <Gate title="Database connection problem">Could not check admin access: <code className="break-all text-red-700">{error.message || error.code || "no response from Supabase (check the secret key)"}</code><br />Check SUPABASE_SERVICE_ROLE_KEY in .env.local and restart <code>npm run dev</code>.</Gate>;
  }
  if (data?.role !== "admin") return <Gate title="No access">This account ({user.email}) is not an admin yet. <Link href="/" className="font-semibold text-forest underline">Back to shop</Link></Gate>;
  return <AdminShell email={user.email ?? ""}>{children}</AdminShell>;
}
