import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export type AdminAuthResult =
  | { authorized: true; userId: string }
  | { authorized: false; userId: string };

function getAdminAllowlist(): string[] {
  const raw = process.env.ADMIN_USER_IDS;
  if (!raw) return [];
  return raw
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

export async function requireAdminUser(): Promise<AdminAuthResult> {
  const { userId } = await auth();
  if (!userId) {
    redirect("/admin/sign-in");
  }

  const allowlist = getAdminAllowlist();
  if (allowlist.length === 0 || !allowlist.includes(userId)) {
    return { authorized: false, userId };
  }

  return { authorized: true, userId };
}
