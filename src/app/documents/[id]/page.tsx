import { getDocument } from "@/lib/actions/document";
import { Editor } from "@/components/editor/Editor";
import { ShareButton } from "@/components/share/ShareButton";

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const document = await getDocument(id);

  return (
    <div className="mx-auto max-w-4xl py-8">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold">{document.title}</h1>
          {!document.isOwner && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">Shared with you</span>
          )}
        </div>
        {document.isOwner && <ShareButton documentId={document.id} />}
      </div>
      <Editor documentId={document.id} initialContent={document.content} editable={true} />
    </div>
  );
}