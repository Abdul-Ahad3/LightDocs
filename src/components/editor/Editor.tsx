"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { useEffect, useRef, useState } from "react";
import { Toolbar } from "./Toolbar";
import { updateDocumentContent } from "@/lib/actions/document";

type SaveState = "saved" | "saving" | "error";

const AUTOSAVE_DELAY = 800;

type PendingSave = {
  version: number;
  content: object;
};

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
  const lastSavedContent = useRef<string>(JSON.stringify(initialContent));
  const pendingSave = useRef<PendingSave | null>(null);
  const saveVersion = useRef(0);
  const inFlight = useRef(false);

  const saveLatest = async () => {
    if (inFlight.current || !pendingSave.current) {
      return;
    }

    const save = pendingSave.current;

    inFlight.current = true;
    setSaveState("saving");

    try {
      await updateDocumentContent(documentId, JSON.stringify(save.content));

      lastSavedContent.current = JSON.stringify(save.content);

      if (pendingSave.current?.version === save.version) {
        pendingSave.current = null;
        setSaveState("saved");
      }
    } catch {
      if (pendingSave.current?.version === save.version) {
        setSaveState("error");
      }
    } finally {
      inFlight.current = false;

      if (
        pendingSave.current &&
        pendingSave.current.version !== save.version
      ) {
        void saveLatest();
      }
    }
  };

  const scheduleSave = () => {
    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }

    saveTimeout.current = setTimeout(() => {
      saveTimeout.current = null;
      void saveLatest();
    }, AUTOSAVE_DELAY);
  };

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: initialContent as object,
    editable,
    immediatelyRender: false,

    onUpdate: ({ editor }) => {
      const content = editor.getJSON();
      const serialized = JSON.stringify(content);

      if (serialized === lastSavedContent.current) {
        pendingSave.current = null;

        if (!inFlight.current) {
          setSaveState("saved");
        }

        return;
      }

      saveVersion.current += 1;

      pendingSave.current = {
        version: saveVersion.current,
        content,
      };

      setSaveState("saving");
      scheduleSave();
    },
  });

  useEffect(() => {
    return () => {
      if (saveTimeout.current) {
        clearTimeout(saveTimeout.current);
        saveTimeout.current = null;
      }

      if (pendingSave.current && !inFlight.current) {
        void saveLatest();
      }
    };
  }, [documentId]);

  if (!editor) {
    return (
      <div className="rounded-lg border border-gray-200">
        <div className="min-h-[400px] animate-pulse bg-gray-50" />

        <div className="border-t border-gray-100 px-4 py-2 text-right text-xs text-gray-400">
          Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200">
      {editable && <Toolbar editor={editor} />}

      <EditorContent
        editor={editor}
        className="prose max-w-none px-6 py-4 focus:outline-none min-h-[400px]"
      />

      {editable && (
        <div className="border-t border-gray-100 px-4 py-2 text-right text-xs text-gray-400">
          {saveState === "saving" && "Saving…"}
          {saveState === "saved" && "Saved"}
          {saveState === "error" && "Save failed"}
        </div>
      )}
    </div>
  );
}