"use client";

import { useEffect, useState, useTransition } from "react";
import { X, Check } from "lucide-react";
import { listShareableUsers, shareDocument, unshareDocument } from "@/lib/actions/sharing";

type ShareableUser = { id: string; name: string; email: string; hasAccess: boolean };

export function ShareDialog({ documentId, onClose }: { documentId: string; onClose: () => void }) {
  const [users, setUsers] = useState<ShareableUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    listShareableUsers(documentId)
      .then(setUsers)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load users"));
  }, [documentId]);

  function toggle(targetUserId: string, hasAccess: boolean) {
    startTransition(async () => {
      try {
        if (hasAccess) await unshareDocument(documentId, targetUserId);
        else await shareDocument(documentId, targetUserId);

        setUsers((prev) =>
          prev ? prev.map((u) => (u.id === targetUserId ? { ...u, hasAccess: !hasAccess } : u)) : prev
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to update access");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div
        className="w-full max-w-sm rounded-lg border border-gray-200 bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">Share document</h2>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 text-gray-400 hover:bg-gray-100">
            <X size={16} />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto px-2 py-2">
          {error && <p className="px-2 py-2 text-sm text-red-600">{error}</p>}
          {!users && !error && <p className="px-2 py-4 text-sm text-gray-400">Loading…</p>}
          {users?.length === 0 && <p className="px-2 py-4 text-sm text-gray-400">No other users to share with.</p>}

          {users?.map((u) => (
            <button
              key={u.id}
              onClick={() => toggle(u.id, u.hasAccess)}
              disabled={isPending}
              className="flex w-full items-center justify-between rounded px-2 py-2 text-left hover:bg-gray-50 disabled:opacity-50"
            >
              <span>
                <span className="block text-sm text-gray-900">{u.name}</span>
                <span className="block text-xs text-gray-400">{u.email}</span>
              </span>
              {u.hasAccess && <Check size={16} className="text-gray-900" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}