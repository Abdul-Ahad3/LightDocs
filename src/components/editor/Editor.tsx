"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { useEffect, useRef, useState } from "react";
import { Toolbar } from "./Toolbar";
import { updateDocumentContent } from "@/lib/actions/document";

type SaveState = "saved" | "saving" | "error";

export function Editor({
  documentId,
  initialContent,
  editable,
}: {
  documentId: string;
  initialContent: unknown;
  editable: boolean;
}) {
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: initialContent as object,
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setSaveState("saving");
      if (saveTimeout.current) clearTimeout(saveTimeout.current);

      saveTimeout.current = setTimeout(async () => {
        try {
          await updateDocumentContent(documentId, editor.getJSON());
          setSaveState("saved");
        } catch {
          setSaveState("error");
        }
      }, 800);
    },
  });

  useEffect(() => {
    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, []);

  return (
    <div className="rounded-lg border border-gray-200">
      {editable && <Toolbar editor={editor} />}
      <EditorContent
        editor={editor}
        className="prose max-w-none px-6 py-4 focus:outline-none min-h-[400px]"
      />
      <div className="border-t border-gray-100 px-4 py-2 text-right text-xs text-gray-400">
        {saveState === "saving" && "Saving…"}
        {saveState === "saved" && "Saved ✓"}
        {saveState === "error" && "Couldn't save — check your connection"}
      </div>
    </div>
  );
}