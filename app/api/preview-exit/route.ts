import { NextResponse } from "next/server";
import { PREVIEW_COOKIE } from "@/lib/site-switch";

/** Ends the owner's "see the shop while it is off" preview in this browser. */
export async function GET(req: Request) {
  const res = NextResponse.redirect(new URL("/", req.url));
  res.cookies.set(PREVIEW_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
