import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reset password", description: "Set a new password for your Keshilo Nuts account.", robots: { index: false } };

export default function ResetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
