export type MarkdownBlock =
  | { type: "h2" | "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] };

export function stripLeadingHeading(markdown: string) {
  return markdown.replace(/^#\s+.+\n+/, "").trim();
}

export function draftListingNames(markdown: string) {
  const section = markdown.match(/^## Draft listings\b[\s\S]*$/m)?.[0] ?? "";
  const names: string[] = [];

  for (const line of section.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("- ") || trimmed.includes("more in the draft listings file")) continue;
    const withoutUrl = trimmed.replace(/\s+[—–-]\s+https?:\/\/\S+$/u, "");
    const name = withoutUrl.replace(/^- /, "").replace(/\s+\([^)]*\)\s*$/, "").trim();
    if (name) names.push(name);
  }

  return names;
}

export function normalizeListingName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

export function proseBeforeDraftListings(markdown: string) {
  const withoutListingIndex = markdown.replace(/^## Draft listings\b[\s\S]*$/m, "");
  return stripLeadingHeading(withoutListingIndex);
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const text = paragraph.join(" ").trim();
    if (text) blocks.push({ type: "p", text });
    paragraph = [];
  };

  const flushList = () => {
    if (!list.length) return;
    blocks.push({ type: "ul", items: [...list] });
    list = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = /^(#{2,3})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({ type: heading[1].length === 2 ? "h2" : "h3", text: heading[2].trim() });
      continue;
    }

    if (trimmed.startsWith("- ")) {
      flushParagraph();
      list.push(trimmed.slice(2).trim());
      continue;
    }

    flushList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  flushList();
  return blocks;
}

export function firstParagraph(markdown: string) {
  const block = parseMarkdownBlocks(stripLeadingHeading(markdown)).find((item) => item.type === "p");
  return block && block.type === "p" ? block.text : "";
}

export function clipText(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 3).trimEnd()}...`;
}

function safeHref(href: string) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return href;
  }

  try {
    const url = new URL(href);
    if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:") {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export type InlineToken =
  | { type: "text"; text: string }
  | { type: "link"; href: string; label: string };

export function parseInlineMarkdown(text: string): InlineToken[] {
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s)]+)|([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
  const tokens: InlineToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  const pushText = (value: string) => {
    if (!value) return;
    const previous = tokens[tokens.length - 1];
    if (previous?.type === "text") {
      previous.text += value;
      return;
    }
    tokens.push({ type: "text", text: value });
  };

  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) {
      pushText(text.slice(lastIndex, match.index));
    }

    if (match[1] && match[2]) {
      const href = safeHref(match[2]);
      if (href) tokens.push({ type: "link", href, label: match[1] });
      else pushText(match[0]);
    } else if (match[3]) {
      const href = match[3].replace(/[.,;:]+$/, "");
      const trailing = match[3].slice(href.length);
      const safe = safeHref(href);
      if (safe) tokens.push({ type: "link", href: safe, label: href });
      else pushText(href);
      pushText(trailing);
    } else if (match[4]) {
      const href = safeHref(`mailto:${match[4]}`);
      if (href) tokens.push({ type: "link", href, label: match[4] });
      else pushText(match[4]);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    pushText(text.slice(lastIndex));
  }

  return tokens;
}
