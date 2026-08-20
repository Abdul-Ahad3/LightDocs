"use server";

import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

class AccessError extends Error {}

async function assertOwner(documentId: string, userId: string) {
  const document = await prisma.document.findUnique({ where: { id: documentId } });
  if (!document) throw new AccessError("Document not found");
  if (document.ownerId !== userId) throw new AccessError("Only the owner can share this document");
  return document;
}

export async function listShareableUsers(documentId: string) {
  const user = await getCurrentUser();
  await assertOwner(documentId, user.id);

  const [allUsers, shares] = await Promise.all([
    prisma.user.findMany({
      where: { id: { not: user.id } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    }),
    prisma.documentShare.findMany({
      where: { documentId },
      select: { userId: true },
    }),
  ]);

  const sharedIds = new Set(shares.map((s) => s.userId));
  return allUsers.map((u) => ({ ...u, hasAccess: sharedIds.has(u.id) }));
}

export async function shareDocument(documentId: string, targetUserId: string) {
  const user = await getCurrentUser();
  await assertOwner(documentId, user.id);

  if (targetUserId === user.id) throw new Error("You already own this document");

  await prisma.documentShare.upsert({
    where: { documentId_userId: { documentId, userId: targetUserId } },
    update: {},
    create: { documentId, userId: targetUserId },
  });

  revalidatePath(`/documents/${documentId}`);
  revalidatePath("/documents");
}

export async function unshareDocument(documentId: string, targetUserId: string) {
  const user = await getCurrentUser();
  await assertOwner(documentId, user.id);

  await prisma.documentShare.deleteMany({ where: { documentId, userId: targetUserId } });

  revalidatePath(`/documents/${documentId}`);
  revalidatePath("/documents");
}