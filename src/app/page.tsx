import Link from "next/link";
import { ArticleCard } from "@/components/article-card";
import { getAllPosts, getAllTags } from "@/lib/posts";
import { siteConfig } from "@/lib/site";

export default async function Home() {
  const [posts, tags] = await Promise.all([getAllPosts(), getAllTags()]);
  const featuredPosts = posts.slice(0, 3);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-14 px-6 py-9 sm:px-8 lg:px-12 lg:py-12">
      <section className="border-border/80 bg-surface grid gap-8 rounded-[2rem] border px-6 py-7 shadow-[0_24px_80px_rgba(78,49,26,0.08)] backdrop-blur sm:px-8 lg:grid-cols-[1.35fr_0.65fr] lg:px-10 lg:py-9">
        <div className="space-y-5">
          <p className="text-accent text-[0.64rem] font-semibold tracking-[0.24em] uppercase">
            Personal Blog Starter
          </p>
          <div className="space-y-3">
            <h1 className="text-foreground max-w-3xl font-serif text-[1.72rem] leading-[1.08] tracking-[-0.02em] sm:text-[1.88rem] lg:text-[2rem]">
              {siteConfig.headline}
            </h1>
            <p className="text-muted max-w-2xl text-[0.86rem] leading-7 sm:text-[0.9rem]">
              {siteConfig.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-[0.86rem] font-medium">
            <Link
              href="/posts"
              className="bg-accent rounded-full px-5 py-2.5 text-white hover:bg-[#9e4e1f]"
            >
              浏览全部文章
            </Link>
            <Link
              href="/rss.xml"
              className="border-border text-foreground hover:border-accent hover:text-accent rounded-full border bg-white/70 px-5 py-2.5"
            >
              订阅 RSS
            </Link>
          </div>
        </div>

        <div className="border-border rounded-[1.5rem] border bg-white/55 p-5">
          <p className="text-muted text-[0.64rem] font-semibold tracking-[0.22em] uppercase">
            热门标签
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {tags.slice(0, 8).map((tag) => (
              <Link
                key={tag.slug}
                href={`/tags/${tag.slug}`}
                className="border-border bg-background/80 text-foreground hover:border-accent hover:text-accent rounded-full border px-3 py-1.5 text-[0.76rem]"
              >
                #{tag.name}
                <span className="text-muted ml-2">{tag.count}</span>
              </Link>
            ))}
          </div>
          <div className="mt-8 rounded-[1.25rem] bg-[#211a16] p-5 text-[#f8efe4]">
            <p className="text-[0.64rem] font-semibold tracking-[0.18em] text-[#eec39f] uppercase">
              已就绪能力
            </p>
            <ul className="mt-3 space-y-2 text-[0.86rem] leading-6 text-[#f3e1d0]">
              <li>MDX 文章内容层</li>
              <li>标签聚合与静态路由</li>
              <li>RSS 与原生 sitemap</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-accent text-[0.64rem] font-semibold tracking-[0.2em] uppercase">
              Latest Posts
            </p>
            <h2 className="text-foreground mt-2 font-serif text-[1.24rem] tracking-[-0.015em] sm:text-[1.36rem]">
              最近发布
            </h2>
          </div>
          <Link
            href="/posts"
            className="text-muted hover:text-accent text-[0.82rem] font-medium"
          >
            查看全部
          </Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {featuredPosts.map((post) => (
            <ArticleCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </main>
  );
}
