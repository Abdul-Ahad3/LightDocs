"use server";

import { createDocument } from "@/lib/actions/document";
import { parseImportedContent } from "@/lib/parse-import";

const ALLOWED_EXTENSIONS = [".txt", ".md"];
const MAX_FILE_SIZE = 2 * 1024 * 1024;



export async function importDocument(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File)) throw new Error("No file was received.");

  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    throw new Error("Unsupported file type. Only .txt and .md files can be imported.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File is too large to import (2MB limit).");
  }

  let raw: string;
  try {
    raw = await file.text();
  } catch {
    throw new Error("Couldn't read that file. It may be corrupted.");
  }

  const { title, content } = parseImportedContent(file.name, raw);
  const document = await createDocument({ title, content });

  return { id: document.id };
}