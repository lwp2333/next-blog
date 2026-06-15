import type { Metadata } from "next";
import { ArticleCard } from "@/components/article-card";
import { PaginationControls } from "@/components/pagination-controls";
import { filterPosts, getAllPosts, paginatePosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "文章",
  description: "博客文章归档页。",
};

const POSTS_PER_PAGE = 6;

type PostsPageProps = {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
};

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const { q, page } = await searchParams;
  const posts = await getAllPosts();
  const query = q?.trim() ?? "";
  const requestedPage = Number.parseInt(page ?? "1", 10);
  const filteredPosts = filterPosts(posts, query);
  const pagination = paginatePosts(
    filteredPosts,
    Number.isNaN(requestedPage) ? 1 : requestedPage,
    POSTS_PER_PAGE,
  );

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-9 px-6 py-9 sm:px-8 lg:px-12 lg:py-12">
      <header className="space-y-4">
        <p className="text-accent text-[0.64rem] font-semibold tracking-[0.22em] uppercase">
          Archive
        </p>
        <h1 className="text-foreground font-serif text-[1.62rem] tracking-[-0.02em] sm:text-[1.78rem]">
          全部文章
        </h1>
        <p className="text-muted max-w-2xl text-[0.88rem] leading-7">
          这里收纳所有公开文章，按发布时间倒序排列。
        </p>
      </header>

      <section className="border-border bg-surface rounded-[1.75rem] border p-5 shadow-[0_18px_55px_rgba(78,49,26,0.06)] sm:p-6">
        <form
          action="/posts"
          method="get"
          className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div>
            <p className="text-foreground text-[0.92rem] font-semibold">
              搜索文章
            </p>
            <p className="text-muted mt-1 text-[0.82rem] leading-6">
              你可以按标题、摘要或标签筛选文章。
            </p>
          </div>
          <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="例如：MDX、Workflow、Next.js"
              className="border-border focus:border-accent text-foreground w-full rounded-full border bg-white/80 px-4 py-2.5 text-[0.84rem] outline-none"
            />
            <button
              type="submit"
              className="bg-accent rounded-full px-5 py-2.5 text-[0.84rem] font-medium text-white hover:bg-[#9e4e1f]"
            >
              搜索
            </button>
          </div>
        </form>

        <div className="text-muted mt-5 flex flex-wrap items-center justify-between gap-3 text-[0.8rem]">
          <p>
            {query
              ? `找到 ${pagination.totalItems} 篇与“${query}”相关的文章`
              : `当前共有 ${pagination.totalItems} 篇公开文章`}
          </p>
          <p>
            第 {pagination.currentPage} / {pagination.totalPages} 页
          </p>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {pagination.items.map((post) => (
          <ArticleCard key={post.slug} post={post} />
        ))}
      </section>

      {pagination.totalItems === 0 ? (
        <section className="border-border rounded-[1.5rem] border bg-white/60 p-8 text-center">
          <h2 className="text-foreground font-serif text-[1.18rem] tracking-[-0.015em]">
            没有找到匹配的文章
          </h2>
          <p className="text-muted mx-auto mt-3 max-w-xl text-[0.84rem] leading-7">
            可以换一个关键词，或者先从标签页浏览，再回到这里继续筛选。
          </p>
        </section>
      ) : null}

      <PaginationControls
        basePath="/posts"
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        query={query}
      />
    </main>
  );
}
