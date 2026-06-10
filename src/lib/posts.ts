import fs from "node:fs/promises";
import path from "node:path";
import { format, parseISO } from "date-fns";
import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import readingTime from "reading-time";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { z } from "zod";
import { mdxComponents } from "@/components/mdx-content";

const POSTS_DIRECTORY = path.join(process.cwd(), "content/posts");

const frontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.union([z.string().min(1), z.date()]).transform((value) => {
    if (typeof value === "string") {
      return value;
    }

    return value.toISOString().slice(0, 10);
  }),
  tags: z.array(z.string().min(1)).default([]),
  draft: z.boolean().default(false),
});

type Frontmatter = z.infer<typeof frontmatterSchema>;

type TagInfo = {
  name: string;
  slug: string;
};

export type TableOfContentsItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type PostSummary = Omit<Frontmatter, "tags"> & {
  slug: string;
  excerpt: string;
  dateLabel: string;
  readingTimeText: string;
  tags: TagInfo[];
};

export type PostDetail = {
  content: React.ReactNode;
  metadata: PostSummary;
  tableOfContents: TableOfContentsItem[];
};

export type TagSummary = TagInfo & {
  count: number;
};

function getTagSlug(tag: string) {
  return tag.trim().toLowerCase().replace(/\s+/g, "-");
}

function toTagInfo(tag: string): TagInfo {
  return {
    name: tag,
    slug: getTagSlug(tag),
  };
}

function normalizeHeadingText(value: string) {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[*_~]/g, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function createHeadingId(text: string, counts: Map<string, number>) {
  const baseId = text
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");

  const currentCount = counts.get(baseId) ?? 0;
  counts.set(baseId, currentCount + 1);

  if (currentCount === 0) {
    return baseId;
  }

  return `${baseId}-${currentCount}`;
}

function extractTableOfContents(source: string): TableOfContentsItem[] {
  const headingCounts = new Map<string, number>();

  return source
    .split("\n")
    .flatMap((line) => {
      const match = /^(##|###)\s+(.+)$/.exec(line.trim());

      if (!match) {
        return [];
      }

      const text = normalizeHeadingText(match[2]);

      if (!text) {
        return [];
      }

      return [
        {
          id: createHeadingId(text, headingCounts),
          text,
          level: match[1].length as 2 | 3,
        },
      ];
    });
}

function toPostSummary(slug: string, source: string) {
  const { data, excerpt = "" } = matter(source, {
    excerpt: true,
    excerpt_separator: "<!-- more -->",
  });
  const frontmatter = frontmatterSchema.parse(data);

  return {
    ...frontmatter,
    slug,
    excerpt: excerpt || frontmatter.description,
    dateLabel: format(parseISO(frontmatter.date), "MMM d, yyyy"),
    readingTimeText: readingTime(source).text,
    tags: frontmatter.tags.map(toTagInfo),
  } satisfies PostSummary;
}

async function readPostFile(slug: string) {
  return fs.readFile(path.join(POSTS_DIRECTORY, `${slug}.mdx`), "utf8");
}

export async function getPostSlugs() {
  const files = await fs.readdir(POSTS_DIRECTORY);

  return files
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

export async function getAllPosts() {
  const slugs = await getPostSlugs();
  const posts = await Promise.all(
    slugs.map(async (slug) => {
      const source = await readPostFile(slug);
      return toPostSummary(slug, source);
    }),
  );

  return posts
    .filter((post) => !post.draft)
    .sort((left, right) => right.date.localeCompare(left.date));
}

export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
  try {
    const source = await readPostFile(slug);
    const metadata = toPostSummary(slug, source);
    const { content: markdown } = matter(source);

    if (metadata.draft) {
      return null;
    }

    const { content } = await compileMDX<Frontmatter>({
      source,
      components: mdxComponents,
      options: {
        parseFrontmatter: true,
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [
            rehypeSlug,
            [
              rehypeAutolinkHeadings,
              {
                behavior: "append",
                properties: {
                  ariaLabel: "Anchor link",
                  className: ["anchor"],
                },
                content: {
                  type: "text",
                  value: "#",
                },
              },
            ],
            [
              rehypePrettyCode,
              {
                theme: {
                  dark: "github-dark",
                  light: "github-light",
                },
                keepBackground: false,
              },
            ],
          ],
        },
      },
    });

    return {
      content,
      metadata,
      tableOfContents: extractTableOfContents(markdown),
    };
  } catch {
    return null;
  }
}

export async function getAllTags(): Promise<TagSummary[]> {
  const posts = await getAllPosts();
  const tagMap = new Map<string, TagSummary>();

  for (const post of posts) {
    for (const tag of post.tags) {
      const existing = tagMap.get(tag.slug);
      tagMap.set(tag.slug, {
        ...tag,
        count: existing ? existing.count + 1 : 1,
      });
    }
  }

  return Array.from(tagMap.values()).sort(
    (left, right) =>
      right.count - left.count || left.name.localeCompare(right.name),
  );
}

export async function getPostsByTagSlug(tagSlug: string) {
  const posts = await getAllPosts();
  return posts.filter((post) => post.tags.some((tag) => tag.slug === tagSlug));
}

export function filterPosts(posts: PostSummary[], query: string) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return posts;
  }

  return posts.filter((post) => {
    const searchTarget = [
      post.title,
      post.description,
      post.excerpt,
      ...post.tags.map((tag) => tag.name),
    ]
      .join(" ")
      .toLowerCase();

    return searchTarget.includes(normalizedQuery);
  });
}

export function paginatePosts(posts: PostSummary[], page: number, pageSize: number) {
  const totalItems = posts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  return {
    items: posts.slice(startIndex, startIndex + pageSize),
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    hasPreviousPage: currentPage > 1,
    hasNextPage: currentPage < totalPages,
  };
}
