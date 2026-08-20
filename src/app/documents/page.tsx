import Link from "next/link";
import { listOwnedDocuments, listSharedDocuments } from "@/lib/actions/document";
import { NewDocumentButton } from "@/components/sidebar/NewDocButton";

export default async function DocumentsPage() {
  const [owned, shared] = await Promise.all([listOwnedDocuments(), listSharedDocuments()]);

  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Documents</h1>
        <NewDocumentButton />
      </div>

      <section className="mb-8">
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">My Documents</h2>
        {owned.length === 0 && <p className="text-sm text-gray-400">No documents yet.</p>}
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
          {owned.map((doc) => (
            <li key={doc.id}>
              <Link href={`/documents/${doc.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <span className="text-sm text-gray-900">{doc.title}</span>
                <span className="text-xs text-gray-400">{doc.updatedAt.toLocaleDateString()}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Shared with me</h2>
        {shared.length === 0 && <p className="text-sm text-gray-400">Nothing shared with you yet.</p>}
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
          {shared.map((doc) => (
            <li key={doc.id}>
              <Link href={`/documents/${doc.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <span className="text-sm text-gray-900">{doc.title}</span>
                <span className="text-xs text-gray-400">by {doc.owner.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}