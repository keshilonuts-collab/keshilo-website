"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, requireAdmin } from "@/lib/admin";

export async function updateEnquiry(form: FormData) {
  const { db, user } = await requireAdmin();
  const p = z.object({
    id: z.string().uuid(),
    status: z.enum(["new", "contacted", "quoted", "won", "closed"]),
    admin_note: z.string().trim().max(1000),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) back("/admin/enquiries", "Check the form.", "error");
  const { id, ...rest } = p.data!;
  await db.from("bulk_enquiries").update(rest).eq("id", id);
  await logActivity(db, user, "enquiry.update", "bulk_enquiry", id, { status: rest.status });
  revalidatePath("/admin/enquiries");
  back("/admin/enquiries", "Saved.");
}
