"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createDocument } from "@/lib/actions/document";

export function NewDocumentButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const doc = await createDocument();
          router.push(`/documents/${doc.id}`);
        })
      }
      className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-gray-800 disabled:opacity-50"
    >
      + New
    </button>
  );
}