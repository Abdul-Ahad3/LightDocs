import { getDocument } from "@/lib/actions/document";
import { Editor } from "@/components/editor/Editor";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const document = await getDocument(id);

  return (
    <div className="mx-auto max-w-4xl py-8">
      <h1 className="mb-4 text-2xl font-semibold">{document.title}</h1>
      <Editor
        documentId={document.id}
        initialContent={document.content}
        editable={true}
      />
    </div>
  );
}