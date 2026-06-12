import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article-card";
import { getAllTags, getPostsByTagSlug } from "@/lib/posts";

type TagPageProps = {
  params: Promise<{
    tag: string;
  }>;
};

export async function generateStaticParams() {
  const tags = await getAllTags();
  return tags.map((tag) => ({ tag: tag.slug }));
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  return {
    title: `标签 · ${tag}`,
    description: `浏览标签 ${tag} 下的文章。`,
  };
}

export default async function TagDetailPage({ params }: TagPageProps) {
  const { tag } = await params;
  const [tags, posts] = await Promise.all([
    getAllTags(),
    getPostsByTagSlug(tag),
  ]);
  const currentTag = tags.find((item) => item.slug === tag);

  if (!currentTag || posts.length === 0) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-9 px-6 py-9 sm:px-8 lg:px-12 lg:py-12">
      <header className="space-y-4">
        <Link
          href="/tags"
          className="text-muted hover:text-accent text-[0.82rem] font-medium"
        >
          返回标签页
        </Link>
        <div>
          <p className="text-accent text-[0.64rem] font-semibold tracking-[0.22em] uppercase">
            Tag Archive
          </p>
          <h1 className="text-foreground mt-2 font-serif text-[1.62rem] tracking-[-0.02em] sm:text-[1.78rem]">
            {currentTag.name}
          </h1>
          <p className="text-muted mt-3 max-w-2xl text-[0.88rem] leading-7">
            这里收集所有带有 {currentTag.name} 标签的文章，共 {currentTag.count}{" "}
            篇。
          </p>
        </div>
      </header>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {posts.map((post) => (
          <ArticleCard key={post.slug} post={post} />
        ))}
      </section>
    </main>
  );
}
