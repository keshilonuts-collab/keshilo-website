import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

/** Target of the middleware rewrite for blocked admin requests: always a plain 404. */
export default function Denied() {
  notFound();
}
