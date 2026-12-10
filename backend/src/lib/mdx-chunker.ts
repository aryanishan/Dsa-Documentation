export type ParsedMdx = {
  slug: string;
  title: string;
  prerequisites: string[];
  body: string;
};

export type DocChunkDraft = {
  slug: string;
  title: string;
  heading: string;
  content: string;
  prerequisites: string[];
};

const DEFAULT_MAX_CHARS = 1800;

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseInlineArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) return [];
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  return inner
    .split(",")
    .map((item) => stripQuotes(item))
    .filter(Boolean);
}

export function slugifyHeading(value: string): string {
  return value
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^a-z0-9+]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function cleanHeadingText(raw: string): string {
  return raw
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

export function parseMdxDocument(raw: string, fallbackSlug: string): ParsedMdx {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return {
      slug: fallbackSlug,
      title: fallbackSlug,
      prerequisites: [],
      body: normalized.trim(),
    };
  }

  const endMarker = normalized.indexOf("\n---\n", 4);
  const altEndMarker = endMarker === -1 ? normalized.indexOf("\n---", 4) : endMarker;
  if (altEndMarker === -1) {
    return {
      slug: fallbackSlug,
      title: fallbackSlug,
      prerequisites: [],
      body: normalized.trim(),
    };
  }

  const frontmatterRaw = normalized.slice(4, altEndMarker);
  const body = normalized.slice(altEndMarker + 4).trim();

  let title = fallbackSlug;
  let slug = fallbackSlug;
  const prerequisites: string[] = [];

  const lines = frontmatterRaw.split("\n");
  let activeListKey: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (activeListKey && /^\s*-\s+/.test(line)) {
      const item = stripQuotes(trimmed.replace(/^-\s+/, ""));
      if (activeListKey === "prerequisites" && item) {
        prerequisites.push(item);
      }
      continue;
    }

    const keyMatch = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!keyMatch) {
      activeListKey = null;
      continue;
    }

    const key = keyMatch[1] ?? "";
    const value = (keyMatch[2] ?? "").trim();
    activeListKey = null;

    if (key === "title" && value) {
      title = stripQuotes(value);
    } else if (key === "slug" && value) {
      slug = stripQuotes(value) || fallbackSlug;
    } else if (key === "prerequisites") {
      if (value.startsWith("[")) {
        prerequisites.push(...parseInlineArray(value));
      } else if (!value) {
        activeListKey = "prerequisites";
      } else {
        const single = stripQuotes(value);
        if (single) prerequisites.push(single);
      }
    }
  }

  return {
    slug,
    title,
    prerequisites: [...new Set(prerequisites)],
    body,
  };
}

function updateFenceState(
  line: string,
  currentFence: { char: "`" | "~"; length: number } | null,
): { char: "`" | "~"; length: number } | null {
  const trimmed = line.trimStart();
  const match = /^(`{3,}|~{3,})(.*)$/.exec(trimmed);
  if (!match) return currentFence;

  const marker = match[1]!;
  const char = marker[0] as "`" | "~";
  const rest = (match[2] ?? "").trim();

  if (!currentFence) {
    return { char, length: marker.length };
  }

  if (currentFence.char === char && marker.length >= currentFence.length && rest === "") {
    return null;
  }

  return currentFence;
}

type HeadingSection = {
  heading: string;
  content: string;
};

function splitIntoHeadingSections(body: string, defaultHeading: string): HeadingSection[] {
  const lines = body.split("\n");
  const sections: HeadingSection[] = [];
  let currentHeading = defaultHeading;
  let buffer: string[] = [];
  let fence: { char: "`" | "~"; length: number } | null = null;

  const flush = () => {
    const content = buffer.join("\n").trim();
    if (content && !isTrivialDivider(content)) {
      sections.push({ heading: currentHeading, content });
    }
    buffer = [];
  };

  for (const line of lines) {
    const nextFence = updateFenceState(line, fence);
    const wasInFence = fence !== null;
    fence = nextFence;

    if (!wasInFence && nextFence === null) {
      const headingMatch = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
      if (headingMatch) {
        flush();
        currentHeading = cleanHeadingText(headingMatch[2] ?? "") || defaultHeading;
        continue;
      }
    }

    buffer.push(line);
  }

  flush();
  return sections;
}

function isTrivialDivider(content: string): boolean {
  const stripped = content
    .replace(/^(?:---|\*\*\*|<br\s*\/?>|\s)+$/gm, "")
    .trim();
  return stripped.length === 0;
}

function splitSectionIntoAtomicBlocks(sectionContent: string): string[] {
  const lines = sectionContent.split("\n");
  const blocks: string[] = [];
  let current: string[] = [];
  let fence: { char: "`" | "~"; length: number } | null = null;

  const flush = () => {
    const text = current.join("\n").trim();
    if (text && !isTrivialDivider(text)) {
      blocks.push(text);
    }
    current = [];
  };

  for (const line of lines) {
    const prevFence = fence;
    fence = updateFenceState(line, fence);

    // Keep fenced code blocks completely intact (never split on blank lines inside a fence).
    if (prevFence !== null || fence !== null) {
      if (prevFence === null && fence !== null && current.length > 0) {
        // Keep preceding short label/line attached or flush only on blank lines.
      }
      current.push(line);
      continue;
    }

    if (line.trim() === "") {
      flush();
    } else {
      current.push(line);
    }
  }

  flush();
  return blocks;
}

function packBlocks(blocks: string[], maxChars: number): string[] {
  if (blocks.length === 0) return [];
  const chunks: string[] = [];
  let current = "";

  for (const block of blocks) {
    if (!current) {
      current = block;
      continue;
    }

    if (current.length + 2 + block.length <= maxChars) {
      current = `${current}\n\n${block}`;
    } else {
      chunks.push(current);
      current = block;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

export function chunkMdxDocument(
  raw: string,
  fallbackSlug: string,
  maxChars = DEFAULT_MAX_CHARS,
): DocChunkDraft[] {
  const parsed = parseMdxDocument(raw, fallbackSlug);
  const sections = splitIntoHeadingSections(parsed.body, parsed.title);
  const chunks: DocChunkDraft[] = [];

  for (const section of sections) {
    if (section.content.length <= maxChars) {
      chunks.push({
        slug: parsed.slug,
        title: parsed.title,
        heading: section.heading,
        content: section.content,
        prerequisites: parsed.prerequisites,
      });
      continue;
    }

    const blocks = splitSectionIntoAtomicBlocks(section.content);
    const packed = packBlocks(blocks, maxChars);
    for (const part of packed) {
      chunks.push({
        slug: parsed.slug,
        title: parsed.title,
        heading: section.heading,
        content: part,
        prerequisites: parsed.prerequisites,
      });
    }
  }

  return chunks;
}
