"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { switchUser } from "@/lib/actions/auth";

export function UserSwitcher({
  currentUserId,
  users,
}: {
  currentUserId: string;
  users: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <select
      value={currentUserId}
      disabled={isPending}
      onChange={(e) =>
        startTransition(async () => {
          await switchUser(e.target.value);
          router.refresh();
        })
      }
      className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-700 disabled:opacity-50"
    >
      {users.map((u) => (
        <option key={u.id} value={u.id}>
          {u.name}
        </option>
      ))}
    </select>
  );
}