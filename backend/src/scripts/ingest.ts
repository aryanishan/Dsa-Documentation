import fs from "node:fs";
import path from "node:path";

import { env } from "../config/env";
import { chunkMdxDocument } from "../lib/mdx-chunker";
import { prisma } from "../lib/prisma";
import { geminiService } from "../services/gemini.service";

function resolveDocsDirectory(): string {
  if (process.env.DOCS_DIR) {
    return path.resolve(process.env.DOCS_DIR);
  }
  return path.resolve(__dirname, "../../../frontend/content/docs");
}

async function main() {
  if (!env.GEMINI_API_KEY?.trim()) {
    throw new Error("GEMINI_API_KEY must be set before running ingestion.");
  }

  const docsDir = resolveDocsDirectory();
  if (!fs.existsSync(docsDir)) {
    throw new Error(`Documentation directory not found: ${docsDir}`);
  }

  const files = fs
    .readdirSync(docsDir)
    .filter((file) => file.endsWith(".mdx"))
    .sort();

  if (files.length === 0) {
    console.log("[ingest] No .mdx files found.");
    return;
  }

  console.log(`[ingest] Found ${files.length} MDX files in ${docsDir}`);
  const ingestedSlugs: string[] = [];
  let totalChunks = 0;

  for (const file of files) {
    const fallbackSlug = file.replace(/\.mdx$/, "");
    const raw = fs.readFileSync(path.join(docsDir, file), "utf8");
    const chunks = chunkMdxDocument(raw, fallbackSlug, 1800);
    if (chunks.length === 0) continue;

    const slug = chunks[0]!.slug;
    ingestedSlugs.push(slug);

    const rows: Array<{
      slug: string;
      title: string;
      heading: string;
      content: string;
      prerequisites: string[];
      embedding: number[];
    }> = [];

    for (const chunk of chunks) {
      const embedding = await geminiService.embedDocument(chunk.title, chunk.content, {
        maxRetries: 6,
        baseDelayMs: 2000,
      });
      rows.push({
        slug: chunk.slug,
        title: chunk.title,
        heading: chunk.heading,
        content: chunk.content,
        prerequisites: chunk.prerequisites,
        embedding,
      });
    }

    await prisma.$transaction([
      prisma.docChunk.deleteMany({ where: { slug } }),
      prisma.docChunk.createMany({ data: rows }),
    ]);

    totalChunks += rows.length;
    console.log(`[ingest] ${file} -> ${rows.length} chunk(s) saved (slug: ${slug})`);
  }

  await prisma.docChunk.deleteMany({
    where: { slug: { notIn: ingestedSlugs } },
  });

  console.log(`[ingest] Completed: ${totalChunks} chunks across ${ingestedSlugs.length} documents.`);
}

main()
  .catch((error) => {
    console.error("[ingest] Failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
