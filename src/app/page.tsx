import Link from "next/link";
import { listOwnedDocuments, listSharedDocuments } from "@/lib/actions/document";
import { listAllUsers } from "@/lib/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { NewDocumentButton } from "@/components/sidebar/NewDocButton";
import { UserSwitcher } from "@/components/sidebar/UserSwitcher";
import { ImportButton } from "@/components/import/ImportButton";

export default async function DashboardPage() {
  const currentUser = await getCurrentUser();
  const [owned, shared, users] = await Promise.all([
    listOwnedDocuments(),
    listSharedDocuments(),
    listAllUsers(),
  ]);

  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Ajaia Docs</h1>
          <p className="text-sm text-gray-400">Signed in as {currentUser.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <UserSwitcher currentUserId={currentUser.id} users={users} />
          <ImportButton />
          <NewDocumentButton />
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
          My Documents
        </h2>
        {owned.length === 0 ? (
          <EmptyState message="You haven't created any documents yet." />
        ) : (
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
            {owned.map((doc) => (
              <li key={doc.id}>
                <Link
                  href={`/documents/${doc.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                >
                  <span className="text-sm text-gray-900">{doc.title}</span>
                  <span className="text-xs text-gray-400">
                    Updated {doc.updatedAt.toLocaleDateString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
          Shared With Me
        </h2>
        {shared.length === 0 ? (
          <EmptyState message="Nothing has been shared with you yet." />
        ) : (
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
            {shared.map((doc) => (
              <li key={doc.id}>
                <Link
                  href={`/documents/${doc.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                >
                  <span className="flex items-center gap-2 text-sm text-gray-900">
                    {doc.title}
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                      Shared by {doc.owner.name}
                    </span>
                  </span>
                  <span className="text-xs text-gray-400">
                    Updated {doc.updatedAt.toLocaleDateString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-400">
      {message}
    </div>
  );
}