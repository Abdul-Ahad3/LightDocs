"use server";

import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { EMPTY_DOC } from "@/lib/parse-import";



class AccessError extends Error {}

async function assertAccess(documentId: string, userId: string) {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: { shares: { where: { userId } } },
  });

  if (!document) throw new AccessError("Document not found");
  const hasAccess = document.ownerId === userId || document.shares.length > 0;
  if (!hasAccess) throw new AccessError("You don't have access to this document");

  return document;
}

export async function createDocument(options?: { title?: string; content?: unknown }) {
  const user = await getCurrentUser();

  const document = await prisma.document.create({
    data: {
      title: options?.title?.trim() || "Untitled document",
      content: (options?.content as Prisma.InputJsonValue) ?? EMPTY_DOC,
      ownerId: user.id,
    },
  });

  revalidatePath("/");          
  revalidatePath("/documents"); 
  return document;
}

export async function getDocument(documentId: string) {
  const user = await getCurrentUser();
  const document = await assertAccess(documentId, user.id);

  return {
    ...document,
    isOwner: document.ownerId === user.id,
  };
}

export async function renameDocument(documentId: string, title: string) {
  const user = await getCurrentUser();
  const document = await assertAccess(documentId, user.id);

  const trimmed = title.trim();
  if (!trimmed) throw new Error("Title cannot be empty");

  const updated = await prisma.document.update({
    where: { id: document.id },
    data: { title: trimmed.slice(0, 200) },
  });

  revalidatePath("/documents");
  revalidatePath(`/documents/${documentId}`);
  return updated;
}

export async function updateDocumentContent(
  documentId: string,
  content: string
) {
  const user = await getCurrentUser();
  const document = await assertAccess(documentId, user.id);

  let parsedContent: unknown;

  try {
    parsedContent = JSON.parse(content);
  } catch {
    throw new Error("Invalid document content");
  }

  if (
    typeof parsedContent !== "object" ||
    parsedContent === null ||
    Array.isArray(parsedContent)
  ) {
    throw new Error("Invalid document content");
  }

  const updated = await prisma.document.update({
    where: { id: document.id },
    data: {
      content: parsedContent as Prisma.InputJsonValue,
    },
  });

  return {
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function listOwnedDocuments() {
  const user = await getCurrentUser();

  return prisma.document.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, updatedAt: true },
  });
}

export async function listSharedDocuments() {
  const user = await getCurrentUser();

  const shares = await prisma.documentShare.findMany({
    where: { userId: user.id },
    include: {
      document: {
        select: {
          id: true,
          title: true,
          updatedAt: true,
          owner: { select: { name: true } },
        },
      },
    },
    orderBy: { document: { updatedAt: "desc" } },
  });

  return shares.map((share) => share.document);
}