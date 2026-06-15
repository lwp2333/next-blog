import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const PLOG_DIRECTORY = path.join(process.cwd(), "content/plog");

const plogMediaSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: z.string().min(1),
});

const plogEntrySchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  location: z.string().min(1),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tags: z.array(z.string().min(1)).min(1),
  details: z.array(z.string().min(1)).min(1),
  media: z.array(plogMediaSchema).min(1),
});

export type PlogMedia = z.infer<typeof plogMediaSchema>;
export type PlogEntry = z.infer<typeof plogEntrySchema>;

function getPlogFilePaths() {
  return fs
    .readdirSync(PLOG_DIRECTORY)
    .filter(
      (fileName) => fileName.endsWith(".json") && !fileName.startsWith("_"),
    )
    .sort()
    .map((fileName) => path.join(PLOG_DIRECTORY, fileName));
}

function readPlogEntry(filePath: string) {
  const source = fs.readFileSync(filePath, "utf8");
  return plogEntrySchema.parse(JSON.parse(source));
}

export function getAllPlogEntries() {
  return getPlogFilePaths()
    .map(readPlogEntry)
    .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));
}
