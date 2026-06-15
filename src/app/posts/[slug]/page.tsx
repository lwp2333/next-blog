import type { Metadata } from "next";
import Link from "next/link";
import { TableOfContents } from "@/components/table-of-contents";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug, getPostSlugs } from "@/lib/posts";

type PostPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {};
  }

  return {
    title: post.metadata.title,
    description: post.metadata.description,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const allPosts = await getAllPosts();
  const currentIndex = allPosts.findIndex(
    (item) => item.slug === post.metadata.slug,
  );
  const previousPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost = allPosts[currentIndex + 1];

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-9 px-6 py-9 sm:px-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:px-12 lg:py-12">
      <div className="min-w-0 space-y-10">
        <article className="border-border bg-surface min-w-0 rounded-[2rem] border p-6 shadow-[0_24px_80px_rgba(78,49,26,0.08)] sm:p-8 lg:p-10">
          <header className="border-border border-b pb-8">
            <div className="text-muted flex flex-wrap items-center gap-3 text-[0.78rem]">
              <time dateTime={post.metadata.date}>
                {post.metadata.dateLabel}
              </time>
              <span className="bg-accent/60 h-1 w-1 rounded-full" />
              <span>{post.metadata.readingTimeText}</span>
            </div>

            <h1 className="text-foreground mt-4 font-serif text-[1.72rem] leading-[1.12] tracking-[-0.02em] sm:text-[1.92rem]">
              {post.metadata.title}
            </h1>
            <p className="text-muted mt-4 max-w-2xl text-[0.86rem] leading-7 sm:text-[0.9rem]">
              {post.metadata.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {post.metadata.tags.map((tag) => (
                <Link
                  key={tag.slug}
                  href={`/tags/${tag.slug}`}
                  className="border-border text-muted hover:border-accent hover:text-accent rounded-full border px-3 py-1 text-[0.66rem] font-medium tracking-[0.1em] uppercase"
                >
                  {tag.name}
                </Link>
              ))}
            </div>
          </header>

          <div className="prose prose-stone mt-9 max-w-none min-w-0 text-[0.92rem] leading-7">
            {post.content}
          </div>
        </article>

        <footer className="border-border grid gap-4 rounded-[1.5rem] border bg-white/60 p-6 sm:grid-cols-2">
          {previousPost ? (
            <Link
              href={`/posts/${previousPost.slug}`}
              className="border-border hover:border-accent rounded-[1.2rem] border bg-white/70 p-4"
            >
              <p className="text-muted text-[0.64rem] font-semibold tracking-[0.14em] uppercase">
                上一篇
              </p>
              <p className="text-foreground mt-2 text-[0.84rem] leading-6 font-medium">
                {previousPost.title}
              </p>
            </Link>
          ) : (
            <div className="border-border rounded-[1.2rem] border border-dashed p-4">
              <p className="text-muted text-[0.84rem] leading-6">
                这是目前最新的一篇文章。
              </p>
            </div>
          )}

          {nextPost ? (
            <Link
              href={`/posts/${nextPost.slug}`}
              className="border-border hover:border-accent rounded-[1.2rem] border bg-white/70 p-4"
            >
              <p className="text-muted text-[0.64rem] font-semibold tracking-[0.14em] uppercase">
                下一篇
              </p>
              <p className="text-foreground mt-2 text-[0.84rem] leading-6 font-medium">
                {nextPost.title}
              </p>
            </Link>
          ) : (
            <Link
              href="/posts"
              className="border-border hover:border-accent rounded-[1.2rem] border border-dashed p-4"
            >
              <p className="text-muted text-[0.64rem] font-semibold tracking-[0.14em] uppercase">
                Continue Reading
              </p>
              <p className="text-foreground mt-2 text-[0.84rem] leading-6 font-medium">
                返回文章列表
              </p>
            </Link>
          )}
        </footer>
      </div>

      <TableOfContents items={post.tableOfContents} />
    </main>
  );
}
