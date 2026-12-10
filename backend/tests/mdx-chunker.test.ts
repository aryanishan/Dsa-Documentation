import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { chunkMdxDocument, parseMdxDocument, slugifyHeading } from "../src/lib/mdx-chunker";
import { cosineSimilarity, rankByCosineSimilarity } from "../src/lib/vector";

describe("MDX chunker", () => {
  it("extracts frontmatter title, slug, and prerequisites (inline and block arrays)", () => {
    const rawInline = `---
title: "Dynamic Programming"
prerequisites: ["recursion", "time-complexity"]
---

# Dynamic Programming

Intro paragraph.
`;
    const parsed = parseMdxDocument(rawInline, "dynamic-programming");
    expect(parsed.title).toBe("Dynamic Programming");
    expect(parsed.slug).toBe("dynamic-programming");
    expect(parsed.prerequisites).toEqual(["recursion", "time-complexity"]);

    const rawBlock = `---
title: Trees
slug: trees-custom
prerequisites:
  - linked-lists
  - recursion
---

Body text.
`;
    const parsedBlock = parseMdxDocument(rawBlock, "trees");
    expect(parsedBlock.slug).toBe("trees-custom");
    expect(parsedBlock.prerequisites).toEqual(["linked-lists", "recursion"]);
  });

  it("ignores headings inside fenced code blocks and never cuts a code block", () => {
    const codeLines = Array.from({ length: 45 }, (_, idx) => `# python comment ${idx}\nprint(${idx})`).join("\n");
    const longProse = "A ".repeat(950).trim();
    const raw = `---
title: "Sample"
---

## Section One

${longProse}

\`\`\`python
${codeLines}
\`\`\`

Closing paragraph.
`;

    const chunks = chunkMdxDocument(raw, "sample", 1800);
    expect(chunks.length).toBeGreaterThanOrEqual(2);

    for (const chunk of chunks) {
      const fenceCount = (chunk.content.match(/^```/gm) ?? []).length;
      expect(fenceCount % 2).toBe(0);
      expect(chunk.heading).toBe("Section One");
    }
  });

  it("chunks all repository documentation MDX files with balanced code fences", () => {
    const docsDir = path.resolve(__dirname, "../../frontend/content/docs");
    const files = fs.readdirSync(docsDir).filter((file) => file.endsWith(".mdx"));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const raw = fs.readFileSync(path.join(docsDir, file), "utf8");
      const chunks = chunkMdxDocument(raw, file.replace(/\.mdx$/, ""), 1800);
      expect(chunks.length).toBeGreaterThan(0);
      for (const chunk of chunks) {
        const fenceCount = (chunk.content.match(/^```/gm) ?? []).length;
        expect(fenceCount % 2).toBe(0);
      }
    }
  });

  it("slugifies headings consistently with the frontend MDX anchor helper", () => {
    expect(slugifyHeading("The Two Approaches")).toBe("the-two-approaches");
    expect(slugifyHeading("Time & Space Complexity")).toBe("time-space-complexity");
  });
});

describe("Vector similarity", () => {
  it("computes cosine similarity and ranks top K descending", () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0);

    const ranked = rankByCosineSimilarity(
      [1, 0, 0],
      [
        { id: "low", embedding: [0, 1, 0] },
        { id: "high", embedding: [0.9, 0.1, 0] },
        { id: "mid", embedding: [0.5, 0.5, 0] },
      ],
      2,
    );

    expect(ranked.map((r) => r.item.id)).toEqual(["high", "mid"]);
  });
});
