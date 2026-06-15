import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "关于",
  description: "关于这个博客的写作方向和内容结构。",
};

export default function AboutPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-9 px-6 py-9 sm:px-8 lg:px-12 lg:py-12">
      <header className="space-y-4">
        <p className="text-accent text-[0.64rem] font-semibold tracking-[0.22em] uppercase">
          About
        </p>
        <h1 className="text-foreground max-w-3xl font-serif text-[1.68rem] leading-[1.12] tracking-[-0.02em] sm:text-[1.84rem]">
          这个博客是我的长期工作台，不只是作品陈列页。
        </h1>
        <p className="text-muted max-w-3xl text-[0.86rem] leading-7 sm:text-[0.9rem]">
          {siteConfig.about.intro}
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <article className="border-border bg-surface rounded-[1.8rem] border p-6 shadow-[0_18px_55px_rgba(78,49,26,0.06)] sm:p-8">
          <h2 className="text-foreground font-serif text-[1.2rem] tracking-[-0.015em] sm:text-[1.3rem]">
            我会在这里写什么
          </h2>
          <div className="text-muted mt-6 space-y-4 text-[0.88rem] leading-7 sm:text-[0.92rem]">
            {siteConfig.about.focus.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </article>

        <aside className="border-border rounded-[1.8rem] border bg-white/60 p-6 sm:p-8">
          <p className="text-accent text-[0.64rem] font-semibold tracking-[0.18em] uppercase">
            Start Here
          </p>
          <div className="text-muted mt-4 space-y-4 text-[0.84rem] leading-7">
            <p>如果你第一次来这里，建议先从文章归档或标签页开始浏览。</p>
            <p>这样更容易理解我现在关注的问题域，以及每类文章之间的关联。</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/posts"
              className="bg-accent rounded-full px-5 py-2.5 text-[0.84rem] font-medium text-white hover:bg-[#9e4e1f]"
            >
              浏览文章
            </Link>
            <Link
              href="/tags"
              className="border-border text-foreground hover:border-accent hover:text-accent rounded-full border bg-white/70 px-5 py-2.5 text-[0.84rem] font-medium"
            >
              查看标签
            </Link>
          </div>
        </aside>
      </section>
    </main>
  );
}
