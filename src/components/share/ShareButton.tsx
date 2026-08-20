"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { ShareDialog } from "./ShareDialog";

export function ShareButton({ documentId }: { documentId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
      >
        <Share2 size={14} />
        Share
      </button>
      {open && <ShareDialog documentId={documentId} onClose={() => setOpen(false)} />}
    </>
  );
}