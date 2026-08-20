"use server";

import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { COOKIE_NAME } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function listAllUsers() {
  return prisma.user.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export async function switchUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User not found");

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, userId, { path: "/" });

  revalidatePath("/");
}