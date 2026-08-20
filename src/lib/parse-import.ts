export const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

export function filenameToTitle(filename: string): string {
  const base = filename.replace(/\.[^/.]+$/, "").trim();
  return base || "Untitled document";
}

function parsePlainText(text: string) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, " ").trim())
    .filter(Boolean);

  const content = paragraphs.map((p) => ({
    type: "paragraph",
    content: [{ type: "text", text: p }],
  }));

  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

function parseMarkdown(text: string) {
  const lines = text.split("\n");
  const nodes: Record<string, unknown>[] = [];
  let list: { type: "bulletList" | "orderedList"; items: string[] } | null = null;

  const flushList = () => {
    if (!list) return;
    nodes.push({
      type: list.type,
      content: list.items.map((item) => ({
        type: "listItem",
        content: [{ type: "paragraph", content: item ? [{ type: "text", text: item }] : [] }],
      })),
    });
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushList();
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flushList();
      nodes.push({
        type: "heading",
        attrs: { level: heading[1].length },
        content: [{ type: "text", text: heading[2] }],
      });
      continue;
    }

    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      if (!list || list.type !== "bulletList") {
        flushList();
        list = { type: "bulletList", items: [] };
      }
      list.items.push(bullet[1]);
      continue;
    }

    const ordered = line.match(/^\d+\.\s+(.*)$/);
    if (ordered) {
      if (!list || list.type !== "orderedList") {
        flushList();
        list = { type: "orderedList", items: [] };
      }
      list.items.push(ordered[1]);
      continue;
    }

    flushList();
    nodes.push({ type: "paragraph", content: [{ type: "text", text: line }] });
  }
  flushList();

  return { type: "doc", content: nodes.length ? nodes : [{ type: "paragraph" }] };
}

export function parseImportedContent(filename: string, raw: string) {
  const title = filenameToTitle(filename);
  const text = raw.replace(/\r\n/g, "\n").trim();

  if (!text) return { title, content: EMPTY_DOC };

  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  const content = ext === ".md" ? parseMarkdown(text) : parsePlainText(text);

  return { title, content };
}