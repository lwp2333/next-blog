import type { Metadata } from "next";
import Link from "next/link";
import { getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "标签",
  description: "按标签浏览博客文章。",
};

export default async function TagsPage() {
  const tags = await getAllTags();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-9 px-6 py-9 sm:px-8 lg:px-12 lg:py-12">
      <header className="space-y-4">
        <p className="text-accent text-[0.64rem] font-semibold tracking-[0.22em] uppercase">
          Tags
        </p>
        <h1 className="text-foreground font-serif text-[1.62rem] tracking-[-0.02em] sm:text-[1.78rem]">
          按标签浏览
        </h1>
        <p className="text-muted max-w-2xl text-[0.88rem] leading-7">
          用标签把写作主题串起来，比简单归档更容易复用内容脉络。
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tags.map((tag) => (
          <Link
            key={tag.slug}
            href={`/tags/${tag.slug}`}
            className="border-border hover:border-accent rounded-[1.4rem] border bg-white/70 p-5 shadow-[0_18px_55px_rgba(78,49,26,0.06)]"
          >
            <p className="text-muted text-[0.64rem] font-semibold tracking-[0.14em] uppercase">
              Topic
            </p>
            <h2 className="text-foreground mt-3 font-serif text-[1.12rem] tracking-[-0.02em]">
              {tag.name}
            </h2>
            <p className="text-muted mt-3 text-[0.82rem]">{tag.count} 篇文章</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
