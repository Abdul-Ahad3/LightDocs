import { cookies } from "next/headers";
import { prisma } from "@/lib/db"

const COOKIE_NAME = "currentUserId";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(COOKIE_NAME)?.value;

  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId } })
    : null;

  if (user) return user;

  // fallback: first seeded user, so the app never renders in a "no user" state
  const fallback = await prisma.user.findFirstOrThrow({ orderBy: { createdAt: "asc" } });
  return fallback;
}