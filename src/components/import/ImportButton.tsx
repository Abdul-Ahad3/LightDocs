"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { importDocument } from "@/lib/actions/import";

export function ImportButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (![".txt", ".md"].includes(ext)) {
      setError("Only .txt and .md files can be imported.");
      return;
    }

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("file", file);
        const { id } = await importDocument(formData);
        router.push(`/documents/${id}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Import failed. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={isPending}
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
      >
        <Upload size={14} />
        {isPending ? "Importing…" : "Import"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".txt,.md,text/plain,text/markdown"
        onChange={handleChange}
        className="hidden"
      />
      <span className="text-xs text-gray-400">Supports .txt and .md files</span>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}