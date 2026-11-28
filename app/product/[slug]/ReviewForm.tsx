"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { submitReview } from "./actions";
import { StarIcon } from "@/components/Icons";

export function ReviewForm({ productId, slug, signedIn }: { productId: string; slug: string; signedIn: boolean }) {
  const [state, action, pending] = useActionState(submitReview, { ok: false, message: "" });
  const [rating, setRating] = useState(5);
  if (!signedIn) return <p className="mt-6 text-[14px] text-muted"><Link href={`/account?next=/product/${slug}`} className="font-semibold text-forest underline">Sign in</Link> to write a review.</p>;
  if (state.ok) return <p className="mt-6 rounded-xl bg-forest-soft p-4 text-forest" role="status">{state.message}</p>;
  return (
    <form action={action} className="card mt-6 max-w-xl space-y-3 p-5">
      <h3 className="font-display text-lg font-bold text-forest">Write a review</h3>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className="text-gold"><StarIcon className="h-7 w-7" filled={n <= rating} /></button>
        ))}
      </div>
      <div><label htmlFor="rv-name" className="label">Your name</label><input id="rv-name" name="name" required minLength={2} maxLength={60} className="field" /></div>
      <div><label htmlFor="rv-body" className="label">Review</label><textarea id="rv-body" name="body" required minLength={5} maxLength={1000} rows={4} className="field" /></div>
      {state.message && <p className="text-[14px] text-red-700" role="alert">{state.message}</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Sending…" : "Submit review"}</button>
      <p className="text-[12px] text-muted">Reviews appear after a quick check by our team.</p>
    </form>
  );
}
